"use strict";
const mobileMedia=matchMedia("(max-width: 760px)");
const mobileTabs={
 wallet:["walletTab","Wallet"],history:["studentHistoryTab","History"],card:["studentCardTab","WizCard"],batch:["batchTab","Rewards"],users:["usersTab","Users"],codes:["codesTab","Access codes"],reports:["reportsTab","Reports & history"],play:["playTab","Play"],support:["supportTab","Support"],store:["storeTab","Store"],settings:["settingsTab","Settings"]
};
const moreTabs=["codes","reports","support","settings"];
let mobilePage="wallet",mobileFocusPage=null;
function mobileReveal(target){if(mobileMedia.matches&&target&&!target.hidden)target.scrollIntoView({block:"start",behavior:"auto"});}
function resetMobile(){
 mobilePage="wallet";mobileFocusPage=null;
 $("mobileNav").hidden=true;$("mobileNav").replaceChildren();$("mobileMenuItems").replaceChildren();
 if($("mobileMenu").open)$("mobileMenu").close();
}
function iconCopy(id){const icon=$(id)?.querySelector(".nav-icon")?.cloneNode(true);if(icon){icon.setAttribute("aria-hidden","true");return icon;}return el("span","•","nav-icon");}
function mobileNavigate(name,source){
 if(busy||!profile)return;
 const entry=mobileTabs[name],desktop=entry&&$(entry[0]);
 if(!desktop||desktop.hidden)return;
 if($("mobileMenu").open)$("mobileMenu").close();
 if(name==="card"){openWizCard(source);return;}
 mobileFocusPage=name;
 desktop.click();
 if(mobilePage!==name)mobileFocusPage=null;
 else {window.scrollTo({top:0,behavior:"auto"});const active=$("mobileNav").querySelector('[aria-current="page"]');if(active)active.focus({preventScroll:true});mobileFocusPage=null;}
}
function mobileNavButton(name,menu=false){
 const [id,label]=mobileTabs[name],button=el("button",undefined,menu?"mobile-menu-option":"mobile-nav-option");button.type="button";
 button.append(iconCopy(id),el("span",tr(label),"mobile-nav-text"));
 if(mobilePage===name)button.setAttribute("aria-current","page");
 if(name==="card"){button.setAttribute("aria-haspopup","dialog");button.setAttribute("aria-controls","wizCardDialog");}
 button.onclick=()=>mobileNavigate(name,button);
 return button;
}
function renderMobileNav(page){
 mobilePage=page;
 const nav=$("mobileNav"),role=profile?.role;
 const sets={student:["wallet","store","card","play","settings"],teacher:["wallet","batch","settings"],cashier:["wallet","store","settings"],admin:["wallet","store","batch","users","more"]};
 const list=sets[role];nav.replaceChildren();nav.hidden=!list;
 if(!list){$("mobileMenuItems").replaceChildren();return;}
 for(const name of list){
 if(name!=="more"){nav.append(mobileNavButton(name));continue;}
 const button=el("button",undefined,"mobile-nav-option");button.type="button";button.setAttribute("aria-haspopup","dialog");button.setAttribute("aria-controls","mobileMenu");
 const icon=el("span","•••","nav-icon mobile-more-icon");icon.setAttribute("aria-hidden","true");button.append(icon,el("span",tr("More"),"mobile-nav-text"));
 if(moreTabs.includes(page))button.setAttribute("aria-current","page");
 button.onclick=()=>{if(busy||profile?.role!=="admin"||$("mobileMenu").open)return;$("mobileMenuItems").replaceChildren(...moreTabs.filter(name=>!$(mobileTabs[name][0]).hidden).map(name=>mobileNavButton(name,true)));$("mobileMenu").showModal();};
 nav.append(button);
 }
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
