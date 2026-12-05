"use strict";
let installPrompt=null,pwaRegistration=null,updateRequested=false;
const standaloneMedia=matchMedia("(display-mode: standalone)");
function appInstalled(){return standaloneMedia.matches||navigator.standalone===true;}
function updateInstallButton(){
 const installed=appInstalled();
 for(const id of ["installApp","loginInstallPromo","settingsInstallPromo"])$(id).hidden=installed;
 $("installedAppInfo").hidden=!installed;
 $("nativeInstall").hidden=installed||!installPrompt;
}
function syncConnection(){$("networkNotice").hidden=navigator.onLine!==false;}
window.addEventListener("online",syncConnection);window.addEventListener("offline",syncConnection);syncConnection();
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;updateInstallButton();});
window.addEventListener("appinstalled",()=>{installPrompt=null;updateInstallButton();if($("installDialog").open)$("installDialog").close();say(tr("WizWallet was installed."),"success");});
standaloneMedia.addEventListener?.("change",updateInstallButton);updateInstallButton();
function detectInstallPlatform(){
 if(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1))return "ios";
 return /Android/i.test(navigator.userAgent)?"android":"desktop";
}
const installSteps={
 ios:[["Open WizWallet in Safari.","Abra o WizWallet no Safari."],["Tap the Share icon (square with an upward arrow).","Toque em Compartilhar (quadrado com seta para cima)."],["Choose Add to Home Screen. If offered, enable Open as Web App, then tap Add.","Escolha Adicionar à Tela de Início. Se aparecer, ative Abrir como App da Web e toque em Adicionar."]],
 android:[["Open WizWallet in Chrome.","Abra o WizWallet no Chrome."],["Tap the three-dot menu (⋮).","Toque no menu de três pontos (⋮)."],["Choose Install app or Add to Home screen, then confirm.","Escolha Instalar app ou Adicionar à tela inicial e confirme."]],
 desktop:[["Open WizWallet in Chrome or Edge.","Abra o WizWallet no Chrome ou Edge."],["Look for the install icon in the address bar, or open the browser menu.","Procure o ícone de instalação na barra de endereço ou abra o menu do navegador."],["Choose Install WizWallet or Apps > Install this site as an app, if available.","Escolha Instalar WizWallet ou Aplicativos > Instalar este site como aplicativo, se disponível."]]
};
function renderInstallSteps(platform){
 const host=$("installInstructions");host.replaceChildren();
 for(const btn of $("installPlatforms").querySelectorAll("button"))btn.setAttribute("aria-pressed",String(btn.dataset.installPlatform===platform));
 for(const [i,pair] of installSteps[platform].entries()){const row=el("div",undefined,"install-step"),copy=el("div",undefined,"install-step-copy");copy.append(el("span",staffPortuguese?pair[1]:pair[0]));if(!staffPortuguese){const pt=el("small",pair[1]);pt.lang="pt-BR";copy.append(pt);}row.append(el("strong",String(i+1)),copy);host.append(row);}
}
function installHelp(){
 renderInstallSteps(detectInstallPlatform());updateInstallButton();
 if(!$("installDialog").open)$("installDialog").showModal();
}
async function requestNativeInstall(){
 if(!installPrompt){installHelp();return;}
 const p=installPrompt;installPrompt=null;updateInstallButton();
 try{await p.prompt();const choice=await p.userChoice;if(choice?.outcome==="accepted")say(tr("Installation requested."),"info");else installHelp();}
 catch{installHelp();}finally{updateInstallButton();}
}
$("installApp").onclick=installHelp;
 for(const btn of document.querySelectorAll("[data-install-open]"))btn.onclick=installHelp;
 for(const btn of $("installPlatforms").querySelectorAll("button"))btn.onclick=()=>renderInstallSteps(btn.dataset.installPlatform);
 $("nativeInstall").onclick=requestNativeInstall;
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
