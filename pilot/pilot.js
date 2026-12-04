"use strict";
// Pilot: no persistence in browser storage; no elevated API keys.
const url="https://jpnhqzsnhrcimzyocwgh.supabase.co", key="sb_publishable_sdcYtpD3N-SjJlVtXv1RGA_RS0O2XPo";
const $=id=>document.getElementById(id);
let session=null,profile=null,portuguese=false,busy=false;
const money=n=>"W$ "+Number(n).toLocaleString("en-US");
const say=s=>{$("status").textContent=s;};
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;}
async function api(path,method="GET",body,token=session?.access_token){
 const headers={apikey:key,"Content-Type":"application/json"};
 if(token)headers.Authorization="Bearer "+token;
 const r=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:"no-store"});
 if(!r.ok){const e=new Error("Request unsuccessful");e.status=r.status;throw e;}
 return r.status===204?null:await r.json();
}
function clear(){session=null;profile=null;$("dashboard").hidden=true;$("login").hidden=false;["wallet","staff","history"].forEach(id=>$(id).replaceChildren());$("password").value="";}
function handle(e){if(e.status===401){clear();say("Session expired or sign-in unsuccessful. Please sign in again.");}else say("Unable to complete the request. Check your connection or contact school staff.");}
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
 profile=rows[0];if(!profile?.active||!["student","teacher","cashier","admin"].includes(profile.role)){await signOut();say("This account is not enabled for WizWallet.");return;}
 $("greeting").textContent="Hello, "+profile.display_name+"!";
 $("roleLabel").textContent=profile.role[0].toUpperCase()+profile.role.slice(1);
 $("login").hidden=true;$("dashboard").hidden=false;
 await load();say("");
 }catch(err){clear();say("Sign-in unsuccessful. Check your username and password, or ask the school.");}
 finally{busy=false;b.disabled=false;}
};
async function signOut(){const token=session?.access_token;clear();if(token){try{await api("/auth/v1/logout?scope=local","POST",undefined,token);}catch{}}}
$("logout").onclick=async()=>{await signOut();say("Signed out.");};
async function load(){
 const current=profile;if(!current)return;
 const balances=await api("/rest/v1/wiz_balances?select=id,display_name,username,balance&order=display_name.asc");
 const rows=await api("/rest/v1/wiz_transactions?select=student_id,amount,category,note,created_at&order=created_at.desc&limit=100");
 if(profile!==current)return;
 const byId=new Map(balances.map(b=>[b.id,b]));
 $("wallet").replaceChildren();$("staff").replaceChildren();$("history").replaceChildren();
 if(profile.role==="student"){
 const card=el("section",undefined,"panel balance");
 card.append(el("span","AVAILABLE BALANCE","eyebrow"),el("div",money(byId.get(profile.id)?.balance??0),"amount"),el("p","WizDollars · Spend at the physical school store.","muted"));$("wallet").append(card);
 }else{
 const card=el("section",undefined,"panel");card.append(el("h2","Student balances"));
 for(const b of balances){const line=el("div",undefined,"row transaction");line.append(el("span",b.display_name+" ("+b.username+")"),el("strong",money(b.balance)));card.append(line);}
 if(!balances.length)card.append(el("p","No test students yet.","muted"));$("wallet").append(card);
 if(balances.length)staffForm(balances);
 }
 for(const t of rows){const line=el("div",undefined,"row transaction"),detail=el("div",undefined,"detail");detail.append(el("strong",t.category),el("div",(profile.role==="student"?"":(byId.get(t.student_id)?.display_name??"Inactive student")+" · ")+new Date(t.created_at).toLocaleDateString("en-GB",{timeZone:"America/Sao_Paulo"}),"muted"));if(t.note)detail.append(el("div",t.note,"muted"));line.append(detail,el("strong",(t.amount>0?"+":"−")+money(Math.abs(t.amount)),t.amount>0?"positive value":"value"));$("history").append(line);}
 if(!rows.length)$("history").append(el("p","No transactions yet.","muted"));help();
}
function field(form,title,input){const l=el("label",title,"field");l.append(input);form.append(l);return input;}
function staffForm(balances){
 const section=el("section",undefined,"panel"),form=el("form",undefined,"form spaced");
 section.append(el("h2","Record a test transaction"),form);
 const select=field(form,"Student",el("select"));for(const b of balances){const o=el("option",b.display_name+" — "+money(b.balance));o.value=b.id;select.append(o);}
 const reason=field(form,"Category",el("select"));
 const cats=profile.role==="cashier"?["School store purchase"]:profile.role==="teacher"?["Homework","Revision","Book completed","Benchmark","Other"]:["Homework","Revision","Book completed","Benchmark","Other","Paper conversion","School store purchase"];
 for(const c of cats)reason.append(el("option",c));
 const amount=field(form,"Amount (W$)",el("input"));Object.assign(amount,{type:"number",min:"1",max:"1000000",step:"1",required:true});
 const note=field(form,"Notes (required for Other or Paper conversion)",el("input"));note.maxLength=200;
 const button=el("button","Confirm transaction","primary");form.append(button);
 let pending=null;
 form.onsubmit=async e=>{e.preventDefault();if(busy||!profile)return;
 const n=Number(amount.value),category=reason.value,details=note.value.trim();
 if(!Number.isSafeInteger(n)||n<1||n>1000000||(["Other","Paper conversion"].includes(category)&&!details)){say("Check amount and notes.");return;}
 const payload={p_student:select.value,p_amount:category==="School store purchase"?-n:n,p_category:category,p_note:details};
 const signature=JSON.stringify(payload);
 if(!pending||pending.signature!==signature)pending={signature,id:crypto.randomUUID()};
 if(!confirm("Record "+money(n)+" for the selected test student?"))return;
 busy=true;button.disabled=true;say("Recording transaction...");
 try{await api("/rest/v1/rpc/wiz_post_transaction","POST",{...payload,p_request:pending.id});pending=null;await load();say("Transaction recorded.");}
 catch(err){if(err.status===401)handle(err);else say("Transaction not confirmed. Check the balance and retry the same request if needed.");}
 finally{busy=false;button.disabled=false;}
 };$("staff").append(section);
}
$("refresh").onclick=async()=>{if(busy||!profile)return;busy=true;try{await load();say("Updated.");}catch(e){handle(e);}finally{busy=false;}};

// Store only the visual preference, never credentials or session tokens.
const themeMedia=matchMedia("(prefers-color-scheme: dark)");
let themePref=null;
try{const saved=localStorage.getItem("wizwallet-theme");if(["light","dark"].includes(saved))themePref=saved;}catch{}
function applyTheme(){const dark=(themePref??(themeMedia.matches?"dark":"light"))==="dark";document.documentElement.dataset.theme=dark?"dark":"light";$("theme").setAttribute("aria-pressed",String(dark));$("theme").setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");$("theme").textContent=dark?"☀":"☾";}
$("theme").onclick=()=>{themePref=document.documentElement.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("wizwallet-theme",themePref);}catch{}applyTheme();};
themeMedia.addEventListener("change",applyTheme);applyTheme();
