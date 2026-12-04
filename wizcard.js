"use strict";
let wizCardValue="",scanStream=null,scanGeneration=0,wizCardTrigger=null;
const cardStaff=()=>["admin","cashier"].includes(profile?.role);
function normalizeCard(raw){
 const s=String(raw).trim().toUpperCase().replace(/^WIZCARD:/,"").replace(/[\s-]/g,"");
 return /^[A-F0-9]{20}$/.test(s)?s:null;
}
function prettyCard(code){return code.match(/.{1,4}/g).join("-");}
function resetWizCard(){
 stopWizScan();wizCardValue="";wizCardTrigger=null;$("wizCardQr").replaceChildren();$("wizCardCode").textContent="";$("wizCardName").textContent="";$("wizCardAvatar").textContent="";$("wizCardFeedback").textContent="";$("wizCardCopy").disabled=true;
 for(const id of ["wizCardDialog","wizScanDialog"])if($(id).open)$(id).close();
}
function renderWizQr(code){
 const qr=qrcode(0,"M");qr.addData("WIZCARD:"+code,"Alphanumeric");qr.make();
 const size=qr.getModuleCount(),quiet=4,canvas=document.createElement("canvas"),scale=6;
 canvas.width=canvas.height=(size+quiet*2)*scale;canvas.setAttribute("role","img");canvas.setAttribute("aria-label","Scan to identify this WizCard");
 const ctx=canvas.getContext("2d");ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#102b4b";
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(qr.isDark(y,x))ctx.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale);
 $("wizCardQr").replaceChildren(canvas);
}
async function openWizCard(trigger=null){
 if(busy||profile?.role!=="student"||$("wizCardDialog").open)return;
 wizCardTrigger=trigger instanceof HTMLElement?trigger:null;
 const who=profile;busy=true;wizCardValue="";$("wizCardQr").replaceChildren();$("wizCardCode").textContent="";$("wizCardCopy").disabled=true;
 const avatar=avatars.find(a=>a[0]===who.avatar);$("wizCardAvatar").textContent=avatar?avatar[1]:who.display_name.slice(0,1).toUpperCase();$("wizCardAvatar").style.background=avatar?avatar[3]:"#dbeafe";$("wizCardName").textContent=who.display_name;$("wizCardFeedback").textContent="Loading your card…";$("wizCardDialog").showModal();
 try{
 const result=await api("/rest/v1/rpc/wiz_get_my_card","POST",{});
 if(profile!==who||!$("wizCardDialog").open)return;
 if(typeof result!=="string"||!/^[A-F0-9]{20}$/.test(result))throw Error("Invalid card");
 wizCardValue=result;$("wizCardCode").textContent=prettyCard(result);$("wizCardCopy").disabled=false;
 try{renderWizQr(result);$("wizCardFeedback").textContent="";}catch{$("wizCardFeedback").textContent="QR unavailable. You can still show or copy the card ID.";}
 }catch(e){if(e.status===401)handle(e);else if($("wizCardDialog").open)$("wizCardFeedback").textContent="Unable to load your card. Close and try again.";}
 finally{busy=false;}
}
$("wizCardClose").onclick=()=>$("wizCardDialog").close();
$("wizCardDialog").addEventListener("close",()=>{wizCardValue="";$("wizCardQr").replaceChildren();$("wizCardCode").textContent="";$("wizCardName").textContent="";$("wizCardAvatar").textContent="";$("wizCardFeedback").textContent="";$("wizCardCopy").disabled=true;const trigger=wizCardTrigger;wizCardTrigger=null;if(profile?.role==="student"&&trigger?.isConnected&&trigger.getClientRects().length)trigger.focus({preventScroll:true});});
$("wizCardCopy").onclick=async()=>{if(!wizCardValue||!$("wizCardDialog").open)return;try{await navigator.clipboard.writeText(prettyCard(wizCardValue));$("wizCardFeedback").textContent="Card ID copied.";}catch{$("wizCardFeedback").textContent="Select and copy the ID manually.";}};
function appendCardLookup(section){
 const box=el("section",undefined,"wizcard-lookup spaced"),title=el("div",undefined,"row");title.append(el("h3",tr("Find by WizCard")),el("small",tr("SCHOOL STORE"),"eyebrow"));box.append(title);
 const form=el("form",undefined,"wizcard-lookup-form spaced"),input=el("input");Object.assign(input,{type:"text",placeholder:tr("Scan or enter card ID"),autocomplete:"off",spellcheck:false,maxLength:80});input.setAttribute("aria-label","WizCard ID");const find=el("button",tr("Find student"),"primary");find.type="submit";const scan=el("button",tr("Scan QR"),"quiet");scan.type="button";form.append(input,find,scan);box.append(form,el("p",tr("Scan with a compatible camera or QR reader, or enter the printed ID. Confirm the student's identity before recording a purchase."),"muted"));box.append(ptGuide("Escaneie o QR ou digite o código do cartão. Confirme a identidade do aluno antes de registrar a compra."));section.append(box);
 form.onsubmit=e=>{e.preventDefault();lookupWizCard(input.value);};
 scan.onclick=()=>startWizScan(input);
}
async function lookupWizCard(raw){
 if(busy||!cardStaff())return;
 if(pending||batchPending){say(tr("Resolve the pending transaction first."),"warning");return;}
 const code=normalizeCard(raw);if(!code){say(tr("Enter a valid WizCard ID."),"error");return;}
 busy=true;const who=profile;
 try{
 const id=await api("/rest/v1/rpc/wiz_find_card","POST",{p_code:code});
 if(profile!==who)return;
 if(typeof id!=="string"||!/^[a-f0-9-]{36}$/i.test(id)){say(tr("No active student found for this card."),"warning");return;}
 selectedId=id;searchTerm="";showPage("wallet");await load();
 if(selectedId===id){say(tr("Student located. Confirm their identity before recording a purchase."),"success");$("staff").scrollIntoView({behavior:"smooth",block:"start"});}
 else say(tr("The student's wallet is no longer available."),"warning");
 }catch(e){handle(e);}finally{busy=false;}
}
function stopWizScan(){
 scanGeneration++;if(scanStream){for(const track of scanStream.getTracks())track.stop();scanStream=null;}
 $("wizScanVideo").srcObject=null;
}
$("wizScanClose").onclick=$("wizScanCancel").onclick=()=>$("wizScanDialog").close();
$("wizScanDialog").addEventListener("close",stopWizScan);

