"use strict";
// Password operations use only the user's own Supabase Auth session.
let securityWorking=false;
function wipePasswordChange(){
 $("passwordChangeForm").reset();for(const id of ["oldPassword","newPassword","confirmNewPassword"])$(id).type="password";
 $("securityFeedback").textContent="";$("savePassword").disabled=false;
}
function resetSecurity(){resetRecovery();
 $("showLoginPassword").checked=false;$("password").type="password";wipePasswordChange();
 for(const id of ["securityDialog","forgotDialog"])if($(id).open)$(id).close();
}
$("showLoginPassword").onchange=()=>{$("password").type=$("showLoginPassword").checked?"text":"password";};
$("showChangePasswords").onchange=()=>{for(const id of ["oldPassword","newPassword","confirmNewPassword"])$(id).type=$("showChangePasswords").checked?"text":"password";};
$("openSecurity").onclick=()=>{if(busy||!profile)return;wipePasswordChange();$("securityDialog").showModal();};
$("closeSecurity").onclick=()=>{if(!securityWorking)$("securityDialog").close();};
$("securityDialog").addEventListener("close",wipePasswordChange);
$("securityDialog").addEventListener("cancel",e=>{if(securityWorking)e.preventDefault();});
$("forgotPassword").onclick=()=>{if(!busy){$("password").value="";wipeRecoveryForm();$("recoveryUsername").value=$("username").value.trim();$("forgotDialog").showModal();}};
$("closeForgot").onclick=$("forgotBack").onclick=()=>{if(!recoveryWorking)$("forgotDialog").close();};
function securityMessage(text){$("securityFeedback").textContent=text;}
$("passwordChangeForm").onsubmit=async e=>{
 e.preventDefault();if(busy||securityWorking||!profile||!session?.access_token)return;
 if(pending||batchPending){securityMessage(tr("Resolve your pending transaction before changing your password."));return;}
 const who=profile,username=who.username,old=$("oldPassword").value,newPassword=$("newPassword").value;
 if(newPassword.length<10||new TextEncoder().encode(newPassword).length>72||newPassword!==$("confirmNewPassword").value||newPassword===old){securityMessage(tr("Choose a different password of at least 10 characters (maximum 72 bytes) and confirm it."));return;}
 securityWorking=true;busy=true;$("savePassword").disabled=true;securityMessage(tr("Checking your current password…"));let fresh=null;let attempted=false;
 try{
 fresh=await api("/auth/v1/token?grant_type=password","POST",{email:username+"@wizwallet.example.com",password:old},null);
 $("oldPassword").value="";
 if(profile!==who||fresh?.user?.id!==who.id||!fresh?.access_token)throw Error("Reauthentication failed");
 securityMessage(tr("Updating your password…"));attempted=true;
 const result=await api("/auth/v1/user","PUT",{password:newPassword},fresh.access_token);
 if(result?.id!==who.id)throw Error("Password update not confirmed");
 let revoked=true;try{await api("/auth/v1/logout?scope=global","POST",undefined,fresh.access_token);}catch{revoked=false;}
 clear();$("username").value=username;
 say(revoked?"Password changed. Sign in again with your new password. Previously issued access tokens may remain valid until expiry.":"Password changed. Sign in again. Other sessions could not be confirmed as signed out.",revoked?"success":"warning","Password updated");
 }catch(err){
 if(attempted){
 try{if(fresh?.access_token)await api("/auth/v1/logout?scope=local","POST",undefined,fresh.access_token);}catch{}
 clear();$("username").value=username;say(tr("The change was not confirmed. Try signing in with your new password first. If needed, contact your school."),"warning");
 }else{
 try{if(fresh?.access_token)await api("/auth/v1/logout?scope=local","POST",undefined,fresh.access_token);}catch{}
 $("oldPassword").value="";$("newPassword").value="";$("confirmNewPassword").value="";securityMessage(tr("Unable to confirm your current password. Check it and try again."));
 }
 }finally{securityWorking=false;busy=false;$("savePassword").disabled=false;}
};
