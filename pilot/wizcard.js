"use strict";
let wizCardValue="",scanStream=null,scanGeneration=0;
const cardStaff=()=>["admin","cashier"].includes(profile?.role);
function normalizeCard(raw){
 const s=String(raw).trim().toUpperCase().replace(/^WIZCARD:/,"").replace(/[\s-]/g,"");
 return /^[A-F0-9]{20}$/.test(s)?s:null;
}
function prettyCard(code){return code.match(/.{1,4}/g).join("-");}
function resetWizCard(){
 stopWizScan();wizCardValue="";$("openWizCard").hidden=true;$("wizCardQr").replaceChildren();$("wizCardCode").textContent="";$("wizCardName").textContent="";$("wizCardAvatar").textContent="";$("wizCardFeedback").textContent="";$("wizCardCopy").disabled=true;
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
async function openWizCard(){
 if(busy||profile?.role!=="student")return;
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
$("openWizCard").onclick=openWizCard;$("wizCardClose").onclick=()=>$("wizCardDialog").close();
$("wizCardDialog").addEventListener("close",()=>{wizCardValue="";$("wizCardQr").replaceChildren();$("wizCardCode").textContent="";$("wizCardCopy").disabled=true;});
$("wizCardCopy").onclick=async()=>{if(!wizCardValue||!$("wizCardDialog").open)return;try{await navigator.clipboard.writeText(prettyCard(wizCardValue));$("wizCardFeedback").textContent="Card ID copied.";}catch{$("wizCardFeedback").textContent="Select and copy the ID manually.";}};
function appendCardLookup(section){
 const box=el("section",undefined,"wizcard-lookup spaced"),title=el("div",undefined,"row");title.append(el("h3","Find by WizCard"),el("small","SCHOOL STORE","eyebrow"));box.append(title);
 const form=el("form",undefined,"wizcard-lookup-form spaced"),input=el("input");Object.assign(input,{type:"text",placeholder:"Scan or enter card ID",autocomplete:"off",spellcheck:false,maxLength:80});input.setAttribute("aria-label","WizCard ID");const find=el("button","Find student","primary");find.type="submit";const scan=el("button","Scan QR","quiet");scan.type="button";form.append(input,find,scan);box.append(form,el("p","Scan with a compatible camera or QR reader, or enter the printed ID. Confirm the student's identity before recording a purchase.","muted"));section.append(box);
 form.onsubmit=e=>{e.preventDefault();lookupWizCard(input.value);};
 scan.onclick=()=>startWizScan(input);
}
async function lookupWizCard(raw){
 if(busy||!cardStaff())return;
 if(pending||batchPending){say("Resolve the pending transaction first.","warning");return;}
 const code=normalizeCard(raw);if(!code){say("Enter a valid WizCard ID.","error");return;}
 busy=true;const who=profile;
 try{
 const id=await api("/rest/v1/rpc/wiz_find_card","POST",{p_code:code});
 if(profile!==who)return;
 if(typeof id!=="string"||!/^[a-f0-9-]{36}$/i.test(id)){say("No active student found for this card.","warning");return;}
 selectedId=id;searchTerm="";showPage("wallet");await load();
 if(selectedId===id){say("Student located. Confirm their identity before recording a purchase.","success");$("staff").scrollIntoView({behavior:"smooth",block:"start"});}
 else say("The student's wallet is no longer available.","warning");
 }catch(e){handle(e);}finally{busy=false;}
}
function stopWizScan(){
 scanGeneration++;if(scanStream){for(const track of scanStream.getTracks())track.stop();scanStream=null;}
 $("wizScanVideo").srcObject=null;
}
$("wizScanClose").onclick=$("wizScanCancel").onclick=()=>$("wizScanDialog").close();
$("wizScanDialog").addEventListener("close",stopWizScan);
async function startWizScan(input){
 if(busy||!cardStaff())return;
 if(!("BarcodeDetector" in window)||!navigator.mediaDevices?.getUserMedia){say("Camera QR scanning is not supported here. Use the card ID or a QR reader.","warning");input.focus();return;}
 const gen=++scanGeneration,who=profile;$("wizScanFeedback").textContent="Requesting camera access…";$("wizScanDialog").showModal();
 try{
 const formats=await BarcodeDetector.getSupportedFormats();if(!formats.includes("qr_code"))throw Error("Unsupported QR");
 if(gen!==scanGeneration||!$("wizScanDialog").open)return;
 const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
 if(gen!==scanGeneration||profile!==who||!$("wizScanDialog").open){stream.getTracks().forEach(t=>t.stop());return;}
 scanStream=stream;const video=$("wizScanVideo");video.srcObject=stream;await video.play();
 const detector=new BarcodeDetector({formats:["qr_code"]});$("wizScanFeedback").textContent="Hold the QR code inside the camera view.";
 async function tick(){
 if(gen!==scanGeneration||profile!==who||!$("wizScanDialog").open)return;
 try{
 const results=await detector.detect(video);
 if(gen!==scanGeneration||profile!==who||!$("wizScanDialog").open)return;
 const code=results.map(r=>normalizeCard(r.rawValue)).find(Boolean);
 if(code){input.value=prettyCard(code);stopWizScan();$("wizScanDialog").close();await lookupWizCard(code);return;}
 if(results.length)$("wizScanFeedback").textContent="That QR is not a WizCard.";
 }catch{if(gen===scanGeneration)$("wizScanFeedback").textContent="Unable to read QR. Try the manual ID.";}
 if(gen===scanGeneration)setTimeout(tick,200);
 }tick();
 }catch{if(gen===scanGeneration){stopWizScan();$("wizScanFeedback").textContent="Camera unavailable. Use manual code instead.";}}
}
