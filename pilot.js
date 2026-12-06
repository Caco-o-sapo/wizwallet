"use strict";
// Pilot: optional short-lived access token in sessionStorage; no elevated API keys.
const url="https://jpnhqzsnhrcimzyocwgh.supabase.co", key="sb_publishable_sdcYtpD3N-SjJlVtXv1RGA_RS0O2XPo";
const $=id=>document.getElementById(id);
let session=null,profile=null,portuguese=false,busy=false,selectedId=null,searchTerm="",pending=null,historyVersion=0;
const money=n=>"W$ "+Number(n).toLocaleString(staffPortuguese?"pt-BR":"en-US");
let toastTimer=null,toastRemaining=0,toastStarted=0,toastHover=false,toastFocus=false;
function pauseToast(){
 if(toastTimer!==null){clearTimeout(toastTimer);toastTimer=null;toastRemaining=Math.max(0,toastRemaining-(Date.now()-toastStarted));}
}
function resumeToast(){
 if($("status").hidden||toastRemaining<=0||toastHover||toastFocus||document.hidden||toastTimer!==null)return;
 toastStarted=Date.now();toastTimer=setTimeout(()=>{toastTimer=null;toastRemaining=0;say();},toastRemaining);
}
function say(message="",kind="info",title=""){
 pauseToast();toastRemaining=0;
 const box=$("status");
 if(!message){box.hidden=true;$("statusTitle").textContent="";$("statusMessage").textContent="";toastHover=false;toastFocus=false;return;}
 const severity=["success","error","warning","info"].includes(kind)?kind:"info";
 box.dataset.kind=severity;
 $("statusIcon").textContent=({success:"✓",error:"×",warning:"!",info:"i"})[severity];
 $("statusTitle").textContent=tr(title||({success:"Success",error:"Action unsuccessful",warning:"Attention",info:"Status"}[severity]));
 $("statusMessage").textContent=tr(message);
 box.hidden=false;toastHover=box.matches(":hover");toastFocus=box.contains(document.activeElement);
 // Keep warnings, errors, and progress messages visible until explicitly replaced or dismissed.
 if(severity==="success"||(severity==="info"&&!/(?:…|\.\.\.)\s*$/.test(message)))toastRemaining=severity==="success"?5500:6500;
 resumeToast();
}
$("dismissStatus").onclick=()=>say();
$("status").addEventListener("mouseenter",()=>{toastHover=true;pauseToast();});
$("status").addEventListener("mouseleave",()=>{toastHover=false;resumeToast();});
$("status").addEventListener("focusin",()=>{toastFocus=true;pauseToast();});
$("status").addEventListener("focusout",e=>{toastFocus=$("status").contains(e.relatedTarget);if(!toastFocus)resumeToast();});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseToast();else resumeToast();});
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;}
async function api(path,method="GET",body,token){
 if(arguments.length<4){if(rememberMode==="device"&&session&&getExpiry(session.access_token)<=Date.now()+60000)await renewStudentSession();token=session?.access_token;}
 const headers={apikey:key,"Content-Type":"application/json"};
 if(token)headers.Authorization="Bearer "+token;
 const r=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:"no-store"});
 if(!r.ok){const e=new Error("Request unsuccessful");e.status=r.status;try{e.detail=(await r.json()).message;}catch{}throw e;}
 return r.status===204?null:await r.json();
}
function restoreStudentDashboardHero(){const hero=$("dashboard").querySelector(".dashboard-hero");if(hero&&hero.parentElement!==$("dashboard"))$("dashboard").insertBefore(hero,$("adminNav"));hero?.classList.remove("student-home-header");}
function clear(){resetTalk();resetAcademyHub();resetCheckout();resetStore();say();resetWorkspace();resetDaily();resetBookProfile();resetSupport();resetWizPlay();resetMobile();forgetTabSession();resetPolish();resetOnboarding();resetWizCard();resetReports();resetSecurity();resetPersonalization();resetBatch();resetUsers();resetCodes();session=null;profile=null;setLocale(true);help();selectedId=null;searchTerm="";pending=null;historyVersion++;if($("reviewDialog").open)$("reviewDialog").close("cancel");restoreStudentDashboardHero();$("dashboard").hidden=true;$("login").hidden=false;["wallet","staff","history"].forEach(id=>$(id).replaceChildren());$("password").value="";}
function handle(e){if(e.status===401){clear();say(tr("Session expired or sign-in unsuccessful. Please sign in again."),"error");}else say(tr("Unable to complete the request. Check your connection or contact school staff."),"error");}
const PT_PREF="wizwallet-pt-help";
try{portuguese=localStorage.getItem(PT_PREF)==="on";}catch{}
let ptHelpTooltip=null,ptHelpAnchor=null,ptHelpTimer=0,ptHelpPreviousDescription=null;
function ptHelpSourceText(anchor){
 return Array.from(anchor.children).filter(child=>child.classList?.contains("pt")).map(child=>child.textContent.trim()).filter(Boolean).join(" ");
}
function preparePtHelpNode(node){
 if(!node?.isConnected||!portuguese||staffPortuguese)return;
 node.parentElement?.classList.add("pt-help-anchor");
}
function ensurePtHelpTooltip(anchor){
 if(!ptHelpTooltip){
  ptHelpTooltip=document.createElement("div");ptHelpTooltip.id="ptHelpTooltip";ptHelpTooltip.className="pt-help-tooltip";ptHelpTooltip.setAttribute("role","tooltip");ptHelpTooltip.hidden=true;
 }
 const host=anchor.closest("dialog[open]")||document.body;
 if(ptHelpTooltip.parentElement!==host)host.append(ptHelpTooltip);
 return ptHelpTooltip;
}
function positionPtHelpTooltip(anchor,tip){
 const rect=anchor.getBoundingClientRect();
 if(rect.bottom<0||rect.top>window.innerHeight)return false;
 tip.hidden=false;tip.style.left="12px";tip.style.top="12px";
 const box=tip.getBoundingClientRect(),gutter=12,gap=10;
 const maxLeft=Math.max(gutter,window.innerWidth-box.width-gutter);
 const left=Math.min(Math.max(gutter,rect.left),maxLeft);
 const below=window.innerHeight-rect.bottom-gutter>=box.height+gap;
 const above=rect.top-gutter>=box.height+gap;
 const top=below||!above?Math.min(window.innerHeight-box.height-gutter,rect.bottom+gap):Math.max(gutter,rect.top-box.height-gap);
 tip.style.left=left+"px";tip.style.top=top+"px";
 return true;
}
function hidePtHelpTooltip(){
 if(ptHelpTimer){clearTimeout(ptHelpTimer);ptHelpTimer=0;}
 if(ptHelpAnchor){
  if(ptHelpPreviousDescription===null)ptHelpAnchor.removeAttribute("aria-describedby");
  else ptHelpAnchor.setAttribute("aria-describedby",ptHelpPreviousDescription);
 }
 if(ptHelpTooltip){ptHelpTooltip.hidden=true;ptHelpTooltip.textContent="";}
 ptHelpAnchor=null;ptHelpPreviousDescription=null;
}
function showPtHelpTooltip(anchor,touch=false){
 if(!portuguese||staffPortuguese||!anchor?.isConnected)return;
 const text=ptHelpSourceText(anchor);if(!text)return;
 if(ptHelpAnchor!==anchor)hidePtHelpTooltip();
 const tip=ensurePtHelpTooltip(anchor);tip.textContent=text;tip.hidden=false;
 if(!positionPtHelpTooltip(anchor,tip)){hidePtHelpTooltip();return;}
 if(ptHelpAnchor!==anchor){
  ptHelpPreviousDescription=anchor.getAttribute("aria-describedby");
  const ids=(ptHelpPreviousDescription||"").split(/\s+/).filter(Boolean);
  if(!ids.includes("ptHelpTooltip"))anchor.setAttribute("aria-describedby",ids.concat("ptHelpTooltip").join(" "));
  ptHelpAnchor=anchor;
 }
 if(touch){
  if(ptHelpTimer)clearTimeout(ptHelpTimer);
  ptHelpTimer=window.setTimeout(()=>{ptHelpTimer=0;hidePtHelpTooltip();},3200);
 }
}
function ptPointerOverTooltip(event){
 if(!ptHelpTooltip||ptHelpTooltip.hidden||typeof event.clientX!=="number"||typeof event.clientY!=="number")return false;
 const rect=ptHelpTooltip.getBoundingClientRect();
 return event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom;
}
document.addEventListener("pointerover",event=>{
 if(event.pointerType==="touch"||!portuguese||staffPortuguese||ptPointerOverTooltip(event))return;
 const anchor=event.target.closest?.(".pt-help-anchor");
 if(!anchor||anchor.contains(event.relatedTarget))return;
 if(ptHelpTimer){clearTimeout(ptHelpTimer);ptHelpTimer=0;}
 showPtHelpTooltip(anchor);
});
document.addEventListener("pointerout",event=>{
 if(event.pointerType==="touch"||ptPointerOverTooltip(event))return;
 const anchor=event.target.closest?.(".pt-help-anchor");
 if(!anchor||anchor.contains(event.relatedTarget))return;
 if(anchor.contains(document.activeElement))return;
 const nextAnchor=event.relatedTarget?.closest?.(".pt-help-anchor");
 if(nextAnchor){showPtHelpTooltip(nextAnchor);return;}
 if(ptHelpAnchor===anchor)hidePtHelpTooltip();
});
document.addEventListener("pointermove",event=>{
 if(event.pointerType==="touch"||!ptHelpAnchor||!ptHelpTooltip||ptHelpTooltip.hidden||ptPointerOverTooltip(event))return;
 const nextAnchor=event.target.closest?.(".pt-help-anchor");
 if(nextAnchor){if(nextAnchor!==ptHelpAnchor)showPtHelpTooltip(nextAnchor);return;}
 if(!ptHelpAnchor.contains(document.activeElement))hidePtHelpTooltip();
});
document.addEventListener("pointerdown",event=>{
 if(!portuguese||staffPortuguese)return;
 const anchor=event.target.closest?.(".pt-help-anchor");
 if(event.pointerType==="touch"&&anchor){showPtHelpTooltip(anchor,true);return;}
 if(ptHelpAnchor&&!ptHelpAnchor.contains(event.target))hidePtHelpTooltip();
},true);
document.addEventListener("focusin",event=>{
 if(!portuguese||staffPortuguese)return;
 const anchor=event.target.closest?.(".pt-help-anchor");
 if(anchor)showPtHelpTooltip(anchor);
});
document.addEventListener("focusout",event=>{
 const anchor=event.target.closest?.(".pt-help-anchor");
 if(anchor&&!anchor.contains(event.relatedTarget)&&!anchor.matches(":hover")&&ptHelpAnchor===anchor)hidePtHelpTooltip();
});
function refreshPtHelpTooltip(){
 if(!ptHelpAnchor||!ptHelpTooltip||ptHelpTooltip.hidden)return;
 if(!ptHelpAnchor.isConnected||!positionPtHelpTooltip(ptHelpAnchor,ptHelpTooltip))hidePtHelpTooltip();
}
window.addEventListener("scroll",refreshPtHelpTooltip,true);
window.addEventListener("resize",refreshPtHelpTooltip);
function ptGuide(message,tag="p",style="pt-guide"){
 const node=el(tag,message,("pt "+style).trim());node.lang="pt-BR";node.hidden=true;
 if(portuguese&&!staffPortuguese)requestAnimationFrame(()=>preparePtHelpNode(node));
 return node;
}
function help(){
 const enabled=!staffPortuguese&&portuguese;
 document.querySelectorAll(".pt").forEach(e=>{
  e.hidden=true;e.lang="pt-BR";
  if(e.parentElement)e.parentElement.classList.toggle("pt-help-anchor",enabled);
 });
 document.documentElement.dataset.ptHelp=enabled?"on":"off";
 if(!enabled)hidePtHelpTooltip();
 $("help").setAttribute("aria-pressed",String(portuguese));
 $("help").textContent=staffPortuguese?"Português":portuguese?"PT Help ✓":"PT Help";$("help").hidden=staffPortuguese;
 $("help").title=enabled?"Ajuda ativa: passe o cursor, use Tab ou toque em um item para ver a explicação. Clique para desativar.":"Ativar ajuda em português";
 $("settingsHelp").setAttribute("aria-pressed",String(portuguese));
 $("settingsHelp").textContent=portuguese?"PT Help: On":"PT Help: Off";$("settingsHelp").hidden=staffPortuguese;
}
$("help").onclick=()=>{portuguese=!portuguese;try{localStorage.setItem(PT_PREF,portuguese?"on":"off");}catch{}help();};
help();
$("loginForm").onsubmit=async e=>{
 e.preventDefault();if(busy)return;busy=true;const b=e.target.querySelector("button");b.disabled=true;say(tr("Signing in..."));
 const username=$("username").value.trim().toLowerCase(),password=$("password").value;
 $("password").value="";
 try{
 if(!/^[a-z0-9_]{3,32}$/.test(username))throw new Error("Invalid username");
 session=await api("/auth/v1/token?grant_type=password","POST",{email:username+"@wizwallet.example.com",password},null);
 if(!session?.access_token||!session?.user?.id)throw new Error("Invalid session");
 if(!await activateSession())return;
 if($("keepSession").checked)rememberTabSession();else forgetTabSession();
 await load();say("");
 }catch(err){clear();say(tr("Sign-in unsuccessful. Check your username and password, or ask the school."),"error");}
 finally{busy=false;b.disabled=false;}
 if(profile?.role==="student"&&!profile.onboarding_seen_at)maybeOnboard();
};
async function signOut(){if(rememberMode==="device"&&session&&getExpiry(session.access_token)<=Date.now()+60000){try{await renewStudentSession();}catch{}}const token=session?.access_token;clear();if(token){try{await api("/auth/v1/logout?scope=local","POST",undefined,token);}catch{}}}
$("logout").onclick=async()=>{if(busy)return;await signOut();say(tr("Signed out."),"success");};
async function load(){
 const current=profile;if(!current)return;
 let balances=await api("/rest/v1/wiz_balances?select=id,display_name,username,balance&order=display_name.asc");
 if(profile!==current)return;
 balances=await attachUserAvatars(balances);
 if(profile!==current)return;
 renderOwnAvatar();restoreStudentDashboardHero();
 $("wallet").replaceChildren();$("staff").replaceChildren();
 if(profile.role==="student"){
 const b=balances.find(b=>b.id===profile.id);if(!b)throw new Error("Wallet unavailable");
 const card=el("section",undefined,"student-home-card"),hero=$("dashboard").querySelector(".dashboard-hero");
 if(hero){hero.classList.add("student-home-header");card.append(hero);}
 const balance=el("div",undefined,"student-home-balance"),copy=el("div",undefined,"wally-balance-copy");
 copy.append(el("span","AVAILABLE BALANCE","eyebrow"),el("div",money(b.balance),"amount"),el("p","WizDollars · Spend at the physical school store.","muted"));const wiz=el("button","Show my WizCard","wizcard-wallet-button");wiz.type="button";wiz.setAttribute("aria-haspopup","dialog");wiz.setAttribute("aria-controls","wizCardDialog");wiz.onclick=()=>openWizCard(wiz);copy.append(ptGuide("Saldo disponível em pontos da escola. Use na lojinha física. Show my WizCard = mostrar meu cartão."),wiz);const art=el("div",undefined,"wally-balance-art");art.append(createWally("celebrate"));balance.append(copy,art);card.append(balance);$("wallet").append(card);appendStudentOverview($("wallet"));
 await loadHistory(profile.id,"Your wallet");
 }else{
 if(!balances.some(b=>b.id===selectedId))selectedId=null;
 renderDirectory(balances);
 await showSelected(balances);
 }
 help();
}
function fold(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
function field(form,title,input,pt){const l=el("label",tr(title),"field");if(pt)l.append(ptGuide(pt,"small",""));l.append(input);form.append(l);return input;}
$("walletBackToDirectory").onclick=()=>{if(busy||pending||!profile||profile.role==="student")return;selectedId=null;$("walletTab").click();};
function renderDirectory(balances){
 const section=el("section",undefined,"panel student-picker"),heading=el("div",undefined,"row");
 heading.append(el("h2",tr("Select a student")),el("span",balances.length+(staffPortuguese?" alunos":" students"),"tag"));const refresh=el("button",tr("Refresh"),"quiet");refresh.type="button";refresh.onclick=()=>$("refresh").click();heading.append(refresh);section.append(heading,ptGuide("Selecione um aluno para consultar a carteira ou registrar uma movimentação, conforme seu cargo."));
 if(["admin","cashier"].includes(profile.role))appendCardLookup(section);
 const search=el("input");Object.assign(search,{type:"search",placeholder:tr("Search name or username…"),value:searchTerm,autocomplete:"off"});
 const f=el("div",undefined,"spaced");field(f,tr("Find a student"),search,"Busque pelo nome ou usuário");section.append(f);
 const results=el("div",undefined,"student-results spaced");section.append(results);
 const count=el("p","","muted spaced"),pager=el("div");let page=1;count.setAttribute("aria-live","polite");section.append(count,pager);
 function draw(){
 results.replaceChildren();const found=balances.filter(b=>fold(b.display_name+" "+b.username).includes(fold(search.value.trim())));
 count.textContent=found.length+(staffPortuguese?" de ":" of ")+balances.length+(staffPortuguese?" alunos":" students");
 if(!found.length)results.append(el("p",tr("No matching students."),"muted"));
 const paged=directoryPage(found,page);page=paged.page;directoryPager(pager,paged,n=>{page=n;draw();});
 for(const b of paged.rows){
 const button=el("button",undefined,"student-option");button.type="button";button.setAttribute("aria-pressed",String(selectedId===b.id));
 const avatar=createUserAvatar(b,"student-avatar"),name=el("span",undefined,"student-name");
 name.append(el("strong",b.display_name),el("small","@"+b.username,"muted"));
 button.append(avatar,name,el("strong",money(b.balance),"student-money"),el("span","Abrir carteira →","wallet-open-label"));
 button.onclick=async()=>{if(busy)return;if(pending&&pending.payload.p_student!==b.id){say(tr("Resolve the pending transaction before switching students."),"warning");return;}selectedId=b.id;draw();try{const task=showSelected(balances);mobileReveal($("staff"));await task;}catch(e){handle(e);}};
 results.append(button);
 }
 }
 search.oninput=()=>{searchTerm=search.value;page=1;draw();};draw();$("wallet").append(section);
}
async function showSelected(balances){
 const b=balances.find(x=>x.id===selectedId);
 $("walletPage").classList.toggle("staff-wallet-selected",!!b);$("walletBackToDirectory").hidden=!b;
 $("staff").replaceChildren();$("staffHistoryDrawer").hidden=!b;$("staffHistoryDrawer").open=false;resetWalletHistory();
 if(!b){$("staff").append(el("p",tr("Select a student above to manage their wallet."),"panel muted"));$("historyContext").textContent=tr("Select a student to view their transactions."); $("history").replaceChildren();historyVersion++;return;}
 const summary=el("section",undefined,"panel selection-summary"),identity=el("div",undefined,"selected-student-identity"),copy=el("div");
 copy.append(el("span",tr("SELECTED STUDENT"),"eyebrow"),el("h2",b.display_name),el("p","@"+b.username,"muted"));
 identity.append(createUserAvatar(b,"user-large-avatar"),copy);
 const balance=el("div",undefined,"selected-balance");balance.append(el("span",tr("Available balance"),"muted"),el("div",money(b.balance),"metric"));
 summary.append(identity,balance);$("staff").append(summary);
 const actions=el("div",undefined,"action-grid spaced");
 if(["admin","teacher"].includes(profile.role))buildWalletActions(actions,b);else if(profile.role==="cashier")actions.append(checkoutPanel(b));
 $("staff").append(actions);help();await loadHistory(b.id,b.display_name);
}
async function loadHistory(id,label){
 const version=++historyVersion,who=profile;
 resetWalletHistory();$("historyContext").textContent=label+" · "+tr("Latest 100 transactions");
 $("history").replaceChildren(el("p",tr("Loading…"),"muted"));
 const rows=await api("/rest/v1/wiz_transactions?select=student_id,amount,category,note,created_at,reversal_of&student_id=eq."+encodeURIComponent(id)+"&order=created_at.desc&limit=100");
 if(version!==historyVersion||profile!==who)return;
 $("history").replaceChildren();
 for(const t of rows){const line=el("div",undefined,"row transaction"),detail=el("div",undefined,"detail");
 detail.append(el("strong",tr(t.category)),el("div",new Date(t.created_at).toLocaleDateString(staffPortuguese?"pt-BR":"en-GB",{timeZone:"America/Sao_Paulo"}),"muted"));
 if(t.note)detail.append(el("div",t.note,"muted"));if(t.reversal_of)detail.append(el("small","Correction of "+t.reversal_of.slice(0,8),"muted"));
 line.append(detail,el("strong",(t.amount>0?"+":"−")+money(Math.abs(t.amount)),t.amount>0?"positive value":"debit-text value"));$("history").append(line);}
 if(!rows.length){if(profile?.role==="student"){const empty=el("div",undefined,"wally-empty");const copy=el("div");copy.append(el("strong","No transactions yet."),el("p","Your learning journey starts here.","muted"),ptGuide("Suas recompensas e compras aparecerão aqui."));empty.append(createWally("encourage"),copy);$("history").append(empty);}else $("history").append(el("p",tr("No transactions yet."),"muted"));}syncWalletHistory(1);
}
function review(b,payload,purchase){
 $("reviewDialog").querySelector("form > p:last-of-type").textContent=tr("Review the student and amount before confirming.");
 const dialog=$("reviewDialog"),details=$("reviewDetails"),button=$("reviewConfirm");
 $("reviewTitle").textContent=tr(purchase?"Confirm purchase":"Confirm reward");
 $("reviewIntro").textContent=tr(purchase?"WizDollars will be deducted from this wallet.":"WizDollars will be added to this wallet.");
 details.replaceChildren();
 for(const [k,v] of [["Student",b.display_name+" (@"+b.username+")"],["Category",tr(payload.p_category)],["Amount",(purchase?"−":"+")+money(Math.abs(payload.p_amount))],["Current balance",money(b.balance)],["Expected balance",money(Number(b.balance)+payload.p_amount)],["Notes",payload.p_note||"—"]]){
 details.append(el("dt",tr(k)),el("dd",v));}
 button.textContent=tr(purchase?"Confirm purchase":"Confirm reward");button.className="primary "+(purchase?"purchase-button":"reward-button");
 return new Promise(resolve=>{dialog.returnValue="cancel";dialog.addEventListener("close",()=>resolve(dialog.returnValue==="confirm"),{once:true});dialog.showModal();});
}
function actionForm(b,purchase){
 const section=el("section",undefined,"panel action-card "+(purchase?"purchase-card":"reward-card")),form=el("form",undefined,"form spaced");
 section.append(el("h2",tr(purchase?"− Register purchase":"+ Give WizDollars")),el("p",tr(purchase?"Physical school store":"Reward learning activities"),"muted"),ptGuide(purchase?"Registre uma compra na lojinha. Informe o valor e a descrição; confira antes de confirmar.":"Adicione pontos por atividades. Escolha categoria, valor e observações; confira antes de confirmar."),form);
 let reason=null;
 if(!purchase){reason=field(form,tr("Reward category"),el("select"),"Categoria da recompensa");const cats=["Homework","Revision","Book completed","Benchmark","Other"];if(profile.role==="admin")cats.push("Paper conversion");for(const c of cats)reason.append(Object.assign(el("option",tr(c)),{value:c}));}
 const amount=field(form,purchase?"Purchase amount (W$)":"Reward amount (W$)",el("input"),"Valor em WizDollars");Object.assign(amount,{type:"number",min:"1",max:"1000000",step:"1",required:true,inputMode:"numeric"});
 if(!purchase){const quick=el("div",undefined,"shortcuts");for(const n of [5,10,20,50,100]){const q=el("button",String(n),"quiet");q.type="button";q.onclick=()=>{amount.value=String(n);preview();};quick.append(q);}form.append(quick);}
 const note=field(form,purchase?"Item / description":"Notes (required for Other or Paper conversion)",el("input"),"Descrição / observações");note.maxLength=200;
 const previewBox=el("div",undefined,"balance-preview"),previewValue=el("strong","—"),error=el("p","","inline-error");error.setAttribute("aria-live","polite");
 previewBox.append(el("span",tr(purchase?"Remaining balance":"New balance"),"muted"),previewValue,error);form.append(previewBox);
 const button=el("button",tr(purchase?"Review purchase":"Review reward"),"primary "+(purchase?"purchase-button":"reward-button"));form.append(button);
 function preview(){const n=Number(amount.value),valid=Number.isSafeInteger(n)&&n>0&&n<=1000000;const low=purchase&&valid&&n>Number(b.balance);previewValue.textContent=valid?money(Number(b.balance)+(purchase?-n:n)):"—";error.textContent=low?tr("Insufficient balance."):"";button.disabled=!valid||low;}
 amount.oninput=preview;preview();
 form.onsubmit=async e=>{
 e.preventDefault();if(busy||!profile||selectedId!==b.id)return;
 const n=Number(amount.value),category=purchase?"School store purchase":reason.value,details=note.value.trim();
 if(!Number.isSafeInteger(n)||n<1||n>1000000||(["Other","Paper conversion"].includes(category)&&!details)){say(tr("Check the amount and required notes."),"error");return;}
 if(purchase&&n>Number(b.balance)){say(tr("The student does not have enough WizDollars."),"error",tr("Insufficient balance"));return;}
 const payload={p_student:b.id,p_amount:purchase?-n:n,p_category:category,p_note:details};
 const signature=JSON.stringify(payload);
 if(pending&&pending.signature!==signature){say(tr("A previous request is unresolved. Retry the same details before recording a different transaction."),"warning");return;}
 busy=true;button.disabled=true;
 try{
 if(!await review(b,payload,purchase))return;
 if(!pending)pending={signature,payload,id:crypto.randomUUID()};
 say(tr("Recording transaction…"));
 try{await api("/rest/v1/rpc/wiz_post_transaction","POST",{...payload,p_request:pending.id});}
 catch(err){
 if(err.status===401){handle(err);return;}
 if(err.status===400&&err.detail==="Insufficient balance"){pending=null;say(tr("The student does not have enough WizDollars. No amount was deducted."),"error",tr("Insufficient balance"));return;}
 if([400,403,404,422].includes(err.status)){pending=null;say(tr("The transaction was rejected. Check the details and your permissions."),"error");return;}
 say(tr("The server response was not confirmed. Retry the same details to avoid a duplicate."),"warning","Transaction status uncertain");return;
 }
 pending=null;amount.value="";note.value="";
 try{await load();say(staffPortuguese?(purchase?"Compra de ":"Recompensa de ")+money(n)+" registrada para "+b.display_name+".":(purchase?"Purchase of ":"Reward of ")+money(n)+" recorded for "+b.display_name+".","success","Transaction successful");}
 catch(err){say(tr("The transaction was recorded, but the balance could not be refreshed. Use Refresh before another transaction."),"warning","Transaction recorded");$("staff").replaceChildren();}
 }finally{busy=false;preview();}
 };
 return section;
}
$("refresh").onclick=async()=>{if(busy||!profile)return;if(pending){say(tr("Retry the pending transaction before refreshing."),"warning");return;}busy=true;try{await load();say(tr("Balances and transactions updated."),"success");}catch(e){handle(e);}finally{busy=false;}};

let generatedCodes=[];
function showPage(page){
 const admin=profile?.role==="admin",student=profile?.role==="student",staff=admin||profile?.role==="teacher";
 const map={wallet:"walletPage",codes:"codesPage",users:"usersPage",batch:"batchPage",reports:"reportsPage",history:"studentHistoryPage",settings:"settingsPage",play:"playPage",support:"supportPage",store:"storePage",academy:"academyPage",guide:"guidePage",talk:"talkPage"};
 const allowed=["wallet","settings",...((student||staff)?["talk"]:[]),...(["admin","teacher","cashier"].includes(profile?.role)?["academy","guide"]:[]),...(student?["history","play","store"]:[]),...(["teacher","cashier","admin"].includes(profile?.role)?["store"]:[]),...(staff?["batch"]:[]),...(admin?["codes","users","reports","support"]:[])];
 if(!allowed.includes(page))page="wallet";
 const changed=$(map[page]).hidden;
 for(const [name,id] of Object.entries(map))$(id).hidden=name!==page;
 if(changed&&typeof wizPageMotion==="function")wizPageMotion($(map[page]));
 if(student&&typeof markStudentChecklistStep==="function")markStudentChecklistStep(page);
 if(student&&(page==="store"||page==="play")&&typeof showStudentModuleTip==="function")showStudentModuleTip(page,$(map[page]));
 const tabs={wallet:"walletTab",codes:"codesTab",users:"usersTab",batch:"batchTab",reports:"reportsTab",history:"studentHistoryTab",settings:"settingsTab",play:"playTab",support:"supportTab",store:"storeTab",academy:"academyTab",guide:"guideTab",talk:"talkTab"};
 for(const [name,id] of Object.entries(tabs)){$(id).hidden=!allowed.includes(name);$(id).setAttribute("aria-pressed",String(name===page));}
 $("studentCardTab").hidden=true;
 $("walletTabLabel").textContent=student?"My wallet":tr("Wallet management");
 $("staffNavLabel").textContent=tr(admin?"ADMINISTRATION":student?"STUDENT AREA":staff?"TEACHER TOOLS":"SCHOOL STORE");
 $("dashboard").dataset.role=profile?.role??"";$("staffGuideCard").hidden=!profile||student;const guideTitle=$("staffGuideCard").querySelector("h2"),guideDesc=$("staffGuideCard").querySelector("p");guideTitle.textContent="Precisa de ajuda?";guideDesc.textContent="Consulte os procedimentos ou pratique antes de operar.";
 if(student)$("studentHistoryHost").append($("historyPanel"));else $("staffHistoryDrawer").append($("historyPanel"));
 if(student&&page==="history"&&typeof showStudentModuleTip==="function")showStudentModuleTip("history",$("studentHistoryHost"));
 $("staffGuideDrawer").hidden=!profile||student;$("staffHistoryDrawer").hidden=student||!selectedId;
 if(page==="settings"&&profile){renderSettings();$("adminSupportShortcut").hidden=!admin;}
 if(page==="academy")renderAcademyHub();if(page==="guide")renderGuidePage();
 renderMobileNav(page);if(profile&&page!=="talk")setTimeout(()=>checkTalkUnread(),1200);
}
// Friendly codes encode to the existing enrollment protocol; the server still validates the hashed invitation.
const inviteWords=["LUA","SOL","MAR","CUP","BOOK","STAR","FROG","BLUE","WAVE","LEAF","RAIN","MOON","TREE","BIRD","FISH","CAKE","SNOW","PARK","ROSE","MINT","LIME","PEAR","PLUM","WIND","BOAT","BELL","DESK","KITE","SAND","GOLD","BEAN","POND"],inviteAlphabet="23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function normalizeInvite(raw){
 if(typeof raw!=="string")return "";
 const compact=raw.trim().replace(/[\s-]/g,"").toUpperCase();
 if(/^[A-F0-9]{32}$/.test(compact))return compact.toLowerCase();
 if(!compact.startsWith("WIZ")||compact.length<18||compact.length>19)return "";
 const tail=compact.slice(-12),word=compact.slice(3,-12),w=inviteWords.indexOf(word);
 if(w<0||[...tail].some(x=>!inviteAlphabet.includes(x)))return "";
 const byte=n=>n.toString(16).padStart(2,"0");
 return "a7c901"+byte(w)+[...tail].map(x=>byte(inviteAlphabet.indexOf(x))).join("");
}

