"use strict";
const TAB_KEY="wizwallet-tab-v1",DEVICE_KEY="wizwallet-student-device-v1",PREF_KEY="wizwallet-reading-v1",TAB_MAX=30*60*1000,STUDENT_MAX=7*24*60*60*1000;
let tabDeadline=0,tabTimer=null,rememberMode="",refreshFlight=null,sessionEpoch=0;
function readDevice(){try{return JSON.parse(localStorage.getItem(DEVICE_KEY)||"null");}catch{return null;}}
function forgetTabSession(){sessionEpoch++;try{sessionStorage.removeItem(TAB_KEY);if(rememberMode==="device"&&readDevice()?.uid===session?.user?.id)localStorage.removeItem(DEVICE_KEY);}catch{}rememberMode="";tabDeadline=0;clearTimeout(tabTimer);tabTimer=null;}
function getExpiry(token){try{const body=token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");return Number(JSON.parse(atob(body.padEnd(Math.ceil(body.length/4)*4,"="))).exp)*1000;}catch{return 0;}}
function saveRemembered(){
 if(rememberMode==="device"){localStorage.setItem(DEVICE_KEY,JSON.stringify({uid:session.user.id,token:session.access_token,refresh:session.refresh_token,deadline:tabDeadline}));}
 else if(rememberMode==="tab")sessionStorage.setItem(TAB_KEY,JSON.stringify({token:session.access_token,deadline:tabDeadline}));
}
function rememberTabSession(){
 const expiry=getExpiry(session?.access_token??"");
 if(!expiry||expiry<=Date.now())return;
 rememberMode=profile?.role==="student"&&session.refresh_token&&navigator.locks?"device":"tab";
 tabDeadline=rememberMode==="device"?Date.now()+STUDENT_MAX:Math.min(expiry,Date.now()+TAB_MAX);
 try{saveRemembered();scheduleTabExpiry();}catch{forgetTabSession();say("This browser cannot remember the session. Sign in again after reloading.","warning");}
}
function scheduleTabExpiry(){
 clearTimeout(tabTimer);if(!tabDeadline)return;
 const next=rememberMode==="device"?Math.min(tabDeadline,getExpiry(session?.access_token??"")-60000):tabDeadline;
 tabTimer=setTimeout(expireTab,Math.max(1000,next-Date.now()));
}
async function renewStudentSession(){
 if(rememberMode!=="device"||!session?.refresh_token)return;
 if(refreshFlight)return refreshFlight;
 const epoch=sessionEpoch,uid=session.user.id;
 const work=async()=>{
  if(epoch!==sessionEpoch||rememberMode!=="device")return;
  const saved=readDevice();
  if(!saved||saved.uid!==uid||saved.deadline!==tabDeadline||Date.now()>=tabDeadline){const e=Error("Session ended");e.status=401;throw e;}
  if(getExpiry(saved.token)>Date.now()+60000){session={...session,access_token:saved.token,refresh_token:saved.refresh};scheduleTabExpiry();return;}
  const next=await api("/auth/v1/token?grant_type=refresh_token","POST",{refresh_token:saved.refresh},null);
  if(epoch!==sessionEpoch||rememberMode!=="device")return;
  if(!next?.access_token||!next?.refresh_token||next.user?.id!==uid){const e=Error("Invalid refresh");e.status=401;throw e;}
  if(readDevice()?.refresh!==saved.refresh)return;
  session=next;saveRemembered();scheduleTabExpiry();
 };
 refreshFlight=navigator.locks.request("wizwallet-student-refresh",work);
 try{await refreshFlight;}finally{refreshFlight=null;}
}
async function expireTab(){
 if(!tabDeadline)return;
 if(Date.now()>=tabDeadline){if(busy){tabTimer=setTimeout(expireTab,1000);return;}await signOut();say(tr("Your saved tab session expired. Sign in again."),"info");return;}
 if(rememberMode==="device"&&getExpiry(session?.access_token??"")<=Date.now()+60000){
  try{await renewStudentSession();}catch(e){if(e.status===400||e.status===401||e.status===403){if(!busy){clear();say(tr("Your saved tab session expired. Sign in again."),"info");}else tabTimer=setTimeout(expireTab,1000);}else tabTimer=setTimeout(expireTab,15000);}
 }
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)expireTab();});
window.addEventListener("online",()=>expireTab());
window.addEventListener("storage",e=>{if(e.key===DEVICE_KEY&&rememberMode==="device"&&session){const saved=readDevice();if(!saved||saved.uid!==session.user.id||saved.deadline!==tabDeadline){clear();say(tr("Your saved tab session expired. Sign in again."),"info");}else if(getExpiry(saved.token)>=getExpiry(session.access_token)){session={...session,access_token:saved.token,refresh_token:saved.refresh};scheduleTabExpiry();}}});
async function activateSession(){
 if(!session?.access_token||!session?.user?.id)throw Error("Invalid session");
 const rows=await api("/rest/v1/wiz_profiles?select=id,username,display_name,role,active,avatar,onboarding_seen_at,current_book&id=eq."+encodeURIComponent(session.user.id));
 profile=rows[0];
 if(!profile?.active||!["student","teacher","cashier","admin"].includes(profile.role)){await signOut();say(tr("This account is not enabled for WizWallet."),"error");return false;}
 setLocale(profile.role!=="student");help();syncAppearance();$("greeting").textContent=(staffPortuguese?"Olá, ":"Hello, ")+profile.display_name+"!";$("roleLabel").textContent=tr(profile.role==="cashier"?"Reception":profile.role[0].toUpperCase()+profile.role.slice(1));
 renderOwnAvatar();applyBookTheme();suggestBookCollection();$("replayOnboarding").hidden=profile.role!=="student";
 $("login").hidden=true;$("dashboard").hidden=false;$("adminNav").hidden=false;showPage("wallet");return true;
}
async function restoreTab(){
 let saved,device=false;
 try{saved=JSON.parse(sessionStorage.getItem(TAB_KEY)||"null");if(!saved&&navigator.locks){saved=readDevice();device=!!saved;}}catch{forgetTabSession();return;}
 if(!saved)return;
 const expiry=getExpiry(saved.token??"");
 if(typeof saved.token!=="string"||!Number.isFinite(saved.deadline)||saved.deadline<=Date.now()||saved.deadline>Date.now()+(device?STUDENT_MAX:TAB_MAX)||(!device&&(expiry<=Date.now()||saved.deadline>expiry))||(device&&(!saved.uid||typeof saved.refresh!=="string"))){try{if(device)localStorage.removeItem(DEVICE_KEY);}catch{}forgetTabSession();return;}
 busy=true;$("loginForm").querySelector('button[type="submit"]').disabled=true;$("openEnroll").disabled=true;say(tr("Restoring your private tab session…"));
 try{
 rememberMode=device?"device":"tab";tabDeadline=saved.deadline;
 if(device){session={access_token:saved.token,refresh_token:saved.refresh,user:{id:saved.uid}};await renewStudentSession();}
 const user=await api("/auth/v1/user","GET",undefined,device?session.access_token:saved.token);
 if(!user?.id||(device&&user.id!==saved.uid))throw Error("Session invalid");
 session={...session,access_token:device?session.access_token:saved.token,user};
 if(!await activateSession())return;
 if(device&&profile.role!=="student"){await signOut();return;}
 scheduleTabExpiry();await load();say();
 }catch(e){if(device&&(!e.status||e.status>=500||e.status===429)){rememberMode="";clear();say(tr("Your session could not be restored. Sign in again."),"info");}else{clear();say(tr("Your session could not be restored. Sign in again."),"info");}}
 finally{busy=false;$("loginForm").querySelector('button[type="submit"]').disabled=false;$("openEnroll").disabled=false;}
 if(profile?.role==="student"&&!profile.onboarding_seen_at)maybeOnboard();
}
function resetPolish(){
 $("settingsName").textContent="";$("settingsUsername").textContent="";$("settingsAvatar").textContent="W$";$("settingsAvatar").style.background="";$("sessionInfo").textContent="";$("forgetSession").hidden=true;$("keepSession").checked=false;
}
function renderSettings(){
 syncAppearance();applyBookTheme();
 const a=avatars.find(x=>x[0]===profile?.avatar);
 $("settingsAvatar").textContent=a?a[1]:(profile.display_name.slice(0,1).toUpperCase()||"W$");$("settingsAvatar").style.background=a?a[3]:"#dbeafe";
 $("settingsName").textContent=profile.display_name;$("settingsUsername").textContent="@"+profile.username;
 $("sessionInfo").textContent=tr(rememberMode==="device"?"This device is remembered for up to 7 days. Sign out on shared devices.":tabDeadline?"This tab is remembered for up to 30 minutes. Sign out on shared devices.":"This session is not remembered after reloading.");
 $("forgetSession").hidden=!tabDeadline;
}
$("forgetSession").onclick=()=>{forgetTabSession();renderSettings();say(tr("This tab will no longer remember your session."),"success");};
$("settingsTab").onclick=()=>{if(!busy&&profile)showPage("settings");};
$("studentHistoryTab").onclick=async()=>{if(busy||profile?.role!=="student")return;showPage("history");busy=true;try{await loadHistory(profile.id,"Your wallet");}catch(e){handle(e);}finally{busy=false;}};
$("studentCardTab").onclick=()=>openWizCard($("studentCardTab"));
$("avatarButton").onclick=()=>{if(!busy&&profile)showPage("settings");};
$("settingsHelp").onclick=()=>$("help").click();
$("avatarDialog").addEventListener("close",()=>{if(profile&&!$("settingsPage").hidden)renderSettings();});
$("onboardingDialog").addEventListener("close",()=>{if(profile&&!$("settingsPage").hidden)renderSettings();});
function appendStudentOverview(host){
 const section=el("section",undefined,"panel student-launchpad"),heading=el("div",undefined,"student-launchpad-heading"),grid=el("div",undefined,"student-shortcut-grid");
 heading.append(el("span","YOUR WIZWALLET","eyebrow"),el("h2","Explore WizWallet"),el("p","Your everyday tools, all in one place.","muted"));
 function shortcut(title,description,tab,icon,pt){
  const button=el("button",undefined,"student-shortcut"),mark=el("span",icon,"student-shortcut-icon"),copy=el("span",undefined,"student-shortcut-copy");
  mark.setAttribute("aria-hidden","true");copy.append(el("strong",title),el("small",description),ptGuide(pt,"small","pt-guide"));
  button.type="button";button.onclick=()=>{if(!busy)$(tab).click();};button.append(mark,copy,el("span","→","student-shortcut-arrow"));grid.append(button);
 }
 shortcut("Your activity","Rewards & purchases","studentHistoryTab","↗","Veja seu extrato.");
 appendBookOverview(grid);
 shortcut("WizStore","Find your next reward","storeTab","◇","Explore os produtos.");
 shortcut("WizPlay","Practice English","playTab","Aa","Pratique inglês.");
 shortcut("WizTalk","Today's conversation","talkTab","…","Responda à pergunta do dia.");
 section.append(heading,grid);appendOfficialResources(section);host.append(section);
 if(typeof wizHomeMotion==="function")wizHomeMotion(grid);
 appendWalletTour(host);
 if(typeof showPendingStudentTutorial==="function")showPendingStudentTutorial("wallet",host);
}
// External school resources: direct links, no credentials or wallet information shared.
function appendOfficialResources(host){
 const section=el("div",undefined,"student-school-links"),label=el("span","SCHOOL PLATFORMS","student-school-links-label"),grid=el("div",undefined,"student-school-links-list");
 const entries=[["Learning Hub","Online classes","https://wizardlearninghub.com/","class","Sistema de aulas online"],["Wiz.Me","Official school app","https://app.newwizme.com.br/","app","Aplicativo oficial da escola"]];
 for(const [name,desc,url,kind,pt] of entries){
  const link=el("a",undefined,"student-school-link");link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.referrerPolicy="no-referrer";link.setAttribute("aria-label",name+" — "+desc+" (opens in a new tab)");
  const icon=el("span",undefined,"student-school-link-icon");icon.setAttribute("aria-hidden","true");const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.7");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");const path=document.createElementNS(svg.namespaceURI,"path");path.setAttribute("d",kind==="class"?"M3 4h18v13H3z M8 21h8 M12 17v4 M10 8l5 3-5 3z":"M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M10 18h4");svg.append(path);icon.append(svg);
  const text=el("span",undefined,"student-school-link-copy");text.append(el("strong",name),el("small",desc),ptGuide(pt,"small","pt-guide"));const arrow=el("span","↗","student-school-link-arrow");arrow.setAttribute("aria-hidden","true");link.append(icon,text,arrow);grid.append(link);
 }
 section.append(label,grid);host.append(section);
}
const prefDefaults={font:"system",size:"normal",spacing:"normal",contrast:false,motion:false,palette:"default"};
let reading={...prefDefaults};
const readingFonts=["system","verdana","arial"],readingSizes=["normal","large","larger"],readingPalettes=["default","achromatopsia","deuteranopia","protanopia","tritanopia"];
try{const saved=JSON.parse(localStorage.getItem(PREF_KEY)||"null");if(saved){for(const [key,values] of [["font",readingFonts],["size",readingSizes],["spacing",["normal","roomy"]],["palette",readingPalettes]])if(values.includes(saved[key]))reading[key]=saved[key];reading.contrast=saved.contrast===true;reading.motion=saved.motion===true;}}catch{}
function appearanceRadio(name,value){for(const input of document.querySelectorAll('input[name="'+name+'"]'))input.checked=input.value===value;}
function syncAppearance(){
 appearanceRadio("themeChoice",themePref);appearanceRadio("paletteChoice",reading.palette);appearanceRadio("fontChoice",reading.font);
 $("spacingToggle").checked=reading.spacing==="roomy";$("contrastChoice").checked=reading.contrast;$("motionChoice").checked=reading.motion;
 const index=readingSizes.indexOf(reading.size);$("fontSmaller").disabled=index<=0;$("fontLarger").disabled=index>=readingSizes.length-1;$("appearanceSizeLabel").textContent=tr(["Standard","Large","Extra large"][index]);
}
function applyReading(){
 const root=document.documentElement;root.dataset.font=reading.font;root.dataset.textSize=reading.size;root.dataset.spacing=reading.spacing;root.dataset.contrast=reading.contrast?"high":"normal";root.dataset.motion=reading.motion?"reduce":"normal";root.dataset.palette=reading.palette;
 syncAppearance();try{localStorage.setItem(PREF_KEY,JSON.stringify(reading));}catch{}
}
function setThemeChoice(value){if(!["light","dark","system"].includes(value))return;themePref=value;try{localStorage.setItem("wizwallet-theme",value);}catch{}applyTheme();syncAppearance();}
for(const input of document.querySelectorAll('input[name="themeChoice"]'))input.onchange=()=>{if(input.checked)setThemeChoice(input.value);};
for(const input of document.querySelectorAll('input[name="paletteChoice"]'))input.onchange=()=>{if(input.checked&&readingPalettes.includes(input.value)){reading.palette=input.value;applyReading();}};
for(const input of document.querySelectorAll('input[name="fontChoice"]'))input.onchange=()=>{if(input.checked&&readingFonts.includes(input.value)){reading.font=input.value;applyReading();}};
$("fontSmaller").onclick=()=>{reading.size=readingSizes[Math.max(0,readingSizes.indexOf(reading.size)-1)];applyReading();};
$("fontLarger").onclick=()=>{reading.size=readingSizes[Math.min(readingSizes.length-1,readingSizes.indexOf(reading.size)+1)];applyReading();};
$("spacingToggle").onchange=()=>{reading.spacing=$("spacingToggle").checked?"roomy":"normal";applyReading();};
for(const [id,k] of [["contrastChoice","contrast"],["motionChoice","motion"]])$(id).onchange=()=>{reading[k]=$(id).checked;applyReading();};
$("theme").addEventListener("click",syncAppearance);
$("resetAppearance").onclick=()=>{reading={...prefDefaults};setThemeChoice("light");applyReading();};
applyReading();
const navPaths={talkTab:"M3 4h18v13H9l-6 4z M7 8h10 M7 12h7",guideTab:"M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3z M12 7v14 M6 9h3 M6 13h3 M15 9h3 M15 13h3",academyTab:"M2 9l10-5 10 5-10 5z M6 11v6c4 3 8 3 12 0v-6 M22 9v7",storeTab:"M4 8h16l1 13H3z M8 8V6a4 4 0 0 1 8 0v2",supportTab:"M4 5h16v12H9l-5 4z M9 9h6 M9 13h4",playTab:"M7 8h10a4 4 0 0 1 4 4l1 5a2 2 0 0 1-3 2l-4-3H9l-4 3a2 2 0 0 1-3-2l1-5a4 4 0 0 1 4-4 M7 11v5 M4.5 13.5h5 M16 12h.1 M19 14h.1",walletTab:"M3 7h18v13H3z M3 7V4h14v3 M17 13h4",studentHistoryTab:"M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5",studentCardTab:"M3 5h18v14H3z M7 9h4v4H7z M14 10h4 M14 14h4",batchTab:"M4 6h16 M4 12h16 M4 18h10 M18 15v6 M15 18h6",usersTab:"M15 7a3 3 0 1 0-6 0 3 3 0 1 0 6 0 M5 20v-2a7 7 0 0 1 14 0v2",codesTab:"M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z M12 7v10",reportsTab:"M4 20V4 M4 20h16 M8 16v-5 M12 16V7 M16 16v-8 M20 16v-3",settingsTab:"M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2"};
for(const [id,path] of Object.entries(navPaths)){const host=$(id).querySelector(".nav-icon"),ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),p=document.createElementNS(ns,"path");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");p.setAttribute("d",path);p.setAttribute("fill","none");p.setAttribute("stroke","currentColor");p.setAttribute("stroke-width","1.8");p.setAttribute("stroke-linecap","round");p.setAttribute("stroke-linejoin","round");svg.append(p);host.replaceChildren(svg);}
window.addEventListener("DOMContentLoaded",restoreTab,{once:true});
