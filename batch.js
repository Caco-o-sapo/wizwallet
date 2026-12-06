"use strict";
let batchDirectoryPage=1;
let batchStudents=[],batchSelected=new Set(),batchOverrides=new Map(),batchPending=null;
const canBatch=()=>["admin","teacher"].includes(profile?.role);
function resetBatch(){
 batchStep("students");batchDirectoryPage=1;batchStudents=[];batchSelected.clear();batchOverrides.clear();batchPending=null;
 $("batchForm").reset();$("batchSearch").value="";$("batchDirectory").replaceChildren();$("batchAmounts").replaceChildren();$("batchReceipt").hidden=true; $("batchPage").hidden=true;syncBatch();
}
function visibleBatch(){const q=fold($("batchSearch").value.trim());return batchStudents.filter(s=>fold(s.display_name+" "+s.username).includes(q));}
function batchItems(){return batchStudents.filter(s=>batchSelected.has(s.id)).map(s=>({student_id:s.id,amount:Number($("batchCustom").checked&&batchOverrides.has(s.id)?batchOverrides.get(s.id):$("batchAmount").value)}));}
function batchValid(items){return items.length>=1&&items.length<=50&&items.every(x=>Number.isSafeInteger(x.amount)&&x.amount>=1&&x.amount<=1000000)&&($("batchCategory").value!=="Other"||$("batchNote").value.trim())&&$("batchNote").value.trim().length<=200;}
function syncBatch(){
 const items=batchItems(),valid=batchValid(items),total=items.reduce((n,x)=>n+(Number.isSafeInteger(x.amount)&&x.amount>0?x.amount:0),0),visible=visibleBatch();
 $("batchSelectedCount").textContent=String(items.length);$("batchAvailable").textContent=String(batchStudents.length);$("batchTotal").textContent=money(total);$("batchSummary").textContent=money(total);
 $("batchValidation").textContent=batchPending?tr("An earlier request needs confirmation. Retry it before starting another batch."):!items.length?tr("Select students to continue."):!valid?(staffPortuguese?"Confira os valores e observações obrigatórias.":"Check the amounts and required notes."):items.length+(staffPortuguese?" aluno(s) receberão recompensas.":" student(s) will receive rewards.");
 $("batchContinue").disabled=!items.length&&!batchPending;$("batchStepConfig").disabled=!items.length&&!batchPending;$("batchReview").disabled=!valid||!!batchPending;$("batchRetry").hidden=!batchPending;
 $("batchSelectAll").checked=visible.length>0&&visible.every(s=>batchSelected.has(s.id));$("batchSelectAll").indeterminate=visible.some(s=>batchSelected.has(s.id))&&!$("batchSelectAll").checked;
 $("batchAmounts").hidden=!$("batchCustom").checked;
 for(const b of $("batchQuick").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.textContent===$("batchAmount").value));
}
function renderBatchAmounts(){
 const host=$("batchAmounts");host.replaceChildren();
 if($("batchCustom").checked)for(const s of batchStudents.filter(s=>batchSelected.has(s.id))){
 const row=el("label",undefined,"batch-amount-row"),name=el("span",s.display_name),input=el("input");
 Object.assign(input,{type:"number",min:"1",max:"1000000",step:"1",value:batchOverrides.get(s.id)??$("batchAmount").value,inputMode:"numeric"});
 input.setAttribute("aria-label","Reward amount for "+s.display_name);
 input.oninput=()=>{batchOverrides.set(s.id,input.value);syncBatch();};row.append(name,input);host.append(row);
 }syncBatch();
}
function drawBatch(){
 const host=$("batchDirectory");host.replaceChildren();
 const paged=directoryPage(visibleBatch(),batchDirectoryPage);batchDirectoryPage=paged.page;directoryPager($("batchDirectoryPager"),paged,n=>{batchDirectoryPage=n;drawBatch();});
 for(const s of paged.rows){
 const row=el("label",undefined,"batch-student"),check=el("input");check.type="checkbox";check.checked=batchSelected.has(s.id);
 check.onchange=()=>{if(busy){check.checked=batchSelected.has(s.id);return;}if(check.checked){if(batchSelected.size>=50){check.checked=false;say(tr("Select at most 50 students per batch."),"warning");return;}batchSelected.add(s.id);}else{batchSelected.delete(s.id);batchOverrides.delete(s.id);}row.classList.toggle("chosen",check.checked);renderBatchAmounts();};
 row.classList.toggle("chosen",check.checked);const avatar=createUserAvatar(s,"student-avatar"),name=el("span",undefined,"student-name");name.append(el("strong",s.display_name),el("small","@"+s.username,"muted"));row.append(check,avatar,name,el("strong",money(s.balance),"student-money"));host.append(row);
 }
 if(!host.childElementCount)host.append(el("p",tr("No matching students."),"muted"));renderBatchAmounts();
}
async function refreshBatch(){
 if(busy||!canBatch())return;busy=true;
 try{const who=profile,rows=await api("/rest/v1/wiz_balances?select=id,display_name,username,balance&order=display_name.asc");if(profile!==who)return;const enriched=await attachUserAvatars(rows);if(profile!==who)return;batchStudents=enriched;for(const id of [...batchSelected])if(!enriched.some(s=>s.id===id)){batchSelected.delete(id);batchOverrides.delete(id);}drawBatch();}
 catch(e){handle(e);}finally{busy=false;}
}
$("batchTab").onclick=()=>{if(!busy&&canBatch()){showPage("batch");refreshBatch();}};
$("batchRefresh").onclick=refreshBatch;
$("batchSearch").oninput=()=>{batchDirectoryPage=1;drawBatch();};
$("batchSelectAll").onchange=()=>{if(busy){syncBatch();return;}if($("batchSelectAll").checked){for(const s of visibleBatch()){if(batchSelected.size>=50&&!batchSelected.has(s.id)){say(tr("Only 50 students can be selected in one batch."),"warning");break;}batchSelected.add(s.id);}}else for(const s of visibleBatch()){batchSelected.delete(s.id);batchOverrides.delete(s.id);}drawBatch();};
$("batchClear").onclick=()=>{if(busy)return;batchSelected.clear();batchOverrides.clear();drawBatch();};
$("batchCustom").onchange=renderBatchAmounts;$("batchAmount").oninput=renderBatchAmounts;$("batchCategory").onchange=syncBatch;$("batchNote").oninput=syncBatch;
for(const b of $("batchQuick").querySelectorAll("button"))b.onclick=()=>{$("batchAmount").value=b.textContent;renderBatchAmounts();};
async function confirmBatch(payload){
 const dialog=$("reviewDialog"),details=$("reviewDetails"),button=$("reviewConfirm");
 $("reviewTitle").textContent=tr("Confirm group rewards");$("reviewIntro").textContent=tr("Every selected student will receive the amount shown.");
 $("reviewDialog").querySelector("form > p:last-of-type").textContent=tr("All rewards will be recorded together. Review the recipients carefully.");
 details.replaceChildren(el("dt",tr("Students")),el("dd",String(payload.p_items.length)),el("dt",tr("Category")),el("dd",tr(payload.p_category)),el("dt",tr("Total")),el("dd",money(payload.p_items.reduce((n,s)=>n+s.amount,0))),el("dt",tr("Notes")),el("dd",payload.p_note||"—"));
 for(const item of payload.p_items){const s=batchStudents.find(s=>s.id===item.student_id);details.append(el("dt",s?s.display_name+" (@"+s.username+")":"Student "+item.student_id.slice(0,8)),el("dd","+"+money(item.amount)));}
 button.textContent=tr("Confirm rewards");button.className="primary reward-button";
 return new Promise(resolve=>{dialog.returnValue="cancel";dialog.addEventListener("close",()=>resolve(dialog.returnValue==="confirm"),{once:true});dialog.showModal();});
}
async function sendBatch(payload){
 if(busy||!canBatch())return;
 if(pending){say(tr("Resolve the pending individual transaction first."),"warning");return;}
 busy=true;$("batchReview").disabled=true;$("batchRetry").disabled=true;
 try{
 if(!await confirmBatch(payload))return;
 if(!batchPending)batchPending=payload;
 say(tr("Recording group rewards…"));
 let result;
 try{result=await api("/rest/v1/rpc/wiz_reward_batch","POST",batchPending);}
 catch(e){if(e.status===401){handle(e);return;}if([400,403,404,422].includes(e.status)){batchPending=null;say(tr("Batch rejected. Check the selected students, amounts and permissions."),"error");}else say(tr("The response was not confirmed. Retry the same request to avoid duplicates."),"warning");return;}
 if(!result?.batch_id){say(tr("Batch status uncertain. Retry the same request."),"warning");return;}
 batchPending=null;batchStep("students");batchSelected.clear();batchOverrides.clear();$("batchNote").value="";$("batchReceipt").hidden=false;$("batchReceiptText").textContent=result.student_count+(staffPortuguese?" aluno(s) · ":" student(s) · ")+money(result.total_amount)+(staffPortuguese?" distribuídos · Lote ":" distributed · Batch ")+result.batch_id.slice(0,8);
 drawBatch();say(tr("Group rewards recorded successfully."),"success");
 try{const who=profile,rows=await api("/rest/v1/wiz_balances?select=id,display_name,username,balance&order=display_name.asc");if(profile!==who)return;const enriched=await attachUserAvatars(rows);if(profile===who){batchStudents=enriched;drawBatch();}}catch{say(tr("Rewards recorded, but balances could not be refreshed. Use Refresh."),"warning");}
 }finally{busy=false;$("batchRetry").disabled=false;syncBatch();}
}
$("batchForm").onsubmit=async e=>{e.preventDefault();if(batchPending)return;const items=batchItems();if(!batchValid(items)){syncBatch();return;}await sendBatch({p_items:items,p_category:$("batchCategory").value,p_note:$("batchNote").value.trim(),p_request:crypto.randomUUID()});};
$("batchRetry").onclick=()=>{if(batchPending)sendBatch(batchPending);};

function batchStep(step){const config=step==="config";$("batchStudentsPane").hidden=config;$("batchConfigPane").hidden=!config;$("batchStepStudents").setAttribute("aria-pressed",String(!config));$("batchStepConfig").setAttribute("aria-pressed",String(config));}
$("batchStepStudents").onclick=$("batchBack").onclick=()=>{if(!busy&&!batchPending)batchStep("students");};
$("batchContinue").onclick=$("batchStepConfig").onclick=()=>{if(!busy&&(batchSelected.size||batchPending))batchStep("config");};
