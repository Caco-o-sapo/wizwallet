"use strict";
const supportChoices=[
 ["area","Where did it happen?","Onde aconteceu?",["Wallet","History","WizCard","WizPlay","Settings","Account","Staff tools","Other"],["Carteira","Extrato","Cartão","Jogos","Configurações","Conta","Ferramentas da equipe","Outro"]],
 ["problem","What happened?","O que aconteceu?",["Not loading","Button not working","Incorrect display","Language help","Layout problem","Unexpected result","Other"],["Não carrega","Botão não funciona","Exibição incorreta","Ajuda de idioma","Problema de layout","Resultado inesperado","Outro"]],
 ["device","Which device?","Qual aparelho?",["Phone","Tablet","Computer","Other"],["Celular","Tablet","Computador","Outro"]],
 ["frequency","How often?","Com que frequência?",["Once","Sometimes","Every time","Not sure"],["Uma vez","Às vezes","Sempre","Não sei"]]
];
const supportLabels={open:"Open",reviewing:"Reviewing",resolved:"Resolved"};
let supportPageNo=1,supportTotal=0,supportStatus="open",minePage=1,mineTotal=0,supportPending=null;
function supportBuildFields(){
 const host=$("supportFields");host.replaceChildren();
 for(const [name,title,pt,values,translations] of supportChoices){
 const field=el("fieldset",undefined,"support-field"),legend=el("legend",tr(title)),grid=el("div",undefined,"support-options");
 field.append(legend,ptGuide(pt,"p","support-pt"));
 for(let i=0;i<values.length;i++){const label=el("label",undefined,"support-option"),input=el("input");input.type="radio";input.name="support-"+name;input.value=values[i];input.required=true;
 const copy=el("span",tr(values[i]));copy.append(ptGuide(translations[i],"small","support-pt"));label.append(input,copy);grid.append(label);}
 field.append(grid);host.append(field);
 }
}
supportBuildFields();
function resetSupport(){supportPageNo=minePage=1;supportTotal=mineTotal=0;supportStatus="open";supportPending=null;$("supportForm").reset();$("supportFeedback").textContent="";$("supportRows").replaceChildren();$("mySupportRows").replaceChildren();$("supportMetrics").replaceChildren();$("adminSupportShortcut").hidden=true;if($("supportDialog").open)$("supportDialog").close();}
function supportOpen(create){
 if(busy||!profile)return;
 $("supportTitle").textContent=tr(create?"Report a problem":"My reports");$("supportCreate").hidden=!create;$("supportMine").hidden=create;
 $("supportFeedback").textContent="";$("supportDialog").showModal();if(!create)fetchSupport(false,1);
}
$("openSupport").onclick=()=>supportOpen(true);
$("mySupport").onclick=()=>supportOpen(false);
$("supportClose").onclick=()=>{if(!busy)$("supportDialog").close();};
$("supportDialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});
function supportMetric(title,n){const box=el("div",undefined,"panel support-stat");box.append(el("span",tr(title),"muted"),el("strong",String(n),"metric"));return box;}
function supportCard(row,admin){
 const card=el("article",undefined,"support-ticket"),top=el("div",undefined,"row");
 top.append(el("strong",tr(row.area)),el("span",tr(supportLabels[row.status]??row.status),"support-state "+row.status));card.append(top,el("h3",tr(row.problem)),el("p",tr(row.device)+" · "+tr(row.frequency),"muted"),el("small","Report "+row.id.slice(0,8)+" · "+new Date(row.created_at).toLocaleString("en-GB",{timeZone:"America/Sao_Paulo"}),"muted"));
 if(admin){const actions=el("div",undefined,"support-actions");for(const [status,label] of [["open","Reopen"],["reviewing","Review"],["resolved","Resolve"]])if(status!==row.status){const b=el("button",tr(label),status==="resolved"?"primary":"quiet");b.type="button";b.onclick=()=>updateSupport(row,status);actions.append(b);}card.append(actions);}
 return card;
}
function supportRender(data,admin,page){
 const host=$(admin?"supportRows":"mySupportRows");host.replaceChildren();
 for(const row of data.rows)host.append(supportCard(row,admin));
 if(!data.rows.length)host.append(el("p",tr("No reports here yet."),"muted"));
 const total=Number(data.total),pages=Math.max(1,Math.ceil(total/25));
 if(admin){supportTotal=total;supportPageNo=page;$("supportMetrics").replaceChildren(supportMetric("Open",data.open),supportMetric("Reviewing",data.reviewing),supportMetric("Resolved",data.resolved));$("supportPageLabel").textContent=(staffPortuguese?"Página ":"Page ")+page+(staffPortuguese?" de ":" of ")+pages;$("supportPrev").disabled=page<=1;$("supportNext").disabled=page>=pages;for(const b of $("supportFilters").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.status===supportStatus));}
 else{mineTotal=total;minePage=page;$("mySupportPage").textContent=(staffPortuguese?"Página ":"Page ")+page+(staffPortuguese?" de ":" of ")+pages;$("mySupportPrev").disabled=page<=1;$("mySupportNext").disabled=page>=pages;}
}
async function fetchSupport(admin,page=1){
 if(busy||!profile||(admin&&profile.role!=="admin"))return;
 const who=profile;busy=true;
 try{const data=await api("/rest/v1/rpc/wiz_list_support","POST",{p_admin:admin,p_status:admin?supportStatus:"all",p_page:page});if(profile!==who)return;if(!Array.isArray(data?.rows))throw Error("Invalid response");supportRender(data,admin,page);}
 catch(e){if(profile===who){if(e.status===401)handle(e);else $(admin?"supportRows":"mySupportRows").replaceChildren(el("p",tr("Unable to load reports. Try again."),"muted"));}}
 finally{busy=false;}
}
$("supportTab").onclick=()=>{if(!busy&&profile?.role==="admin"){showPage("support");fetchSupport(true,supportPageNo);}};
$("adminSupportShortcut").onclick=()=>$("supportTab").click();
$("supportRefresh").onclick=()=>fetchSupport(true,supportPageNo);
for(const b of $("supportFilters").querySelectorAll("button"))b.onclick=()=>{if(!busy){supportStatus=b.dataset.status;fetchSupport(true,1);}};
$("supportPrev").onclick=()=>{if(supportPageNo>1)fetchSupport(true,supportPageNo-1);};
$("supportNext").onclick=()=>{if(supportPageNo<Math.ceil(supportTotal/25))fetchSupport(true,supportPageNo+1);};
$("mySupportPrev").onclick=()=>{if(minePage>1)fetchSupport(false,minePage-1);};
$("mySupportNext").onclick=()=>{if(minePage<Math.ceil(mineTotal/25))fetchSupport(false,minePage+1);};
$("supportForm").onsubmit=async e=>{
 e.preventDefault();if(busy||!profile)return;
 const payload={};for(const [name] of supportChoices){const choice=$("supportForm").querySelector('input[name="support-'+name+'"]:checked');if(!choice)return;payload["p_"+name]=choice.value;}
 const signature=JSON.stringify(payload),request=supportPending?.signature===signature?supportPending.request:crypto.randomUUID();
 supportPending={signature,request};busy=true;const who=profile;$("supportSubmit").disabled=true;$("supportFeedback").textContent=tr("Sending report…");
 let success=false;
 try{const result=await api("/rest/v1/rpc/wiz_submit_support","POST",{...payload,p_request:request});if(profile!==who||typeof result!=="string")throw Error("Unconfirmed report");supportPending=null;$("supportForm").reset();success=true;$("supportDialog").close();say(tr("Report sent. Check My reports for updates."),"success");}
 catch(e){if(e.status===401)handle(e);else $("supportFeedback").textContent=tr(e.detail==="Try again later"?"Report limit reached. Please try again later.":"Report could not be confirmed. Retry the same options.");}
 finally{busy=false;$("supportSubmit").disabled=false;}
};
async function updateSupport(row,status){
 if(busy||profile?.role!=="admin")return;
 const who=profile;busy=true;let updated=false;
 try{const result=await api("/rest/v1/rpc/wiz_update_support","POST",{p_id:row.id,p_expected:row.status,p_status:status});if(result!==true)throw Error("Update unconfirmed");updated=true;say(tr("Report status updated."),"success");}catch(e){if(e.status===401)handle(e);else say(tr("Unable to confirm status change. Refresh the inbox."),"warning");}finally{busy=false;}
 if(updated&&profile===who)fetchSupport(true,1);
}