let decoderPromise=null;
function loadWizDecoder(){
 if(typeof window.jsQR==="function")return Promise.resolve(window.jsQR);
 if(decoderPromise)return decoderPromise;
 decoderPromise=new Promise((resolve,reject)=>{
 const script=document.createElement("script");script.src=new URL("vendor/jsQR.js",document.baseURI).href;
 script.onload=()=>{if(typeof window.jsQR==="function")resolve(window.jsQR);else{script.remove();reject(Error("QR decoder unavailable"));}};
 script.onerror=()=>{script.remove();reject(Error("QR decoder unavailable"));};document.head.append(script);
 }).catch(e=>{decoderPromise=null;throw e;});
 return decoderPromise;
}
function cameraMessage(e){
 switch(e?.name){
 case "NotAllowedError":case "PermissionDeniedError":return "Camera permission was denied. Allow camera access in your browser's site settings and try again.";
 case "NotFoundError":case "DevicesNotFoundError":return "No camera was detected. Connect a camera or use the card ID.";
 case "NotReadableError":case "TrackStartError":return "The camera is unavailable or being used by another app. Close the other app and try again.";
 case "OverconstrainedError":return "The selected camera is unavailable. Try another device or use the card ID.";
 case "SecurityError":return "Camera access is blocked by browser security settings. Use the card ID.";
 default:return "Unable to start the camera or QR reader. Try again or use the manual card ID.";
 }
}
async function startWizScan(input){
 if(busy||!cardStaff()||$("wizScanDialog").open)return;
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){say(tr("Camera access requires a supported browser and a secure HTTPS page. Use the card ID instead."),"warning");input.focus();return;}
 const gen=++scanGeneration,who=profile,dialog=$("wizScanDialog"),video=$("wizScanVideo"),feedback=$("wizScanFeedback");
 const live=()=>gen===scanGeneration&&profile===who&&dialog.open;
 feedback.textContent=tr("Allow camera access when your browser asks.");dialog.showModal();
 try{
 const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
 if(!live()){stream.getTracks().forEach(t=>t.stop());return;}
 scanStream=stream;video.srcObject=stream;video.muted=true;video.playsInline=true;await video.play();
 if(!live())return;
 feedback.textContent=tr("Loading QR reader…");
 const decode=await loadWizDecoder();
 if(!live())return;
 const frame=document.createElement("canvas"),ctx=frame.getContext("2d",{willReadFrequently:true});
 if(!ctx)throw Error("Canvas unavailable");
 feedback.textContent=tr("Hold the QR code inside the camera view.");
 for(const track of stream.getVideoTracks())track.addEventListener("ended",()=>{if(live()){stopWizScan();feedback.textContent=tr("Camera disconnected. Close this window and try again."); }},{once:true});
 async function tick(){
 if(!live())return;
 try{
 if(video.readyState>=2&&video.videoWidth&&video.videoHeight){
 const scale=Math.min(1,800/Math.max(video.videoWidth,video.videoHeight));
 const w=Math.max(1,Math.round(video.videoWidth*scale)),h=Math.max(1,Math.round(video.videoHeight*scale));
 if(frame.width!==w||frame.height!==h){frame.width=w;frame.height=h;}
 ctx.drawImage(video,0,0,w,h);
 const image=ctx.getImageData(0,0,w,h),result=decode(image.data,w,h,{inversionAttempts:"attemptBoth"});
 if(!live())return;
 const code=result&&normalizeCard(result.data);
 if(code){input.value=prettyCard(code);stopWizScan();dialog.close();await lookupWizCard(code);return;}
 feedback.textContent=result?"That QR is not a WizCard.":"Hold the QR code inside the camera view.";
 }
 }catch{if(live()){stopWizScan();feedback.textContent=tr("The QR reader stopped. Close and retry, or enter the manual ID."); }return;}
 if(live())setTimeout(tick,220);
 }tick();
 }catch(e){if(live()){stopWizScan();feedback.textContent=cameraMessage(e);}}
}
