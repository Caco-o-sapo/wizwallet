"use strict";
// Admin-only RPCs enforce all permissions independently of this interface.
let userDirectoryPage=1;
let userRows=[],userSelected=null,userDetailVersion=0;
const userRoleLabels={student:"Student",teacher:"Teacher",cashier:"Reception",admin:"Administrator"};
function resetUsers(){
 if($("userDetailsDialog").open)$("userDetailsDialog").close();userDirectoryPage=1;userRows=[];userSelected=null;userDetailVersion++;
 $("userMetrics").replaceChildren();$("userDirectory").replaceChildren();$("userDetails").replaceChildren();
 $("userSearch").value="";$("userRoleFilter").value="all";$("userStatusFilter").value="all";$("userCount").textContent="—";
}
function selectedUser(){return userRows.find(r=>r.id===userSelected);}
function metric(label,value,kind){
 const box=el("div",undefined,"code-stat "+kind);box.append(el("span",tr(label),"muted"),el("strong",String(value),"metric"));return box;
}
function drawUserMetrics(){
 const active=userRows.filter(u=>u.active),students=userRows.filter(u=>u.role==="student"),staff=userRows.filter(u=>u.role!=="student");
 $("userMetrics").replaceChildren(metric("Total de contas",userRows.length,"total"),metric("Students",students.length,"available"),metric("Equipe",staff.length,"total"),metric("Inactive",userRows.length-active.length,"expired"));
}
function userMatch(u){
 const q=fold($("userSearch").value.trim()),r=$("userRoleFilter").value,s=$("userStatusFilter").value;
 return fold(u.display_name+" "+u.username).includes(q)&&(r==="all"||r===u.role)&&(s==="all"||(s==="active")===u.active);
}
function drawUserDirectory(){
 const rows=userRows.filter(userMatch),host=$("userDirectory");host.replaceChildren();$("userCount").textContent=rows.length+" / "+userRows.length;
 const paged=directoryPage(rows,userDirectoryPage,12);userDirectoryPage=paged.page;directoryPager($("userDirectoryPager"),paged,n=>{userDirectoryPage=n;drawUserDirectory();});
 for(const u of paged.rows){
 const b=el("button",undefined,"user-choice");b.type="button";b.setAttribute("aria-pressed",String(userSelected===u.id));
 const avatar=createUserAvatar(u,"student-avatar"),name=el("span",undefined,"student-name"),meta=el("span",undefined,"user-choice-meta");
 name.append(el("strong",u.display_name),el("small","@"+u.username,"muted"));meta.append(el("span",tr(userRoleLabels[u.role]??u.role),"muted"),el("span",tr(u.active?"Active":"Inactive"),"invite-badge "+(u.active?"available":"expired")));b.append(avatar,name,meta,el("span","Gerenciar →","user-manage-label"));
 b.onclick=()=>{if(busy||profile?.role!=="admin"||document.querySelector("dialog[open]"))return;userSelected=u.id;drawUserDetails();$("userDetailsDialog").showModal();};host.append(b);
 }
 if(!rows.length)host.append(el("p",tr("No matching accounts."),"muted"));
}
async function fetchUsers(){
 const who=profile;const rows=await api("/rest/v1/rpc/wiz_list_users","POST",{});
 if(profile!==who||who?.role!=="admin")return;
 if(!Array.isArray(rows))throw Error("Unexpected user list");
 userRows=await attachUserAvatars(rows);if(profile!==who||who?.role!=="admin")return;
 if(!selectedUser())userSelected=null;
 drawUserMetrics();drawUserDirectory();if($("userDetailsDialog").open)drawUserDetails();
}
async function refreshUsers(){
 if(busy||profile?.role!=="admin")return;busy=true;
 try{await fetchUsers();}catch(e){handle(e);}finally{busy=false;}
}
$("usersTab").onclick=()=>{if(!busy&&profile?.role==="admin"){showPage("users");refreshUsers();}};
$("refreshUsers").onclick=refreshUsers;
for(const id of ["userSearch","userRoleFilter","userStatusFilter"])$(id).addEventListener(id==="userSearch"?"input":"change",()=>{userDirectoryPage=1;drawUserDirectory();});
function drawUserDetails(){
 const host=$("userDetails"),u=selectedUser(),version=++userDetailVersion;
 host.replaceChildren();
 if(!u){const panel=el("section",undefined,"panel");panel.append(el("h2",tr("Account details")),el("p",tr("Select a user from the directory."),"sub"));host.append(panel);return;}
 const panel=el("section",undefined,"panel user-profile"),banner=el("div",undefined,"user-profile-banner"),avatar=createUserAvatar(u,"user-large-avatar"),identity=el("div",undefined,"user-identity");
 identity.append(el("span",tr(userRoleLabels[u.role]??u.role),"hero-label"),el("h2",u.display_name),el("p","@"+u.username,"muted"));banner.append(avatar,identity);panel.append(banner);
 const facts=el("div",undefined,"user-facts");
 for(const [key,value] of [["Status",u.active?"Active":"Inactive"],["Created",dateText(u.created_at)],["Wallet balance",u.role==="student"?money(u.balance):"Not applicable"]]){
 const fact=el("div");fact.append(el("span",tr(key),"muted"),el("strong",tr(value)));facts.append(fact);
 }panel.append(facts);
 const form=el("form",undefined,"form spaced"),name=field(form,tr("Display name"),el("input"));name.value=u.display_name;name.maxLength=80;name.required=true;
 const save=el("button",tr("Save display name"),"primary");save.type="submit";form.append(save);
 const protectedOther=u.role==="admin"&&u.id!==profile.id;
 name.disabled=protectedOther;save.disabled=protectedOther;
 form.onsubmit=async e=>{e.preventDefault();const n=name.value.trim();if(!n||n.length>80){say(tr("Enter a valid display name."),"error");return;}if(n===u.display_name){say(tr("No changes to save."));return;}await updateUser(u,n,u.active);};
 panel.append(form);
 const controls=el("div",undefined,"user-account-controls spaced");
 if(u.role==="admin")controls.append(el("p",tr("Administrator account protected. Its role and access status cannot be changed here."),"muted"));
 else{
 const toggle=el("button",tr(u.active?"Deactivate account":"Reactivate account"),u.active?"quiet user-danger":"quiet");toggle.type="button";toggle.onclick=()=>updateUser(u,u.display_name,!u.active);controls.append(toggle,el("p",tr("Deactivation blocks WizWallet access without deleting the wallet or history."),"muted"));
 }
 const security=el("section",undefined,"user-tab-pane"),history=el("section",undefined,"user-tab-pane"),auditPanel=el("section",undefined,"user-tab-pane"),activity=el("div",undefined,"workspace-records"),audit=el("div",undefined,"workspace-records");
 security.append(el("h3","Segurança da conta"));
 const recovery=el("div",undefined,"user-recovery");
 if(u.role==="student")security.append(recovery);else security.append(el("p","A recuperação por código está disponível apenas para alunos. Para contas da equipe, consulte o responsável pela administração.","muted"));
 security.append(controls);
 history.append(el("h3",tr(u.role==="student"?"Wallet history":"Transactions recorded")),el("p",tr("Latest 100 transactions"),"muted"),activity);
 auditPanel.append(el("h3",tr("Account changes")),el("p",tr("Latest 100 changes"),"muted"),audit);
 activity.append(el("p",tr("Loading…"),"muted"));audit.append(el("p",tr("Loading…"),"muted"));
 const nav=el("div",undefined,"user-detail-tabs");nav.setAttribute("role","group");nav.setAttribute("aria-label","Seções da conta");
 const panes={profile:panel,security,history,audit:auditPanel},buttons={};let loaded=false,recoveryLoaded=false;
 // Keep identity visible across tabs, but show only the selected task.
 host.append(banner,nav);
 for(const [key,label] of [["profile","Perfil"],["security","Segurança"],["history","Movimentações"],["audit","Auditoria"]]){
 const btn=el("button",label,"quiet");btn.type="button";buttons[key]=btn;nav.append(btn);
 btn.onclick=()=>{if(!busy)selectTab(key);};
 }
 function selectTab(key){
 for(const [id,pane] of Object.entries(panes)){pane.hidden=id!==key;buttons[id].setAttribute("aria-pressed",String(id===key));}
 if(key==="security"&&u.role==="student"&&!recoveryLoaded){recoveryLoaded=true;appendRecoveryPanel(recovery,u,version);}
 if((key==="history"||key==="audit")&&!loaded){loaded=true;loadUserHistory(u,version,activity,audit);}
 }
 host.append(panel,security,history,auditPanel);selectTab("profile");
}
async function loadUserHistory(u,version,activity,audit){
 const who=profile;
 try{
 const data=await api("/rest/v1/rpc/wiz_user_history","POST",{p_id:u.id});
 if(version!==userDetailVersion||profile!==who)return;
 activity.replaceChildren();audit.replaceChildren();
 for(const t of data.transactions??[]){
 const row=el("div",undefined,"row transaction"),left=el("div",undefined,"detail");
 left.append(el("strong",tr(t.category)),el("div",dateText(t.created_at)+" · "+(u.role==="student"?(staffPortuguese?"Por @":"By @")+t.actor:(staffPortuguese?"Para @":"For @")+t.student),"muted"));if(t.note)left.append(el("div",t.note,"muted"));row.append(left,el("strong",(t.amount>0?"+":"−")+money(Math.abs(t.amount)),t.amount>0?"positive value":"debit-text value"));activity.append(row);
 }
 if(!activity.childElementCount)activity.append(el("p",tr("No transactions yet."),"muted"));
 for(const a of data.audit??[]){
 const row=el("div",undefined,"transaction");const lines=[];
 if(a.old_name!==a.new_name)lines.push("Name: "+a.old_name+" → "+a.new_name);
 if(a.old_active!==a.new_active)lines.push(a.new_active?"Account reactivated":"Account deactivated");
 row.append(el("strong",lines.join(" · ")||"Account updated"),el("div",dateText(a.created_at)+" · @"+a.actor,"muted"));audit.append(row);
 }
 if(!audit.childElementCount)audit.append(el("p",tr("No recorded changes yet."),"muted"));
 }catch(e){if(version!==userDetailVersion||profile!==who)return;activity.replaceChildren(el("p",tr("Unable to load history. Refresh to retry."),"muted"));audit.replaceChildren(el("p",tr("Unable to load changes."),"muted"));if(e.status===401)handle(e);}
}
async function updateUser(u,name,active){
 if(busy||profile?.role!=="admin"||userSelected!==u.id)return;
 if(pending){say(tr("Resolve the pending wallet transaction before changing accounts."),"warning");return;}
 if(u.role==="admin"&&(u.id!==profile.id||active!==u.active))return;
 busy=true;const dialog=$("reviewDialog"),details=$("reviewDetails"),button=$("reviewConfirm");
 const statusChanged=active!==u.active;
 $("reviewTitle").textContent=tr(statusChanged?(active?"Reactivate account":"Deactivate account"):"Update display name");
 $("reviewIntro").textContent=tr("Review this account change.");
 $("reviewDialog").querySelector("form > p:last-of-type").textContent=tr("Wallet balances and transaction history will not change.");
 details.replaceChildren(el("dt",tr("Account")),el("dd","@"+u.username),el("dt",tr("Display name")),el("dd",name),el("dt",tr("Status")),el("dd",tr(active?"Active":"Inactive")));
 button.textContent=tr("Confirm change");button.className="primary "+(!active?"purchase-button":"");
 try{
 const ok=await new Promise(resolve=>{dialog.returnValue="cancel";dialog.addEventListener("close",()=>resolve(dialog.returnValue==="confirm"),{once:true});dialog.showModal();});
 if(!ok)return;
 const result=await api("/rest/v1/rpc/wiz_update_user","POST",{p_id:u.id,p_name:name,p_active:active,p_expected_name:u.display_name,p_expected_active:u.active});
 if(result!==true)throw Error("Unconfirmed update");
 if(profile.id===u.id){profile.display_name=name;renderOwnAvatar();$("greeting").textContent=(staffPortuguese?"Olá, ":"Hello, ")+name+"!";}
 try{await fetchUsers();say(tr("Account updated successfully."),"success");}
 catch{say(tr("Update confirmed. Refresh the user list to see the changes."),"warning");}
 }catch(e){if(e.status===401)handle(e);else say(tr("Unable to confirm the update. Refresh the account before trying again."),"error");}
 finally{busy=false;}
}

$("userDetailsClose").onclick=()=>{if(!busy)$("userDetailsDialog").close();};
$("userDetailsDialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});
$("userDetailsDialog").addEventListener("close",()=>{if($("userDetailsDialog").open)return;userDetailVersion++;userSelected=null;$("userDetails").replaceChildren();});
