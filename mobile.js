"use strict";
const mobileMedia=matchMedia("(max-width: 760px)");
const mobileTabs={
 wallet:["walletTab","Wallet"],history:["studentHistoryTab","History"],card:["studentCardTab","WizCard"],batch:["batchTab","Rewards"],users:["usersTab","Users"],codes:["codesTab","Access codes"],reports:["reportsTab","Reports & history"],play:["playTab","Play"],support:["supportTab","Support"],store:["storeTab","Store"],talk:["talkTab","WizTalk"],guide:["guideTab","Quick guide"],academy:["academyTab","Training"],settings:["settingsTab","Settings"]
};
const navigationSets={
 student:{primary:["wallet","play","talk"],groups:[["Learning",["wallet","history","card","store","play","talk"]],["Preferences",["settings"]]]},
 teacher:{primary:["wallet","batch","store"],groups:[["Atendimento",["wallet","batch","store"]],["Equipe",["talk","guide","academy"]],["Preferências",["settings"]]]},
 cashier:{primary:["wallet","store","academy"],groups:[["Atendimento",["wallet","store"]],["Equipe",["guide","academy"]],["Preferências",["settings"]]]},
 admin:{primary:["wallet","store","users"],groups:[["Atendimento",["wallet","store","batch"]],["Gestão",["users","codes","reports"]],["Equipe",["talk","guide","academy","support"]],["Preferências",["settings"]]]}
};
let navCollapsed=false;
try{navCollapsed=localStorage.getItem("wizwallet-nav-collapsed")==="1";}catch{}
function navText(name){const labels={wallet:["Wallet","Carteiras"],history:["History","Histórico"],card:["WizCard","WizCard"],batch:["Rewards","Recompensas"],users:["Users","Usuários"],codes:["Invites","Convites"],reports:["Reports","Relatórios"],play:["WizPlay","WizPlay"],support:["Support","Suporte"],store:["WizStore","WizStore"],talk:["WizTalk","WizTalk"],guide:["Quick guide","Guia rápido"],academy:["Training","Treinamento"],settings:["Settings","Configurações"]};return labels[name][staffPortuguese?1:0];}
function renderDesktopNav(page,config){
 const nav=$("adminNav"),label=$("staffNavLabel");
 nav.querySelectorAll(".nav-group-heading,.nav-collapse,.desktop-brand,.desktop-account").forEach(node=>node.remove());
 document.querySelector(".desktop-breadcrumb")?.remove();
 if(!config)return;
 $("dashboard").dataset.page=page;
 const brand=el("div",undefined,"desktop-brand");const mark=el("span","W$","desktop-brand-mark"),word=el("span",undefined,"desktop-brand-word");word.append(el("strong","WIZWALLET"),el("small","YOUR PROGRESS PAYS OFF."));brand.append(mark,word);nav.prepend(brand);
 const crumb=el("div",undefined,"desktop-breadcrumb");crumb.append(el("span",staffPortuguese?"Área de trabalho":"Workspace"),el("span"," / "),el("strong",navText(page)));document.querySelector(".pilot > header").prepend(crumb);
 const collapse=el("button",undefined,"nav-collapse");collapse.type="button";
 const ns="http://www.w3.org/2000/svg",arrow=document.createElementNS(ns,"svg"),line=document.createElementNS(ns,"path");arrow.setAttribute("viewBox","0 0 24 24");arrow.setAttribute("aria-hidden","true");line.setAttribute("d",navCollapsed?"M9 6l6 6-6 6":"M15 6l-6 6 6 6");line.setAttribute("fill","none");line.setAttribute("stroke","currentColor");line.setAttribute("stroke-width","2");line.setAttribute("stroke-linecap","round");line.setAttribute("stroke-linejoin","round");arrow.append(line);collapse.append(arrow);
 collapse.setAttribute("aria-label",staffPortuguese?(navCollapsed?"Expandir menu":"Recolher menu"):(navCollapsed?"Expand navigation":"Collapse navigation"));
 collapse.setAttribute("aria-expanded",String(!navCollapsed));
 collapse.onclick=()=>{navCollapsed=!navCollapsed;try{localStorage.setItem("wizwallet-nav-collapsed",navCollapsed?"1":"0");}catch{}renderDesktopNav(page,config);nav.querySelector(".nav-collapse")?.focus();};
 label.after(collapse);
 for(const [group,names] of config.groups){
  const visible=names.filter(name=>!$(mobileTabs[name][0]).hidden);
  if(!visible.length)continue;
  nav.append(el("span",group,"nav-group-heading"));
  for(const name of visible){const b=$(mobileTabs[name][0]);b.title=navText(name);b.setAttribute("aria-label",navText(name));for(const node of [...b.childNodes])if(node.nodeType===3)node.remove();let caption=b.querySelector("span:not(.nav-icon)");if(!caption){caption=el("span",undefined,"desktop-nav-caption");b.append(caption);}caption.textContent=navText(name);nav.append(b);if(name!=="card"){if(page===name)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");}}
 }
 const account=el("div",undefined,"desktop-account"),accountButton=el("button",undefined,"desktop-account-button");accountButton.type="button";accountButton.title=staffPortuguese?"Minha conta":"My account";accountButton.setAttribute("aria-label",accountButton.title);
 const avatar=el("span",(profile?.display_name||"W").slice(0,1).toUpperCase(),"desktop-account-avatar"),details=el("span",undefined,"desktop-account-details");details.append(el("strong",profile?.display_name||""),el("small",$("roleLabel").textContent));accountButton.append(avatar,details);accountButton.onclick=()=>{if(!busy&&profile)$("settingsTab").click();};account.append(accountButton);
 const exit=el("button",undefined,"desktop-signout");exit.type="button";exit.title=staffPortuguese?"Sair":"Sign out";exit.setAttribute("aria-label",exit.title);
 const exitIcon=document.createElementNS(ns,"svg"),exitPath=document.createElementNS(ns,"path");exitIcon.setAttribute("viewBox","0 0 24 24");exitIcon.setAttribute("aria-hidden","true");exitPath.setAttribute("d","M10 17l5-5-5-5 M15 12H3 M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5");exitPath.setAttribute("fill","none");exitPath.setAttribute("stroke","currentColor");exitPath.setAttribute("stroke-width","1.8");exitPath.setAttribute("stroke-linecap","round");exitPath.setAttribute("stroke-linejoin","round");exitIcon.append(exitPath);exit.append(exitIcon,el("span",exit.title));exit.onclick=()=>{if(!busy&&profile)$("logout").click();};account.append(exit);nav.append(account);
 $("dashboard").classList.toggle("nav-collapsed",navCollapsed);if(typeof paintTalkUnread==="function")paintTalkUnread();
}

let mobilePage="wallet",mobileFocusPage=null;
function mobileReveal(target){if(mobileMedia.matches&&target&&!target.hidden)target.scrollIntoView({block:"start",behavior:"auto"});}
function resetMobile(){
 mobilePage="wallet";mobileFocusPage=null;
 document.querySelector(".desktop-account")?.remove();document.querySelector(".desktop-breadcrumb")?.remove();
 $("mobileNav").hidden=true;$("mobileNav").replaceChildren();$("mobileMenuItems").replaceChildren();
 if($("mobileMenu").open)$("mobileMenu").close();
}
function iconCopy(id){const icon=$(id)?.querySelector(".nav-icon")?.cloneNode(true);if(icon){icon.setAttribute("aria-hidden","true");return icon;}return el("span","•","nav-icon");}
function mobileNavigate(name,source){
 if(busy||!profile)return;
 const entry=mobileTabs[name],desktop=entry&&$(entry[0]);
 if(!desktop||desktop.hidden)return;
 if($("mobileMenu").open)$("mobileMenu").close();
 if(name==="card"){openWizCard(source?.isConnected?source:$("mobileNav").querySelector("[aria-controls=mobileMenu]"));return;}
 mobileFocusPage=name;
 desktop.click();
 if(mobilePage!==name)mobileFocusPage=null;
 else {window.scrollTo({top:0,behavior:"auto"});const active=$("mobileNav").querySelector('[aria-current="page"]');if(active)active.focus({preventScroll:true});mobileFocusPage=null;}
}
function mobileNavButton(name,menu=false){
 const [id,label]=mobileTabs[name],button=el("button",undefined,menu?"mobile-menu-option":"mobile-nav-option");button.type="button";
 button.dataset.navKey=name;button.append(iconCopy(id),el("span",navText(name),"mobile-nav-text"));
 if(mobilePage===name)button.setAttribute("aria-current","page");
 if(name==="card"){button.setAttribute("aria-haspopup","dialog");button.setAttribute("aria-controls","wizCardDialog");}
 button.onclick=()=>mobileNavigate(name,button);
 return button;
}
function renderMobileNav(page){
 mobilePage=page;
 const nav=$("mobileNav"),role=profile?.role;
 const config=navigationSets[role],list=config?[...config.primary,"more"]:null;
 const moreTabs=config?config.groups.flatMap(group=>group[1]).filter(name=>!config.primary.includes(name)&&!$(mobileTabs[name][0]).hidden):[];
 renderDesktopNav(page,config);
 nav.replaceChildren();nav.hidden=!list;
 if(!list){$("mobileMenuItems").replaceChildren();return;}
 for(const name of list){
 if(name!=="more"){nav.append(mobileNavButton(name));continue;}
 const button=el("button",undefined,"mobile-nav-option");button.type="button";button.setAttribute("aria-haspopup","dialog");button.setAttribute("aria-controls","mobileMenu");button.dataset.navKey="more";
 const icon=el("span",undefined,"nav-icon mobile-more-icon");icon.setAttribute("aria-hidden","true");
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");svg.setAttribute("viewBox","0 0 24 24");path.setAttribute("d","M4 6h16 M4 12h16 M4 18h16");path.setAttribute("stroke","currentColor");path.setAttribute("stroke-width","2");path.setAttribute("stroke-linecap","round");svg.append(path);icon.append(svg);button.append(icon,el("span",staffPortuguese?"Mais":"More","mobile-nav-text"));
 if(moreTabs.includes(page))button.setAttribute("aria-current","page");
 button.onclick=()=>{if(busy||profile?.role!==role||$("mobileMenu").open)return;$("mobileMenuTitle").textContent=staffPortuguese?"Mais opções":"More options";$("mobileMenu").querySelector(".eyebrow").textContent=$("staffNavLabel").textContent;$("mobileMenuItems").replaceChildren(...moreTabs.filter(name=>!$(mobileTabs[name][0]).hidden).map(name=>mobileNavButton(name,true)));$("mobileMenu").showModal();};
 nav.append(button);
 }
 if(typeof paintTalkUnread==="function")paintTalkUnread();
}
$("mobileMenuClose").onclick=()=>$("mobileMenu").close();
$("mobileMenu").addEventListener("close",()=>$("mobileMenuItems").replaceChildren());
mobileMedia.addEventListener?.("change",()=>{if(!mobileMedia.matches&&$("mobileMenu").open)$("mobileMenu").close();});
if("ResizeObserver" in window){
 const observer=new ResizeObserver(()=>{const height=$("mobileNav").getBoundingClientRect().height;if(height>0)document.documentElement.style.setProperty("--mobile-nav-height",Math.ceil(height)+"px");});
 observer.observe($("mobileNav"));
}
function syncMobileKeyboard(){
 const viewport=window.visualViewport,focused=document.activeElement;
 const editable=focused?.matches?.("input:not([type=checkbox]):not([type=radio]), textarea, [contenteditable=true]");
 const keyboard=mobileMedia.matches&&editable&&viewport&&window.innerHeight-viewport.height>120;
 document.documentElement.classList.toggle("mobile-keyboard",!!keyboard);
}
window.visualViewport?.addEventListener("resize",syncMobileKeyboard);
document.addEventListener("focusin",syncMobileKeyboard);document.addEventListener("focusout",()=>setTimeout(syncMobileKeyboard,100));
