"use strict";
let reportPage=1,reportTotal=0,reportFilters=null;
const reportDefaults=()=>({p_from:null,p_to:null,p_category:"all",p_direction:"all",p_search:""});
function resetReports(){
 resetReversal();for(const id of ["reportEntryDialog","reportFilterDrawer"])if($(id).open)$(id).close();
 reportPage=1;reportTotal=0;reportFilters=null;$("reportsFilter").reset();
 for(const id of ["reportGlobal","reportMetrics","reportDaily","reportCategories","reportRows"])$(id).replaceChildren();
 $("reportCount").textContent="—";$("reportPageLabel").textContent=tr("Page 1");$("reportPrev").disabled=true;$("reportNext").disabled=true;$("reportFilterLabel").textContent=tr("All dates · All transactions");
}
function readReportFilters(){
 const from=$("reportFrom").value||null,to=$("reportTo").value||null;
 if(from&&to&&from>to){say(tr("The start date must not be after the end date."),"warning");return null;}
 return {p_from:from,p_to:to,p_category:$("reportCategory").value,p_direction:$("reportDirection").value,p_search:$("reportSearch").value.trim()};
}
function reportMetric(name,value,style,detail){
 const box=el("div",undefined,"code-stat "+style);box.append(el("span",tr(name),"muted"),el("strong",String(value),"metric"));if(detail)box.append(el("small",tr(detail),"muted"));return box;
}
function reportBar(value,max,kind){
 const track=el("div",undefined,"report-track"),bar=el("div",undefined,"report-bar "+kind);
 bar.style.width=(max>0?Math.max(0,Math.min(100,100*value/max)):0)+"%";track.append(bar);return track;
}
function renderDaily(items){
 const host=$("reportDaily");host.replaceChildren();
 if(!items.length){host.append(el("p",tr("No matching activity."),"muted"));return;}
 const max=Math.max(1,...items.flatMap(d=>[Number(d.credited),Number(d.debited)]));
 for(const d of items){
 const row=el("div",undefined,"report-day"),label=el("div",d.day.split("-").reverse().join("/"),"muted"),bars=el("div",undefined,"report-day-bars");
 for(const [kind,value] of [["credit",d.credited],["debit",d.debited]]){
 const line=el("div",undefined,"report-bar-line");line.append(reportBar(Number(value),max,kind),el("span",money(value),"muted"));bars.append(line);
 }row.append(label,bars);host.append(row);
 }
}
function renderCategories(items){
 const host=$("reportCategories");host.replaceChildren();if(!items.length){host.append(el("p",tr("No matching categories."),"muted"));return;}
 const max=Math.max(1,...items.map(d=>Number(d.credited)+Number(d.debited)));
 for(const c of items){
 const row=el("div",undefined,"report-category"),head=el("div",undefined,"row");head.append(el("strong",tr(c.category)),el("span",money(Number(c.credited)+Number(c.debited))));row.append(head,reportBar(Number(c.credited)+Number(c.debited),max,"category"),el("small",c.count+" transaction(s) · +"+money(c.credited)+" / −"+money(c.debited),"muted"));host.append(row);
 }
}
function renderReport(data,filters,page){
 const t=data.totals;reportTotal=Number(t.count);reportPage=page;reportFilters=filters;
 $("reportGlobal").replaceChildren(reportMetric("WizDollars in circulation",money(data.circulation),"total","All balances, including inactive accounts"),reportMetric("Active students",data.active_students,"available","Current school total"));
 $("reportMetrics").replaceChildren(reportMetric("Gross credits",money(t.credited),"available","Includes positive corrections"),reportMetric("Gross debits",money(t.debited),"expired","Includes negative corrections"),reportMetric("Gross store purchases",money(t.store_spent),"total","Before reversals"),reportMetric("Transactions",t.count,"total",t.students+" students · "+t.batches+" batches"),reportMetric("Reversals",t.reversals??0,"total",(staffPortuguese?"Correção líquida: ":"Net correction: ")+money(t.reversal_net??0)));
 const desc=[filters.p_from||filters.p_to?(filters.p_from||"Start")+" to "+(filters.p_to||"Today"):"All dates",filters.p_category==="all"?"All categories":filters.p_category,filters.p_direction==="all"?"All directions":filters.p_direction];if(filters.p_search)desc.push("Search: "+filters.p_search);$("reportFilterLabel").textContent=staffPortuguese?[filters.p_from||filters.p_to?(filters.p_from||"Início")+" até "+(filters.p_to||"Hoje"):"Todo o período",filters.p_category==="all"?"Todas as categorias":tr(filters.p_category),filters.p_direction==="all"?"Entradas e saídas":filters.p_direction==="credit"?"Entradas":"Saídas",...(filters.p_search?["Busca: "+filters.p_search]:[])].join(" · "):desc.join(" · ");
 renderDaily(data.daily??[]);renderCategories(data.categories??[]);
 const host=$("reportRows");host.replaceChildren();
 for(const r of data.rows??[]){
 const row=el("article",undefined,"report-entry report-compact-entry"),student=el("div",undefined,"report-person"),category=el("div",undefined,"report-kind"),amount=el("div",undefined,"report-value"),actions=el("div",undefined,"report-row-actions");
 student.append(el("strong",r.student_name),el("small","@"+r.student_username,"muted"));
 category.append(el("strong",tr(r.category)),el("small",dateText(r.created_at),"muted"));
 amount.append(el("strong",(r.amount>0?"+":"−")+money(Math.abs(r.amount)),r.amount>0?"report-credit":"report-debit"));
 if(r.reversed)amount.append(el("small",tr("Reversed"),"reversal-marker"));else if(r.reversal_of)amount.append(el("small","Correção","muted"));
 const detail=el("button","Detalhes →","quiet");detail.type="button";detail.onclick=()=>openReportEntry(r);actions.append(detail);row.append(student,category,amount,actions);host.append(row);
 }
 if(!host.childElementCount)host.append(el("p",tr("No matching transactions."),"muted"));
 const pages=Math.max(1,Math.ceil(reportTotal/25));$("reportCount").textContent=reportTotal+(staffPortuguese?" registros":" records");$("reportPageLabel").textContent=(staffPortuguese?"Página ":"Page ")+page+(staffPortuguese?" de ":" of ")+pages;$("reportPrev").disabled=page<=1;$("reportNext").disabled=page>=pages;
}
async function fetchReport(page=1,filters=reportFilters??reportDefaults()){
 if(busy||profile?.role!=="admin")return;
 busy=true;const who=profile;
 try{
 const data=await api("/rest/v1/rpc/wiz_school_report","POST",{...filters,p_page:page});
 if(profile!==who)return;if(!data?.totals||!Array.isArray(data.rows))throw Error("Invalid report");
 const last=Math.max(1,Math.ceil(Number(data.totals.count)/25));if(page>last){const retry=await api("/rest/v1/rpc/wiz_school_report","POST",{...filters,p_page:last});if(profile===who)renderReport(retry,filters,last);}else renderReport(data,filters,page);
 }catch(e){handle(e);}finally{busy=false;}
}
$("reportsTab").onclick=()=>{if(!busy&&profile?.role==="admin"){showPage("reports");fetchReport(reportPage);}};
$("reportsRefresh").onclick=()=>fetchReport(reportPage);
$("reportsFilter").onsubmit=e=>{e.preventDefault();const f=readReportFilters();if(f&&!busy){$("reportFilterDrawer").close();fetchReport(1,f);}};
$("reportReset").onclick=()=>{if(busy)return;$("reportsFilter").reset();$("reportFilterDrawer").close();fetchReport(1,reportDefaults());};
$("reportPrev").onclick=()=>{if(reportPage>1)fetchReport(reportPage-1);};
$("reportNext").onclick=()=>{if(reportPage<Math.ceil(reportTotal/25))fetchReport(reportPage+1);};

