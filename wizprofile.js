"use strict";
const profileBooks=[{"id":"w2","label":"W2","color":"#1768B5","accent":"#155b9e","dark":"#a9d3ff"},{"id":"w4","label":"W4","color":"#087A59","accent":"#087051","dark":"#a6e7cd"},{"id":"w6","label":"W6","color":"#D96319","accent":"#a74409","dark":"#ffd4a8"},{"id":"w8","label":"W8","color":"#963D51","accent":"#87364b","dark":"#ffc4d2"},{"id":"w10","label":"W10","color":"#287F80","accent":"#216b6c","dark":"#a7e1df"},{"id":"w12","label":"W12","color":"#765078","accent":"#69456e","dark":"#e4c2eb"},{"id":"pre","label":"Pre-Teens","color":"#00838F","accent":"#006f79","dark":"#a1e8eb"},{"id":"t2","label":"Teens 2","color":"#A34385","accent":"#923873","dark":"#f8c7e6"},{"id":"t4","label":"Teens 4","color":"#197B9D","accent":"#176b89","dark":"#b4e4fa"},{"id":"t6","label":"Teens 6","color":"#32765D","accent":"#28684f","dark":"#b2e5cd"},{"id":"t8","label":"Teens 8","color":"#AC4E20","accent":"#99421b","dark":"#ffd0ad"}];
let bookDraft=null,bookSaving=false;
function findBook(id){return profileBooks.find(b=>b.id===id);}
function bookGrid(host,value,onSelect){
 host.replaceChildren();
 for(const [title,items] of [["Wizard",profileBooks.slice(0,6)],["Pre-Teens & Teens",profileBooks.slice(6)]]){
 const group=el("section",undefined,"profile-book-group"),grid=el("div",undefined,"profile-book-grid");
 group.append(el("h3",title));
 for(const b of items){const btn=el("button",undefined,"profile-book-option");btn.type="button";btn.dataset.book=b.id;btn.setAttribute("aria-pressed",String(value===b.id));const cover=el("span",b.label,"profile-book-cover");cover.dataset.book=b.id;btn.append(cover,el("span",b.label,"profile-book-label"));btn.onclick=()=>{if(!bookSaving){onSelect(b.id);}};grid.append(btn);}
 group.append(grid);host.append(group);
 }
 const standard=el("button","Not sure / Keep standard colors","quiet book-standard");standard.type="button";standard.dataset.book="none";standard.setAttribute("aria-pressed",String(!value));standard.onclick=()=>{if(!bookSaving)onSelect(null);};host.append(standard);
}
function selectBookButtons(host,value){for(const b of host.querySelectorAll("[data-book][aria-pressed]"))b.setAttribute("aria-pressed",String(b.dataset.book===(value??"none")));}
function applyBookTheme(){
 const b=profile?.role==="student"?findBook(profile.current_book):null;
 if(b)document.documentElement.dataset.book=b.id;else delete document.documentElement.dataset.book;
 $("bookSettings").hidden=profile?.role!=="student";
 $("bookSettingsLabel").textContent=b?.label??"Not selected · Standard colors";
 const existing=$("walletBookLabel");if(existing)existing.textContent=b?b.label+" · My current book":"Choose your current book";
 const badge=$("heroBookLabel");if(badge){badge.hidden=!b;badge.textContent=b?b.label+" · MY LEARNING JOURNEY":"";}
}
function suggestBookCollection(){
 const b=profile?.role==="student"?findBook(profile.current_book):null;
 if(!b)return;
 if(typeof wordState!=="undefined"&&wordState)return;
 const mode=b.id.startsWith("w")?"wizard":"teens",control=document.querySelector('input[name="playCollection"][value="'+mode+'"]'),field=$(mode==="wizard"?"wizardCollections":"teensCollections");
 const choice=[...field.querySelectorAll("input")].find(x=>x.value===b.id);
 if(control&&choice){control.checked=true;choice.checked=true;syncBookPack();}
}
function resetBookProfile(){
 delete document.documentElement.dataset.book;bookDraft=null;bookSaving=false;$("bookSettings").hidden=true;$("bookSettingsLabel").textContent="";$("bookChoices").replaceChildren();$("bookFeedback").textContent="";$("saveBook").disabled=false;
 if($("bookDialog").open)$("bookDialog").close();
 const badge=$("heroBookLabel");if(badge){badge.textContent="";badge.hidden=true;}
}
function openBookProfile(){
 if(busy||profile?.role!=="student"||document.querySelector("dialog[open]"))return;
 bookDraft=profile.current_book??null;bookGrid($("bookChoices"),bookDraft,id=>{bookDraft=id;selectBookButtons($("bookChoices"),id);});$("bookFeedback").textContent="";$("bookDialog").showModal();
}
$("changeBook").onclick=openBookProfile;$("bookClose").onclick=()=>{if(!bookSaving)$("bookDialog").close();};
$("bookDialog").addEventListener("cancel",e=>{if(bookSaving)e.preventDefault();});
$("bookDialog").addEventListener("close",()=>{bookDraft=null;$("bookChoices").replaceChildren();$("bookFeedback").textContent="";});
$("saveBook").onclick=async()=>{
 if(busy||bookSaving||profile?.role!=="student"||!$("bookDialog").open)return;
 const who=profile,choice=bookDraft;busy=bookSaving=true;$("saveBook").disabled=true;$("bookFeedback").textContent="Saving your preference…";
 try{const ok=await api("/rest/v1/rpc/wiz_set_book","POST",{p_book:choice});if(ok!==true||profile!==who)throw Error("Unconfirmed");profile.current_book=choice;applyBookTheme();suggestBookCollection();$("bookDialog").close();say("Book preference saved.","success");}
 catch(e){if(e.status===401)handle(e);else if(profile===who)$("bookFeedback").textContent="Unable to confirm the change. Try again.";}
 finally{busy=bookSaving=false;$("saveBook").disabled=false;}
};
function appendBookOverview(host){
 const b=findBook(profile?.current_book),button=el("button",undefined,"student-shortcut student-book-shortcut"),mark=el("span","▤","student-shortcut-icon"),copy=el("span",undefined,"student-shortcut-copy"),label=el("small",b?b.label:"Choose your current book");
 label.id="walletBookLabel";mark.setAttribute("aria-hidden","true");copy.append(el("strong","My book"),label,ptGuide("Escolha ou atualize seu livro atual.","small","pt-guide"));
 button.type="button";button.onclick=openBookProfile;button.append(mark,copy,el("span","→","student-shortcut-arrow"));host.append(button);
}
