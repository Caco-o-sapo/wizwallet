"use strict";
let installPrompt=null,pwaRegistration=null,updateRequested=false;
const standaloneMedia=matchMedia("(display-mode: standalone)");
function appInstalled(){return standaloneMedia.matches||navigator.standalone===true;}
function updateInstallButton(){$("installApp").hidden=appInstalled();}
function syncConnection(){$("networkNotice").hidden=navigator.onLine!==false;}
window.addEventListener("online",syncConnection);window.addEventListener("offline",syncConnection);syncConnection();
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;updateInstallButton();});
window.addEventListener("appinstalled",()=>{installPrompt=null;updateInstallButton();if($("installDialog").open)$("installDialog").close();say(tr("WizWallet was installed."),"success");});
standaloneMedia.addEventListener?.("change",updateInstallButton);updateInstallButton();
function installHelp(){
 const host=$("installInstructions");host.replaceChildren();
 const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 const instructions=apple?["Open this site in Safari.","Tap Share.","Choose Add to Home Screen, then Add."]:["Open your browser menu.","Look for Install WizWallet or Add to Home screen.","Confirm the installation if offered."];
 for(let i=0;i<instructions.length;i++){const line=el("div",undefined,"install-step");line.append(el("strong",String(i+1)),el("span",tr(instructions[i])));host.append(line);}
 if(!$("installDialog").open)$("installDialog").showModal();
}
$("installApp").onclick=async()=>{
 if(!installPrompt){installHelp();return;}
 const p=installPrompt;installPrompt=null;
 try{await p.prompt();const choice=await p.userChoice;if(choice?.outcome==="accepted")say(tr("Installation requested."),"info");}
 catch{installHelp();}finally{updateInstallButton();}
};
$("installClose").onclick=$("installDone").onclick=()=>$("installDialog").close();
let deferredUpdate=null;
function showAppUpdate(){
 const waiting=pwaRegistration?.waiting;
 const available=!!waiting&&!!navigator.serviceWorker.controller;
 const minimized=available&&deferredUpdate===waiting;
 $("appUpdateNotice").hidden=!available||minimized;
 $("reopenAppUpdate").hidden=!minimized;
 if(!available)deferredUpdate=null;
}
$("deferAppUpdate").onclick=()=>{
 if(updateRequested||!pwaRegistration?.waiting)return;
 deferredUpdate=pwaRegistration.waiting;showAppUpdate();$("reopenAppUpdate").focus({preventScroll:true});
};
$("reopenAppUpdate").onclick=()=>{
 deferredUpdate=null;showAppUpdate();if(!$("appUpdateNotice").hidden)$("applyAppUpdate").focus({preventScroll:true});
};
$("applyAppUpdate").onclick=()=>{
 if(busy||pending||batchPending||document.querySelector("dialog[open]")){say(tr("Finish the current action before updating."),"warning");return;}
 if(updateRequested)return;
 if(!pwaRegistration?.waiting){showAppUpdate();return;}
 updateRequested=true;$("applyAppUpdate").disabled=true;$("deferAppUpdate").disabled=true;
 try{pwaRegistration.waiting.postMessage({type:"SKIP_WAITING"});}
 catch{updateRequested=false;$("applyAppUpdate").disabled=false;$("deferAppUpdate").disabled=false;say(tr("Unable to start the update. Try again."),"warning");showAppUpdate();}
};
if("serviceWorker" in navigator&&window.isSecureContext){
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(updateRequested)location.reload();else showAppUpdate();});
 window.addEventListener("load",async()=>{
 try{
 pwaRegistration=await navigator.serviceWorker.register("./sw.js",{scope:"./"});
 showAppUpdate();
 pwaRegistration.addEventListener("updatefound",()=>{const worker=pwaRegistration.installing;if(worker)worker.addEventListener("statechange",()=>{if(worker.state==="installed")showAppUpdate();});});
 }catch{console.warn("WizWallet app installation service unavailable.");}
 },{once:true});
}