let reversalTarget=null,reversalRetry=null;
function resetReversal(){
 reversalTarget=null;reversalRetry=null;
 if($("reversalDialog").open)$("reversalDialog").close();
 $("reversalForm").reset();$("reverseFeedback").textContent="";
 $("confirmReversal").disabled=false;
}
function signedPoints(n){return (n>0?"+":"−")+money(Math.abs(n));}
function openReversal(row){
 if(busy||profile?.role!=="admin"||!row.student_active||row.reversed||row.reversal_of||!row.id)return;
 if(pending||typeof batchPending!=="undefined"&&batchPending){say(tr("Resolve the pending transaction before making a correction."),"warning");return;}
 reversalTarget=row;const purchase=row.category==="School store purchase";$("reverseStoreNotice").hidden=!purchase;$("reverseStoreCheckLabel").hidden=!purchase;$("reverseStoreCheck").checked=false;$("reverseStoreCheck").required=purchase;
 $("reverseOriginal").textContent=signedPoints(row.amount);$("reverseAmount").textContent=signedPoints(-row.amount);
 $("reverseStudent").textContent=row.student_name+" (@"+row.student_username+")";$("reverseCategory").textContent=tr(row.category);$("reverseDate").textContent=dateText(row.created_at);
 $("reverseReason").value=reversalRetry?.original===row.id?reversalRetry.reason:"";$("reverseFeedback").textContent="";
 $("reversalDialog").showModal();$("reverseReason").focus();
}
function dismissReversal(){if(!busy)$("reversalDialog").close();}
$("closeReversal").onclick=dismissReversal;$("cancelReversal").onclick=dismissReversal;
$("reversalDialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});
$("reversalDialog").addEventListener("close",()=>{reversalTarget=null;$("reverseReason").value="";});
$("reversalForm").onsubmit=async e=>{
 e.preventDefault();if(busy||profile?.role!=="admin"||!reversalTarget)return;
 const original=reversalTarget.id,reason=$("reverseReason").value.trim();if(reversalTarget.category==="School store purchase"&&!$("reverseStoreCheck").checked){$("reverseFeedback").textContent="Confirme a conferência da devolução física.";return;}
 if(reason.length<3||reason.length>200){$("reverseFeedback").textContent=tr("Enter a reason between 3 and 200 characters.");return;}
 const request=reversalRetry?.original===original&&reversalRetry.reason===reason?reversalRetry.request:crypto.randomUUID();
 reversalRetry={original,reason,request};busy=true;const who=profile;let completed=false;
 for(const id of ["confirmReversal","cancelReversal","closeReversal","reverseReason"])$(id).disabled=true;
 $("reverseFeedback").textContent=tr("Confirming correction…");
 try{
 const result=await api("/rest/v1/rpc/wiz_reverse_transaction","POST",{p_original:original,p_reason:reason,p_request:request});
 if(typeof result!=="string"||profile!==who)throw Error("Correction not confirmed");
 reversalRetry=null;completed=true;$("reversalDialog").close();
 try{await load();say(tr("Reversal recorded. The original entry has been preserved."),"success");}catch{say(tr("Reversal recorded, but the wallet could not be refreshed. Reload the report."),"warning");}
 }catch(err){
 if(err.status===401){handle(err);}
 else if(profile===who&&$("reversalDialog").open){
 const explanations={"Already reversed":"This entry has already been reversed. Close and refresh the report.","Insufficient balance for reversal":"This correction would make the wallet negative. No change was made.","Student unavailable":"This account is inactive or unavailable. No change was made.","Not authorized":"Your account is not authorized to reverse transactions."};
 $("reverseFeedback").textContent=tr(explanations[err.detail]??"Unable to confirm the correction. You may retry with the same reason, or refresh the report to check its status.");
 }
 }finally{busy=false;for(const id of ["confirmReversal","cancelReversal","closeReversal","reverseReason"])$(id).disabled=false;}
 if(completed&&profile===who)await fetchReport(reportPage);
};

$("openReportFilters").onclick=()=>{if(!busy&&profile?.role==="admin")$("reportFilterDrawer").showModal();};
$("closeReportFilters").onclick=()=>$("reportFilterDrawer").close();
$("reportQuickRefresh").onclick=()=>fetchReport(reportPage);
function openReportEntry(r){
 if(busy||profile?.role!=="admin")return;
 const dialog=$("reportEntryDialog"),body=$("reportEntryBody");body.replaceChildren();
 const facts=el("dl",undefined,"report-entry-facts");
 for(const [k,v] of [["Aluno",r.student_name+" (@"+r.student_username+")"],["Categoria",tr(r.category)],["Valor",signedPoints(r.amount)],["Data",dateText(r.created_at)],["Registrado por",r.actor_name+" (@"+r.actor_username+")"],["Observação",r.note||"—"],["Lote",r.batch_id||"—"],["Situação",r.reversed?"Estornado":r.reversal_of?"Correção":"Registrado"],["Movimentação original",r.reversal_of||"—"],["ID",r.id]])facts.append(el("dt",k),el("dd",v));
 body.append(facts);
 if(!r.reversal_of&&!r.reversed&&r.student_active){const undo=el("button",tr("Reverse"),"quiet reversal-button");undo.type="button";undo.onclick=()=>{dialog.close();openReversal(r);};body.append(undo);}
 dialog.showModal();
}
$("closeReportEntry").onclick=()=>$("reportEntryDialog").close();