function resetCodes(){
 generatedCodes=[];inviteRows=[];inviteSelection.clear();$("inviteHistory").replaceChildren();$("codeMetrics").replaceChildren();$("codeSearch").value="";$("codeStatus").value="all";$("codeRoleFilter").value="all";$("showArchived").checked=false;$("batchFilter").replaceChildren(new Option(tr("All batches"),"all"));$("codeList").replaceChildren();$("codeOutput").hidden=true;$("adminNav").hidden=true;
 $("codeRole").value="student";$("codeCount").value="1";document.querySelector('input[name="inviteMode"][value="single"]').checked=true;document.querySelector('input[name="inviteDays"][value="1"]').checked=true;syncGenerate();showPage("wallet");
}
$("walletTab").onclick=async()=>{if(busy)return;showPage("wallet");if(pending)return;busy=true;try{await load();}catch(e){handle(e);}finally{busy=false;}};
$("codesTab").onclick=()=>{if(!busy&&profile?.role==="admin"){showPage("codes");refreshInvites();}};
async function copyCodeText(value){
 try{await navigator.clipboard.writeText(value);say(tr("Access code(s) copied. Share privately."),"success");}
 catch{say(tr("Clipboard unavailable. Select and copy the displayed code manually."),"warning");}
}
$("copyCodes").onclick=()=>{if(profile?.role==="admin"&&generatedCodes.length)copyCodeText(generatedCodes.map(x=>x.code).join("\n"));};
function renderCodes(){
 $("codeList").replaceChildren();$("codeOutput").hidden=!generatedCodes.length;
 for(const item of generatedCodes){
 const row=el("div",undefined,"code-row"),detail=el("div",undefined,"code-detail"),code=el("code",item.code),label=el("small",(staffPortuguese?({student:"Aluno",teacher:"Professor",cashier:"Secretaria"}[item.role]??item.role)+" · "+item.uses+" uso(s) · "+(item.days===1?"24 horas":item.days+" dias"):item.role+" · "+item.uses+" use(s) · "+item.days+" days"),"muted"),button=el("button",tr("Copy"),"quiet");
 button.type="button";button.onclick=()=>{if(profile?.role==="admin")copyCodeText(item.code);};
 detail.append(code,label);row.append(detail,button);$("codeList").append(row);
 }
}
$("codesForm").onsubmit=async event=>{
 event.preventDefault();if(busy||profile?.role!=="admin")return;
 const mode=document.querySelector('input[name="inviteMode"]:checked').value,n=Number($("codeCount").value),role=$("codeRole").value,days=Number(document.querySelector('input[name="inviteDays"]:checked').value),count=mode==="group"?1:n,uses=mode==="group"?n:1;
 if(!Number.isInteger(n)||n<1||n>50||!["student","teacher","cashier"].includes(role)||![1,7,30].includes(days)||(mode==="group"&&(role!=="student"||n<2))){say(tr("Choose a valid account type and a quantity between 1 and 50."),"error");return;}
 const who=profile;busy=true;$("generateCodes").disabled=true;say(tr("Generating access codes…"));
 try{
 const result=await api("/rest/v1/rpc/wiz_make_smart_invites","POST",{p_count:count,p_role:role,p_uses:uses,p_days:days});
 if(profile!==who)return;
 if(!Array.isArray(result)||result.length!==count||!result.every(x=>typeof x==="string"&&x.startsWith("WIZ-")&&normalizeInvite(x)))throw new Error("Unexpected response");
 generatedCodes.push(...result.map(code=>({code,role,uses,days})));renderCodes();
 say(count+(staffPortuguese?" código(s) gerado(s). Guarde em local seguro.":" access code(s) generated. Save them securely."),"success","Access codes ready");try{await loadInvites();}catch{say(tr("Codes generated, but history could not be refreshed. Save your codes and use Refresh."),"warning");}
 }catch(err){if(err.status===401)handle(err);else say(tr("Generation was not confirmed. Do not distribute codes from an uncertain request."),"error");}
 finally{busy=false;syncGenerate();}
};


