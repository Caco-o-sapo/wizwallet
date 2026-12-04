"use strict";
// Pilot: no persistence in browser storage; no elevated API keys.
const url="https://jpnhqzsnhrcimzyocwgh.supabase.co", key="sb_publishable_sdcYtpD3N-SjJlVtXv1RGA_RS0O2XPo";
const $=id=>document.getElementById(id);
let session=null,profile=null,portuguese=false,busy=false,selectedId=null,searchTerm="",pending=null,historyVersion=0;
const money=n=>"W$ "+Number(n).toLocaleString("en-US");
function say(message="",kind="info",title=""){
 const box=$("status");box.hidden=!message;box.dataset.kind=kind;
 $("statusTitle").textContent=title||({success:"Success",error:"Action unsuccessful",warning:"Attention",info:"Status"}[kind]);
 $("statusMessage").textContent=message;
}
$("dismissStatus").onclick=()=>say();
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;}
async function api(path,method="GET",body,token=session?.access_token){
 const headers={apikey:key,"Content-Type":"application/json"};
 if(token)headers.Authorization="Bearer "+token;
 const r=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:"no-store"});
 if(!r.ok){const e=new Error("Request unsuccessful");e.status=r.status;try{e.detail=(await r.json()).message;}catch{}throw e;}
 return r.status===204?null:await r.json();
}
function clear(){resetCodes();session=null;profile=null;selectedId=null;searchTerm="";pending=null;historyVersion++;if($("reviewDialog").open)$("reviewDialog").close("cancel");$("dashboard").hidden=true;$("login").hidden=false;["wallet","staff","history"].forEach(id=>$(id).replaceChildren());$("password").value="";}
function handle(e){if(e.status===401){clear();say("Session expired or sign-in unsuccessful. Please sign in again.","error");}else say("Unable to complete the request. Check your connection or contact school staff.","error");}
function help(){document.querySelectorAll(".pt").forEach(e=>e.hidden=!portuguese);}
$("help").onclick=()=>{portuguese=!portuguese;$("help").setAttribute("aria-pressed",String(portuguese));help();};
$("loginForm").onsubmit=async e=>{
 e.preventDefault();if(busy)return;busy=true;const b=e.target.querySelector("button");b.disabled=true;say("Signing in...");
 const username=$("username").value.trim().toLowerCase(),password=$("password").value;
 $("password").value="";
 try{
 if(!/^[a-z0-9_]{3,32}$/.test(username))throw new Error("Invalid username");
 session=await api("/auth/v1/token?grant_type=password","POST",{email:username+"@wizwallet.example.com",password},null);
 if(!session?.access_token||!session?.user?.id)throw new Error("Invalid session");
 const rows=await api("/rest/v1/wiz_profiles?select=id,username,display_name,role,active&id=eq."+encodeURIComponent(session.user.id));
 profile=rows[0];if(!profile?.active||!["student","teacher","cashier","admin"].includes(profile.role)){await signOut();say("This account is not enabled for WizWallet.","error");return;}
 $("greeting").textContent="Hello, "+profile.display_name+"!";
 $("roleLabel").textContent=profile.role[0].toUpperCase()+profile.role.slice(1);
 $("login").hidden=true;$("dashboard").hidden=false;$("adminNav").hidden=profile.role!=="admin";showPage("wallet");
 await load();say("");
 }catch(err){clear();say("Sign-in unsuccessful. Check your username and password, or ask the school.","error");}
 finally{busy=false;b.disabled=false;}
};
async function signOut(){const token=session?.access_token;clear();if(token){try{await api("/auth/v1/logout?scope=local","POST",undefined,token);}catch{}}}
$("logout").onclick=async()=>{if(busy)return;await signOut();say("Signed out.","success");};
async function load(){
 const current=profile;if(!current)return;
 const balances=await api("/rest/v1/wiz_balances?select=id,display_name,username,balance&order=display_name.asc");
 if(profile!==current)return;
 $("wallet").replaceChildren();$("staff").replaceChildren();
 if(profile.role==="student"){
 const card=el("section",undefined,"panel balance"),b=balances.find(b=>b.id===profile.id);
 if(!b)throw new Error("Wallet unavailable");
 card.append(el("span","AVAILABLE BALANCE","eyebrow"),el("div",money(b.balance),"amount"),el("p","WizDollars · Spend at the physical school store.","muted"));$("wallet").append(card);
 await loadHistory(profile.id,"Your wallet");
 }else{
 if(!balances.some(b=>b.id===selectedId))selectedId=null;
 renderDirectory(balances);
 await showSelected(balances);
 }
 help();
}
function fold(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
function field(form,title,input,pt){const l=el("label",title,"field");if(pt)l.append(el("small",pt,"pt"));l.append(input);form.append(l);return input;}
function renderDirectory(balances){
 const section=el("section",undefined,"panel student-picker"),heading=el("div",undefined,"row");
 heading.append(el("h2","Select a student"),el("span",balances.length+" students","tag"));section.append(heading);
 const search=el("input");Object.assign(search,{type:"search",placeholder:"Search name or username…",value:searchTerm,autocomplete:"off"});
 const f=el("div",undefined,"spaced");field(f,"Find a student",search,"Busque pelo nome ou usuário");section.append(f);
 const results=el("div",undefined,"student-results spaced");section.append(results);
 const count=el("p","","muted spaced");count.setAttribute("aria-live","polite");section.append(count);
 function draw(){
 results.replaceChildren();const found=balances.filter(b=>fold(b.display_name+" "+b.username).includes(fold(search.value.trim())));
 count.textContent=found.length+" of "+balances.length+" students";
 if(!found.length)results.append(el("p","No matching students.","muted"));
 for(const b of found){
 const button=el("button",undefined,"student-option");button.type="button";button.setAttribute("aria-pressed",String(selectedId===b.id));
 const avatar=el("span",b.display_name.trim().slice(0,1).toUpperCase(),"student-avatar"),name=el("span",undefined,"student-name");
 name.append(el("strong",b.display_name),el("small","@"+b.username,"muted"));
 button.append(avatar,name,el("strong",money(b.balance),"student-money"));
 button.onclick=async()=>{if(busy)return;if(pending&&pending.payload.p_student!==b.id){say("Resolve the pending transaction before switching students.","warning");return;}selectedId=b.id;draw();try{await showSelected(balances);}catch(e){handle(e);}};
 results.append(button);
 }
 }
 search.oninput=()=>{searchTerm=search.value;draw();};draw();$("wallet").append(section);
}
async function showSelected(balances){
 const b=balances.find(x=>x.id===selectedId);
 $("staff").replaceChildren();
 if(!b){$("staff").append(el("p","Select a student above to manage their wallet.","panel muted"));$("historyContext").textContent="Select a student to view their transactions."; $("history").replaceChildren();historyVersion++;return;}
 const summary=el("section",undefined,"panel selection-summary"),identity=el("div");identity.append(el("span","SELECTED STUDENT","eyebrow"),el("h2",b.display_name),el("p","@"+b.username,"muted"));
 const balance=el("div",undefined,"selected-balance");balance.append(el("span","Available balance","muted"),el("div",money(b.balance),"metric"));
 summary.append(identity,balance);$("staff").append(summary);
 const actions=el("div",undefined,"action-grid spaced");
 if(["teacher","admin"].includes(profile.role))actions.append(actionForm(b,false));
 if(["cashier","admin"].includes(profile.role))actions.append(actionForm(b,true));
 $("staff").append(actions);help();await loadHistory(b.id,b.display_name);
}
async function loadHistory(id,label){
 const version=++historyVersion,who=profile;
 $("historyContext").textContent=label+" · Latest 100 transactions";
 $("history").replaceChildren(el("p","Loading…","muted"));
 const rows=await api("/rest/v1/wiz_transactions?select=student_id,amount,category,note,created_at&student_id=eq."+encodeURIComponent(id)+"&order=created_at.desc&limit=100");
 if(version!==historyVersion||profile!==who)return;
 $("history").replaceChildren();
 for(const t of rows){const line=el("div",undefined,"row transaction"),detail=el("div",undefined,"detail");
 detail.append(el("strong",t.category),el("div",new Date(t.created_at).toLocaleDateString("en-GB",{timeZone:"America/Sao_Paulo"}),"muted"));
 if(t.note)detail.append(el("div",t.note,"muted"));
 line.append(detail,el("strong",(t.amount>0?"+":"−")+money(Math.abs(t.amount)),t.amount>0?"positive value":"debit-text value"));$("history").append(line);}
 if(!rows.length)$("history").append(el("p","No transactions yet.","muted"));
}
function review(b,payload,purchase){
 const dialog=$("reviewDialog"),details=$("reviewDetails"),button=$("reviewConfirm");
 $("reviewTitle").textContent=purchase?"Confirm purchase":"Confirm reward";
 $("reviewIntro").textContent=purchase?"WizDollars will be deducted from this wallet.":"WizDollars will be added to this wallet.";
 details.replaceChildren();
 for(const [k,v] of [["Student",b.display_name+" (@"+b.username+")"],["Category",payload.p_category],["Amount",(purchase?"−":"+")+money(Math.abs(payload.p_amount))],["Current balance",money(b.balance)],["Expected balance",money(Number(b.balance)+payload.p_amount)],["Notes",payload.p_note||"—"]]){
 details.append(el("dt",k),el("dd",v));}
 button.textContent=purchase?"Confirm purchase":"Confirm reward";button.className="primary "+(purchase?"purchase-button":"reward-button");
 return new Promise(resolve=>{dialog.returnValue="cancel";dialog.addEventListener("close",()=>resolve(dialog.returnValue==="confirm"),{once:true});dialog.showModal();});
}
function actionForm(b,purchase){
 const section=el("section",undefined,"panel action-card "+(purchase?"purchase-card":"reward-card")),form=el("form",undefined,"form spaced");
 section.append(el("h2",purchase?"− Register purchase":"+ Give WizDollars"),el("p",purchase?"Physical school store":"Reward learning activities","muted"),form);
 let reason=null;
 if(!purchase){reason=field(form,"Reward category",el("select"),"Categoria da recompensa");const cats=["Homework","Revision","Book completed","Benchmark","Other"];if(profile.role==="admin")cats.push("Paper conversion");for(const c of cats)reason.append(el("option",c));}
 const amount=field(form,purchase?"Purchase amount (W$)":"Reward amount (W$)",el("input"),"Valor em WizDollars");Object.assign(amount,{type:"number",min:"1",max:"1000000",step:"1",required:true,inputMode:"numeric"});
 if(!purchase){const quick=el("div",undefined,"shortcuts");for(const n of [5,10,20,50,100]){const q=el("button",String(n),"quiet");q.type="button";q.onclick=()=>{amount.value=String(n);preview();};quick.append(q);}form.append(quick);}
 const note=field(form,purchase?"Item / description":"Notes (required for Other or Paper conversion)",el("input"),"Descrição / observações");note.maxLength=200;
 const previewBox=el("div",undefined,"balance-preview"),previewValue=el("strong","—"),error=el("p","","inline-error");error.setAttribute("aria-live","polite");
 previewBox.append(el("span",purchase?"Remaining balance":"New balance","muted"),previewValue,error);form.append(previewBox);
 const button=el("button",purchase?"Review purchase":"Review reward","primary "+(purchase?"purchase-button":"reward-button"));form.append(button);
 function preview(){const n=Number(amount.value),valid=Number.isSafeInteger(n)&&n>0&&n<=1000000;const low=purchase&&valid&&n>Number(b.balance);previewValue.textContent=valid?money(Number(b.balance)+(purchase?-n:n)):"—";error.textContent=low?"Insufficient balance.":"";button.disabled=!valid||low;}
 amount.oninput=preview;preview();
 form.onsubmit=async e=>{
 e.preventDefault();if(busy||!profile||selectedId!==b.id)return;
 const n=Number(amount.value),category=purchase?"School store purchase":reason.value,details=note.value.trim();
 if(!Number.isSafeInteger(n)||n<1||n>1000000||(["Other","Paper conversion"].includes(category)&&!details)){say("Check the amount and required notes.","error");return;}
 if(purchase&&n>Number(b.balance)){say("The student does not have enough WizDollars.","error","Insufficient balance");return;}
 const payload={p_student:b.id,p_amount:purchase?-n:n,p_category:category,p_note:details};
 const signature=JSON.stringify(payload);
 if(pending&&pending.signature!==signature){say("A previous request is unresolved. Retry the same details before recording a different transaction.","warning");return;}
 busy=true;button.disabled=true;
 try{
 if(!await review(b,payload,purchase))return;
 if(!pending)pending={signature,payload,id:crypto.randomUUID()};
 say("Recording transaction…");
 try{await api("/rest/v1/rpc/wiz_post_transaction","POST",{...payload,p_request:pending.id});}
 catch(err){
 if(err.status===401){handle(err);return;}
 if(err.status===400&&err.detail==="Insufficient balance"){pending=null;say("The student does not have enough WizDollars. No amount was deducted.","error","Insufficient balance");return;}
 if([400,403,404,422].includes(err.status)){pending=null;say("The transaction was rejected. Check the details and your permissions.","error");return;}
 say("The server response was not confirmed. Retry the same details to avoid a duplicate.","warning","Transaction status uncertain");return;
 }
 pending=null;amount.value="";note.value="";
 try{await load();say((purchase?"Purchase of ":"Reward of ")+money(n)+" recorded for "+b.display_name+".","success","Transaction successful");}
 catch(err){say("The transaction was recorded, but the balance could not be refreshed. Use Refresh before another transaction.","warning","Transaction recorded");$("staff").replaceChildren();}
 }finally{busy=false;preview();}
 };
 return section;
}
$("refresh").onclick=async()=>{if(busy||!profile)return;if(pending){say("Retry the pending transaction before refreshing.","warning");return;}busy=true;try{await load();say("Balances and transactions updated.","success");}catch(e){handle(e);}finally{busy=false;}};

let generatedCodes=[];
function showPage(page){
 const codes=page==="codes"&&profile?.role==="admin";
 $("walletPage").hidden=codes;$("codesPage").hidden=!codes;
 $("walletTab").setAttribute("aria-pressed",String(!codes));$("codesTab").setAttribute("aria-pressed",String(codes));
}
function resetCodes(){
 generatedCodes=[];$("codeList").replaceChildren();$("codeOutput").hidden=true;$("adminNav").hidden=true;
 $("codeRole").value="student";$("codeCount").value="1";showPage("wallet");
}
$("walletTab").onclick=()=>{if(!busy)showPage("wallet");};
$("codesTab").onclick=()=>{if(!busy&&profile?.role==="admin")showPage("codes");};
async function copyCodeText(value){
 try{await navigator.clipboard.writeText(value);say("Access code(s) copied. Share privately.","success");}
 catch{say("Clipboard unavailable. Select and copy the displayed code manually.","warning");}
}
$("copyCodes").onclick=()=>{if(profile?.role==="admin"&&generatedCodes.length)copyCodeText(generatedCodes.map(x=>x.code).join("\n"));};
function renderCodes(){
 $("codeList").replaceChildren();$("codeOutput").hidden=!generatedCodes.length;
 for(const item of generatedCodes){
 const row=el("div",undefined,"code-row"),detail=el("div",undefined,"code-detail"),code=el("code",item.code),label=el("small",item.role+" · Valid for 30 days from generation","muted"),button=el("button","Copy","quiet");
 button.type="button";button.onclick=()=>{if(profile?.role==="admin")copyCodeText(item.code);};
 detail.append(code,label);row.append(detail,button);$("codeList").append(row);
 }
}
$("codesForm").onsubmit=async event=>{
 event.preventDefault();if(busy||profile?.role!=="admin")return;
 const count=Number($("codeCount").value),role=$("codeRole").value;
 if(!Number.isInteger(count)||count<1||count>50||!["student","teacher","cashier"].includes(role)){say("Choose a valid account type and a quantity between 1 and 50.","error");return;}
 const who=profile;busy=true;$("generateCodes").disabled=true;say("Generating access codes…");
 try{
 const result=await api("/rest/v1/rpc/wiz_make_invites","POST",{p_count:count,p_role:role});
 if(profile!==who)return;
 if(!Array.isArray(result)||result.length!==count||!result.every(x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x)))throw new Error("Unexpected response");
 generatedCodes.push(...result.map(code=>({code,role})));renderCodes();
 say(count+" access code(s) generated. Save them securely.","success","Access codes ready");
 }catch(err){if(err.status===401)handle(err);else say("Generation was not confirmed. Do not distribute codes from an uncertain request.","error");}
 finally{busy=false;$("generateCodes").disabled=false;}
};

// Store only the visual preference, never credentials or session tokens.
const themeMedia=matchMedia("(prefers-color-scheme: dark)");
let themePref=null;
try{const saved=localStorage.getItem("wizwallet-theme");if(["light","dark"].includes(saved))themePref=saved;}catch{}
function applyTheme(){const dark=(themePref??(themeMedia.matches?"dark":"light"))==="dark";document.documentElement.dataset.theme=dark?"dark":"light";$("theme").setAttribute("aria-pressed",String(dark));$("theme").setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");$("theme").textContent=dark?"☀":"☾";}
$("theme").onclick=()=>{themePref=document.documentElement.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("wizwallet-theme",themePref);}catch{}applyTheme();};
themeMedia.addEventListener("change",applyTheme);applyTheme();
