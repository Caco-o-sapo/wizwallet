"use strict";
let recoveryWorking=false,recoveryTarget=null;
function wipeRecoveryForm(){
 $("recoveryForm").reset();$("recoveryPassword").type="password";$("recoveryConfirm").type="password";$("recoveryFeedback").textContent="";$("submitRecovery").disabled=false;
}
function wipeIssueRecovery(){
 recoveryTarget=null;$("identityConfirmed").checked=false;$("generateRecovery").disabled=true;$("generateRecovery").hidden=false;$("identityConfirmationLabel").hidden=false;$("copyRecovery").hidden=true;$("hideRecoveryCode").hidden=true;$("issuedRecoveryCode").hidden=true;$("issuedRecoveryCode").textContent="";$("issueRecoveryTarget").textContent="";$("issueRecoveryFeedback").textContent="";
}
function resetRecovery(){wipeRecoveryForm();wipeIssueRecovery();if($("issueRecoveryDialog").open)$("issueRecoveryDialog").close();}
$("forgotDialog").addEventListener("close",wipeRecoveryForm);
$("forgotDialog").addEventListener("cancel",e=>{if(recoveryWorking)e.preventDefault();});
$("showRecoveryPasswords").onchange=()=>{const type=$("showRecoveryPasswords").checked?"text":"password";$("recoveryPassword").type=type;$("recoveryConfirm").type=type;};
async function appendRecoveryPanel(host,u,version){
 const panel=el("section",undefined,"panel spaced"),header=el("h2",tr("Password recovery")),sub=el("p",tr("Verify the student's identity before issuing a private, one-time recovery credential."),"muted"),btn=el("button",tr("Checking availability…"),"quiet spaced"),history=el("div",undefined,"spaced");
 btn.type="button";btn.disabled=true;const availabilityNote=el("p",tr("Checking whether school-assisted recovery is available."),"muted recovery-state");panel.append(header,sub,ptGuide("Recuperação de senha para alunos: confirme a identidade presencialmente. Códigos não devem ser publicados ou guardados."),availabilityNote,btn,el("h3",tr("Recovery activity"),"spaced"),history);host.append(panel);history.append(el("p",tr("Loading…"),"muted"));
 const who=profile;
 try{
 const [availabilityResult,historyResult]=await Promise.allSettled([api("/functions/v1/wiz-recovery","GET"),api("/rest/v1/rpc/wiz_recovery_history","POST",{p_id:u.id})]);const availability=availabilityResult.status==="fulfilled"?availabilityResult.value:null;const records=historyResult.status==="fulfilled"?historyResult.value:null;
 if(who!==profile||version!==userDetailVersion)return;
 btn.textContent=tr(availability?.ready&&u.active?"Generate recovery code":u.active?"Recovery not available yet":"Inactive account");btn.disabled=!availability?.ready||!u.active;
 availabilityNote.textContent=tr(!u.active?"This student account is inactive.":availabilityResult.status==="rejected"?"Could not verify recovery availability. No credential can be issued here.":availability?.ready?"Available for verified students only.":"Issuance is currently disabled by the school configuration.");btn.onclick=()=>openIssueRecovery(u);
 history.replaceChildren();
 if(historyResult.status==="rejected"){history.append(el("p",tr("Unable to load recovery activity. Refresh the account to retry."),"muted"));return;}
 if(!records?.length)history.append(el("p",tr("No recovery requests yet."),"muted"));
 else for(const r of records){const row=el("div",undefined,"transaction");row.append(el("strong",tr(r.status==="issued"?"Credential issued":r.status==="failed"?"Issue failed":"Request recorded")),el("p",dateText(r.created_at)+" · @"+r.actor,"muted"));if(r.password_changed_at)row.append(el("p",(staffPortuguese?"Senha alterada após a emissão (não comprova uso do código): ":"Password changed after issue (not proof of code redemption): ")+dateText(r.password_changed_at),"muted"));history.append(row);}
 }catch{if(who!==profile||version!==userDetailVersion)return;btn.textContent=tr("Recovery unavailable");availabilityNote.textContent=tr("Could not verify availability.");history.replaceChildren(el("p",tr("Unable to load recovery activity."),"muted"));}
}
function openIssueRecovery(u){
 if(busy||profile?.role!=="admin"||!u.active||u.role!=="student"||selectedUser()?.id!==u.id)return;
 wipeIssueRecovery();recoveryTarget=u;$("issueRecoveryTarget").textContent=u.display_name+" (@"+u.username+")";$("issueRecoveryDialog").showModal();
}
$("identityConfirmed").onchange=()=>{$("generateRecovery").disabled=!$("identityConfirmed").checked;};
$("closeIssueRecovery").onclick=()=>{if(!recoveryWorking)$("issueRecoveryDialog").close();};
$("issueRecoveryDialog").addEventListener("cancel",e=>{if(recoveryWorking)e.preventDefault();});
$("issueRecoveryDialog").addEventListener("close",wipeIssueRecovery);
$("hideRecoveryCode").onclick=()=>{if(!recoveryWorking)$("issueRecoveryDialog").close();};
$("generateRecovery").onclick=async()=>{
 if(busy||recoveryWorking||profile?.role!=="admin"||!recoveryTarget||!$("identityConfirmed").checked)return;
 recoveryWorking=true;busy=true;$("generateRecovery").disabled=true;
 const who=profile,target=recoveryTarget;
 $("issueRecoveryFeedback").textContent=tr("Requesting recovery credential…");
 try{
 const r=await api("/functions/v1/wiz-recovery","POST",{student_id:target.id,identity_confirmed:true});
 if(profile!==who||!r?.code||!/^[a-f0-9]{64}$/i.test(r.code))throw Error("Invalid response");
 $("issuedRecoveryCode").textContent=r.code;$("issuedRecoveryCode").hidden=false;$("identityConfirmationLabel").hidden=true;$("generateRecovery").hidden=true;$("copyRecovery").hidden=false;$("hideRecoveryCode").hidden=false;
 $("issueRecoveryFeedback").textContent=tr("Give this code privately to the verified student. It will not be shown again after closing. Use promptly; native Auth expiry applies.");
 }catch(e){$("issueRecoveryFeedback").textContent=tr("Could not issue a credential. Check availability and wait before requesting again.");}
 finally{recoveryWorking=false;busy=false;$("generateRecovery").disabled=!$("identityConfirmed").checked;}
};
$("copyRecovery").onclick=async()=>{if(profile?.role!=="admin"||!$("issueRecoveryDialog").open||$("issuedRecoveryCode").hidden)return;try{await navigator.clipboard.writeText($("issuedRecoveryCode").textContent);$("issueRecoveryFeedback").textContent=tr("Copied. Share only with the verified student.");}catch{$("issueRecoveryFeedback").textContent=tr("Select and copy the code manually."); }};
$("recoveryForm").onsubmit=async e=>{
 e.preventDefault();if(busy||recoveryWorking||profile)return;
 const username=$("recoveryUsername").value.trim().toLowerCase(),code=$("recoveryCode").value.trim(),password=$("recoveryPassword").value;
 if(!/^[a-z0-9_]{3,32}$/.test(username)||!/^[a-f0-9]{64}$/i.test(code)||password.length<10||new TextEncoder().encode(password).length>72||password!==$("recoveryConfirm").value){$("recoveryFeedback").textContent=tr("Check your username, recovery code and matching passwords.");return;}
 recoveryWorking=true;busy=true;$("submitRecovery").disabled=true;let token=null,attempted=false,changed=false,revoked=false;
 $("recoveryFeedback").textContent=tr("Verifying the recovery credential…");
 try{
 const r=await api("/auth/v1/verify","POST",{token_hash:code,type:"recovery"},null);
 token=r?.access_token;
 if(!token||r?.user?.email!==username+"@wizwallet.example.com"||!r.user.id)throw Error("Credential mismatch");
 const rows=await api("/rest/v1/wiz_profiles?select=id,role,active&id=eq."+encodeURIComponent(r.user.id),"GET",undefined,token);
 if(rows?.[0]?.id!==r.user.id||rows[0].role!=="student"||rows[0].active!==true)throw Error("Account unavailable");
 $("recoveryFeedback").textContent=tr("Updating your password…");attempted=true;
 const result=await api("/auth/v1/user","PUT",{password},token);
 if(result?.id!==r.user.id)throw Error("Unconfirmed update");
 changed=true;
 try{await api("/auth/v1/logout?scope=global","POST",undefined,token);revoked=true;}catch{}
 $("forgotDialog").close();$("username").value=username;say(revoked?"Password updated. Sign in with your new password. Previously issued access tokens may remain valid until expiry.":"Password updated. Sign in again. Sign-out of other sessions was not confirmed.",revoked?"success":"warning");
 }catch{wipeRecoveryForm();$("recoveryUsername").value=username;$("recoveryFeedback").textContent=tr(attempted?"The update could not be confirmed. Try signing in with the new password first, or contact the school.":"Recovery was not confirmed. Check your details or ask the school for a new code.");}
 finally{
 if(token&&!revoked){try{await api("/auth/v1/logout?scope=local","POST",undefined,token);}catch{}}
 recoveryWorking=false;busy=false;$("submitRecovery").disabled=false;
 }
};