let inviteRows=[],inviteSelection=new Set();
const roles={student:"Student",teacher:"Teacher",cashier:"Reception"};
const dateText=v=>v?new Date(v).toLocaleString(staffPortuguese?"pt-BR":"en-GB",{timeZone:"America/Sao_Paulo",dateStyle:"short",timeStyle:"short"}):"—";
function syncGenerate(){
 const role=$("codeRole").value; $("groupInviteMode").disabled=role!=="student";
 if(role!=="student"&&$("groupInviteMode").checked)document.querySelector('input[name="inviteMode"][value="single"]').checked=true;
 const group=$("groupInviteMode").checked,n=Number($("codeCount").value);
 $("codeCount").min=group?"2":"1";
 $("codeCountLabel").textContent=group?"Quantidade máxima de usos":"Quantidade de códigos";
 $("inviteCountPreview").textContent=group?"1":String(n||0);$("inviteUsesPreview").textContent=group?String(n||0):"1";
 $("inviteModeNote").textContent=group?"Convite coletivo somente para alunos. Cada cadastro utiliza uma vaga.":"Cada código cria apenas uma conta.";
 $("generateCodes").textContent=group?"Gerar convite coletivo":"Gerar "+(Number.isInteger(n)&&n>=1&&n<=50?n:"")+" código"+(n===1?"":"s");
 $("generateCodes").disabled=busy||!Number.isInteger(n)||n<(group?2:1)||n>50;
 for(const b of $("roleCards").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.role===role));
 for(const b of $("codeQuick").querySelectorAll("button")){b.disabled=group&&b.textContent==="1";b.setAttribute("aria-pressed",String(Number(b.textContent)===n));}
}
$("codeRole").onchange=syncGenerate;$("codeCount").oninput=syncGenerate;
for(const b of $("roleCards").querySelectorAll("button"))b.onclick=()=>{$("codeRole").value=b.dataset.role;syncGenerate();};
for(const b of $("codeQuick").querySelectorAll("button"))b.onclick=()=>{$("codeCount").value=b.textContent;syncGenerate();};
for(const b of document.querySelectorAll('input[name="inviteMode"]'))b.onchange=()=>{if($("groupInviteMode").checked&&Number($("codeCount").value)<2){$("codeCount").value="10";document.querySelector('input[name="inviteDays"][value="1"]').checked=true;}syncGenerate();};
syncGenerate();
async function loadInvites(){
 const who=profile,rows=await api("/rest/v1/rpc/wiz_list_invites","POST",{});
 if(profile!==who||who?.role!=="admin")return;
 if(!Array.isArray(rows))throw Error("Unexpected invitation history");
 inviteRows=rows;inviteSelection.clear();
 const previous=$("batchFilter").value; $("batchFilter").replaceChildren(new Option(tr("All batches"),"all"));
 for(const id of [...new Set(rows.map(r=>r.batch_id))]){const batch=rows.filter(r=>r.batch_id===id);$("batchFilter").append(new Option(id.slice(0,8)+" · "+dateText(batch[0].created_at)+" ("+batch.length+")",id));}
 if([...$("batchFilter").options].some(o=>o.value===previous))$("batchFilter").value=previous;
 drawInvites();
}
async function refreshInvites(){
 if(busy||profile?.role!=="admin")return;busy=true;
 try{await loadInvites();}catch(e){handle(e);}finally{busy=false;}
}
$("refreshCodes").onclick=refreshInvites;
function visibleInvites(){
 const search=fold($("codeSearch").value.trim()),status=$("codeStatus").value,role=$("codeRoleFilter").value,batch=$("batchFilter").value;
 return inviteRows.filter(r=>($("showArchived").checked||!r.archived_at)&&(status==="all"||r.status===status)&&(role==="all"||r.role===role)&&(batch==="all"||r.batch_id===batch)&&fold([r.hint,r.id,r.batch_id,r.used_by,r.created_by,...(r.redemptions??[]).map(x=>x.username)].filter(Boolean).join(" ")).includes(search));
}
function syncSelection(){
 const selectable=visibleInvites().filter(r=>!r.archived_at),n=inviteSelection.size;
 $("archiveSelected").disabled=!n||busy;$("archiveSelected").textContent=(staffPortuguese?"Arquivar selecionados (":"Archive selected (")+n+")";
 $("selectAllCodes").checked=selectable.length>0&&selectable.every(r=>inviteSelection.has(r.id));$("selectAllCodes").indeterminate=n>0&&!$("selectAllCodes").checked;
}
function drawInvites(){
 const active=inviteRows.filter(r=>!r.archived_at),metrics=$("codeMetrics");metrics.replaceChildren();
 for(const [label,n,kind] of [["Total",active.length,"total"],["Available",active.filter(r=>r.status==="available").length,"available"],["Used",active.filter(r=>r.status==="used").length,"used"],["Expired / revoked",active.filter(r=>["expired","revoked"].includes(r.status)).length,"expired"]]){
 const card=el("div",undefined,"code-stat "+kind);card.append(el("span",tr(label),"muted"),el("strong",String(n),"metric"));metrics.append(card);}
 $("codeTotal").textContent=inviteRows.length+(staffPortuguese?" registros":" records");
 const visible=visibleInvites(),host=$("inviteHistory");host.replaceChildren();
 for(const r of visible){
 const row=el("article",undefined,"invite-row"),check=el("input");check.type="checkbox";check.checked=inviteSelection.has(r.id);check.disabled=!!r.archived_at;check.setAttribute("aria-label","Select code "+(r.hint??r.id.slice(0,8)));check.onchange=()=>{if(check.checked)inviteSelection.add(r.id);else inviteSelection.delete(r.id);syncSelection();};
 const main=el("div",undefined,"invite-main"),title=el("div",undefined,"invite-title");title.append(el("strong",r.hint?"•••• "+r.hint:"ID "+r.id.slice(0,8)),el("span",tr(r.status[0].toUpperCase()+r.status.slice(1)),"invite-badge "+r.status));if(r.archived_at)title.append(el("span",tr("Archived"),"invite-badge archived"));
 main.append(title,el("p",tr(roles[r.role]??r.role)+(staffPortuguese?" · Lote ":" · Batch ")+r.batch_id.slice(0,8),"muted"));
 const dates=el("div",undefined,"invite-dates");
 dates.append(el("span",(staffPortuguese?"Criado em: ":"Created: ")+dateText(r.created_at)),el("span",(staffPortuguese?"Expira em: ":"Expires: ")+dateText(r.expires_at)),el("span",(staffPortuguese?"Criado por: ":"Created by: ")+(r.created_by??"—")));
 const used=Number(r.use_count??(r.status==="used"?1:0)),max=Number(r.max_uses??1);const useBox=el("div",undefined,"invite-usage");const meter=el("progress");meter.max=max;meter.value=used;meter.setAttribute("aria-label","Utilizações do convite");useBox.append(el("strong",used+" / "+max+" usos"),meter,el("small",r.status==="available"?(max-used)+" cadastro(s) restante(s)":"Sem novos cadastros","muted"));main.append(useBox);if(r.redemptions?.length){const detail=el("details",undefined,"invite-redemptions");detail.append(el("summary","Contas cadastradas ("+r.redemptions.length+")"));for(const entry of r.redemptions)detail.append(el("p","@"+entry.username+" · "+dateText(entry.redeemed_at),"muted"));main.append(detail);}
 if(r.revoked_at)dates.append(el("span",(staffPortuguese?"Revogado em: ":"Revoked: ")+dateText(r.revoked_at)),el("span",(staffPortuguese?"Revogado por: ":"Revoked by: ")+(r.revoked_by??"—")));
 if(r.archived_at)dates.append(el("span",(staffPortuguese?"Arquivado em: ":"Archived: ")+dateText(r.archived_at)));
 main.append(dates);row.append(check,main);
 const actions=el("div",undefined,"invite-actions");
 if(r.recoverable){const b=el("button",tr("View code"),"quiet");b.type="button";b.onclick=()=>revealInvite(r);actions.append(b);}
 else if(r.status==="available"&&!r.archived_at){actions.append(el("small",tr("Legacy code · not recoverable"),"muted"));}
 if(!r.archived_at){const a=el("button",r.status==="available"?"Revogar e arquivar":tr("Archive"),"quiet archive-one");a.type="button";a.onclick=()=>archiveInvites([r.id]);actions.append(a);}
 row.append(actions);
 host.append(row);
 }
 if(!visible.length)host.append(el("p",tr("No invitations match your filters."),"muted"));
 $("inviteCount").textContent=visible.length+(staffPortuguese?" exibidos · ":" shown · ")+inviteRows.filter(r=>r.archived_at).length+(staffPortuguese?" arquivados":" archived");syncSelection();
}
for(const id of ["codeSearch","codeStatus","codeRoleFilter","batchFilter","showArchived"])$(id).addEventListener(id==="codeSearch"?"input":"change",()=>{inviteSelection.clear();drawInvites();});
$("selectAllCodes").onchange=()=>{inviteSelection=new Set($("selectAllCodes").checked?visibleInvites().filter(r=>!r.archived_at).map(r=>r.id):[]);drawInvites();};
$("archiveSelected").onclick=()=>archiveInvites([...inviteSelection]);
async function archiveInvites(ids){
 if(busy||profile?.role!=="admin"||!ids.length)return;
 if(ids.length>500){say(tr("Select no more than 500 codes at a time."),"warning");return;}
 busy=true;const dialog=$("reviewDialog"),details=$("reviewDetails"),button=$("reviewConfirm");
 $("reviewTitle").textContent=tr("Archive invitations");$("reviewIntro").textContent=tr("Remove these invitations from the active list.");
 $("reviewDialog").querySelector("form > p:last-of-type").textContent="Os usos restantes serão revogados. As contas cadastradas e o histórico serão preservados.";
 details.replaceChildren(el("dt",tr("Selected codes")),el("dd",String(ids.length)));
 button.textContent=tr("Archive codes");button.className="primary purchase-button";
 try{
 const ok=await new Promise(resolve=>{dialog.returnValue="cancel";dialog.addEventListener("close",()=>resolve(dialog.returnValue==="confirm"),{once:true});dialog.showModal();});
 if(!ok)return;
 const n=await api("/rest/v1/rpc/wiz_archive_invites","POST",{p_ids:ids});generatedCodes=[];renderCodes();
 try{await loadInvites();say(n+(staffPortuguese?" convite(s) arquivado(s).":" invitation(s) archived."),"success","Invitations updated");}
 catch{say(tr("Archive confirmed; history refresh failed. Use Refresh."),"warning");}
 }catch(e){handle(e);}finally{busy=false;syncSelection();}
}


