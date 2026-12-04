"use strict";
const avatars=[
 ["owl","🦉","Owl","#dbeafe"],["fox","🦊","Fox","#ffedd5"],["cat","🐱","Cat","#fef3c7"],["dog","🐶","Dog","#e0e7ff"],
 ["panda","🐼","Panda","#dcfce7"],["rabbit","🐰","Rabbit","#fce7f3"],["rocket","🚀","Rocket","#dbeafe"],["star","⭐","Star","#fef3c7"],
 ["planet","🪐","Planet","#ede9fe"],["robot","🤖","Robot","#cffafe"],["frog","🐸","Frog","#dcfce7"],["penguin","🐧","Penguin","#e0f2fe"]
];
let avatarChoice=null;
function renderOwnAvatar(){
 const a=avatars.find(a=>a[0]===profile?.avatar),b=$("avatarButton");
 b.textContent=a?a[1]:"W$";b.style.background=a?a[3]:"";b.setAttribute("aria-label",tr(a?"Change your avatar":"Choose your avatar"));
 $("avatarLink").textContent=tr(a?"Change avatar":"Choose your avatar ✦");
}
function resetPersonalization(){
 avatarChoice=null;$("avatarOptions").replaceChildren();$("avatarFeedback").textContent="";$("revealedCode").textContent="";$("revealFeedback").textContent="";
 for(const id of ["avatarDialog","revealDialog"])if($(id).open)$(id).close();
}
function drawAvatars(){
 const host=$("avatarOptions");host.replaceChildren();
 for(const a of avatars){
 const b=el("button",undefined,"avatar-option");b.type="button";b.setAttribute("aria-pressed",String(avatarChoice===a[0]));
 const icon=el("span",a[1],"avatar-symbol");icon.style.background=a[3];icon.setAttribute("aria-hidden","true");b.append(icon,el("small",tr(a[2])));
 b.onclick=()=>{if(busy)return;avatarChoice=a[0];drawAvatars();};host.append(b);
 }$("avatarSave").disabled=!avatarChoice||busy;
}
function openAvatar(){
 if(busy||!profile)return;avatarChoice=profile.avatar??null;$("avatarFeedback").textContent="";drawAvatars();$("avatarDialog").showModal();
}
$("avatarButton").onclick=openAvatar;$("avatarLink").onclick=openAvatar;
$("avatarClose").onclick=()=>{if(!busy)$("avatarDialog").close();};
$("avatarDialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});
$("avatarSave").onclick=async()=>{
 if(busy||!profile||!avatarChoice)return;
 const chosen=avatarChoice,who=profile;busy=true;$("avatarSave").disabled=true;
 try{
 const result=await api("/rest/v1/rpc/wiz_set_avatar","POST",{p_avatar:chosen});
 if(result!==true||profile!==who)throw Error("Avatar not saved");
 profile.avatar=chosen;renderOwnAvatar();$("avatarDialog").close();say(tr("Your avatar has been updated."),"success");
 }catch(e){if(e.status===401)handle(e);else $("avatarFeedback").textContent=tr("Unable to save your avatar. Please try again.");}
 finally{busy=false;$("avatarSave").disabled=!avatarChoice;}
};
async function revealInvite(r){
 if(busy||profile?.role!=="admin"||!r.recoverable)return;
 busy=true;const who=profile; say(tr("Retrieving invitation…"));
 try{
 const code=await api("/rest/v1/rpc/wiz_reveal_invite","POST",{p_id:r.id});
 if(profile!==who)return;
 if(typeof code!=="string"||!/^[a-f0-9]{32}$/.test(code))throw Error("Invalid response");
 $("revealedCode").textContent=code;$("revealFeedback").textContent="";say();$("revealDialog").showModal();
 }catch(e){if(e.status===401)handle(e);else say(tr("This invitation can no longer be viewed. Refresh the list."),"error");}
 finally{busy=false;}
}
$("revealClose").onclick=()=>$("revealDialog").close();
$("revealDialog").addEventListener("close",()=>{$("revealedCode").textContent="";$("revealFeedback").textContent="";});
$("revealCopy").onclick=async()=>{
 const code=$("revealedCode").textContent;
 if(profile?.role!=="admin"||!$("revealDialog").open||!code)return;
 try{await navigator.clipboard.writeText(code);$("revealFeedback").textContent=tr("Copied. Share privately.");}
 catch{$("revealFeedback").textContent=tr("Clipboard unavailable. Select and copy the code manually.");}
};