let enrollReady=false,enrollCheck=0;
function wipeEnrollment(){
 $("enrollForm").reset();$("enrollPassword").type="password";$("enrollAgain").type="password";
}
function showAuth(mode){
 const create=mode==="enroll";$("signInView").hidden=create;$("enrollView").hidden=!create;
 if(!create){enrollCheck++;wipeEnrollment();}
}
async function checkEnrollment(){
 const check=++enrollCheck;enrollReady=false;$("submitEnroll").disabled=true;
 $("enrollAvailability").hidden=false;$("enrollAvailability").textContent=tr("Checking registration availability…");
 try{
 const response=await api("/functions/v1/wiz-enroll","GET",undefined,null);
 if(check!==enrollCheck)return;
 enrollReady=response?.ready===true;
 }catch{if(check!==enrollCheck)return;enrollReady=false;}
 if(check!==enrollCheck)return;
 $("enrollAvailability").hidden=enrollReady;
 $("enrollAvailability").textContent=enrollReady?"":tr("Registration is not available yet. Please contact your school.");
 $("submitEnroll").disabled=!enrollReady;
}
$("openEnroll").onclick=()=>{if(busy)return;say();showAuth("enroll");checkEnrollment();};
$("backLogin").onclick=()=>{if(busy)return;say();showAuth("login");};
$("showEnrollPassword").onchange=()=>{const type=$("showEnrollPassword").checked?"text":"password";$("enrollPassword").type=type;$("enrollAgain").type=type;};
$("enrollForm").onsubmit=async e=>{
 e.preventDefault();if(busy||!enrollReady||profile)return;
 const code=normalizeInvite($("enrollCode").value),name=$("enrollName").value.trim(),username=$("enrollUser").value.trim().toLowerCase(),password=$("enrollPassword").value;
 if(!/^[a-f0-9]{32}$/.test(code)||!name||name.length>80||!/^[a-z0-9_]{3,32}$/.test(username)||password.length<10||new TextEncoder().encode(password).length>72||password!==$("enrollAgain").value){say(tr("Check your access code, username and matching passwords (at least 10 characters)."),"error","Check your details");return;}
 busy=true;$("submitEnroll").disabled=true;say(tr("Creating your account…"));
 try{
 const result=await api("/functions/v1/wiz-enroll","POST",{code,name,username,password},null);
 if(result?.ok!==true)throw Error("Unconfirmed registration");
 showAuth("login");$("username").value=username;say(tr("Your account is ready. Sign in with your username and password."),"success","Welcome to WizWallet!");
 }catch(err){
 $("enrollPassword").value="";$("enrollAgain").value="";
 say(err.status===400?"Registration was rejected. Check your code and username or contact your school.":"Registration could not be confirmed. Try logging in first before using another invitation.","error");
 }finally{busy=false;$("submitEnroll").disabled=!enrollReady;}
};

// Store only visual preferences in localStorage.
const themeMedia=matchMedia("(prefers-color-scheme: dark)");
let themePref="light";
try{const saved=localStorage.getItem("wizwallet-theme");if(["light","dark","system"].includes(saved))themePref=saved;}catch{}
function applyTheme(){const dark=(themePref==="system"?(themeMedia.matches?"dark":"light"):themePref)==="dark";document.documentElement.dataset.theme=dark?"dark":"light";$("theme").setAttribute("aria-pressed",String(dark));$("theme").setAttribute("aria-label",tr(dark?"Switch to light mode":"Switch to dark mode"));$("theme").textContent=dark?"☀":"☾";}
$("theme").onclick=()=>{themePref=document.documentElement.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("wizwallet-theme",themePref);}catch{}applyTheme();};
themeMedia.addEventListener("change",applyTheme);applyTheme();
