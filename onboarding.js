"use strict";
let tourStep=0,tourAvatar=null,tourWorking=false,tourBook=null;
const tourSteps=[
 {k:"01 / GET STARTED",icon:"welcome",title:"Welcome to WizWallet!",desc:"Your English journey deserves to be celebrated. This is your school wallet for learning rewards.",pt:"Bem-vindo! Esta é a sua carteira de recompensas da escola."},
 {k:"02 / YOUR PROFILE",icon:"profile",title:"Make yourself at home.",desc:"Your profile belongs to you. Keep your password private and ask the school if you need help.",pt:"Seu perfil é individual. Nunca compartilhe sua senha."},
 {k:"03 / MAKE IT YOURS",icon:"avatar",title:"Choose your avatar.",desc:"Pick a character you like, or keep your current avatar. You can change it whenever you want.",pt:"Escolha um avatar, se quiser. Você poderá alterá-lo depois."},
 {k:"04 / MY BOOK",icon:"book",title:"Choose your current book.",desc:"Pick the book you are studying to personalize your wallet and suggest practice words. You can skip this or change it later.",pt:"Escolha seu livro para personalizar o site. Você pode deixar sem livro ou alterar depois."},
 {k:"05 / LEARN & EARN",icon:"rewards",title:"Meet your WizDollars!",desc:"Earn W$ for eligible learning activities. Your school decides the rewards. Use them at the physical school store.",pt:"Ganhe W$ por atividades de aprendizagem e use na lojinha da escola. Não é dinheiro real."},
 {k:"06 / YOU'RE READY",icon:"card",title:"Your journey starts here.",desc:"Check your wallet, view your history, and show your WizCard to school staff when you visit the store.",pt:"Consulte seu saldo, extrato e WizCard. Você pode rever este tour sempre que quiser."}
];
function resetOnboarding(){
 tourStep=0;tourAvatar=null;tourBook=null;tourWorking=false;$("replayOnboarding").hidden=true;
 $("onboardingArt").replaceChildren();$("onboardingExtra").replaceChildren();$("onboardingFeedback").textContent="";
 if($("onboardingDialog").open)$("onboardingDialog").close();
}
function currentTourAvatar(){return avatars.find(a=>a[0]===tourAvatar);}
function tourCoin(){return el("span","W$","onboard-coin");}
function tourAvatarIcon(){
 const a=currentTourAvatar(),x=el("span",a?a[1]:(profile?.display_name?.slice(0,1).toUpperCase()||"W$"),"onboard-avatar-preview");
 x.style.background=a?a[3]:"#dbeafe";return x;
}
function renderTour(){
 if(!profile||profile.role!=="student")return;
 const s=tourSteps[tourStep],art=$("onboardingArt"),extra=$("onboardingExtra");
 $("onboardingProgressLabel").textContent=s.k+" · "+(tourStep+1)+" of "+tourSteps.length;
 $("onboardingProgress").replaceChildren(...tourSteps.map((_,i)=>el("span",undefined,i<=tourStep?"active":"")));
 $("onboardingTitle").textContent=s.title;$("onboardingDescription").textContent=s.desc;$("onboardingPT").textContent=s.pt;
 art.replaceChildren();extra.replaceChildren();art.dataset.scene=s.icon;
 if(s.icon==="welcome"){const wallet=el("div",undefined,"onboard-mini-wallet");wallet.append(el("small","WIZWALLET"),tourCoin(),el("strong","YOUR PROGRESS PAYS OFF."));art.append(wallet);}
 if(s.icon==="profile"){art.append(tourAvatarIcon());const identity=el("div",undefined,"onboard-identity");identity.append(el("strong",profile.display_name),el("small","@"+profile.username));extra.append(identity);}
 if(s.icon==="avatar"){
 art.append(tourAvatarIcon());
 const grid=el("div",undefined,"avatar-options onboarding-avatars");
 for(const a of avatars){const b=el("button",undefined,"avatar-option");b.type="button";b.setAttribute("aria-pressed",String(tourAvatar===a[0]));const symbol=el("span",a[1],"avatar-symbol");symbol.style.background=a[3];symbol.setAttribute("aria-hidden","true");b.append(symbol,el("small",a[2]));b.onclick=()=>{if(tourWorking)return;tourAvatar=a[0];renderTour();gridFocus(a[0]);};b.dataset.avatar=a[0];grid.append(b);}
 extra.append(grid);
 const reset=el("button","Keep my current avatar","quiet onboard-keep");reset.type="button";reset.onclick=()=>{if(tourWorking)return;tourAvatar=profile.avatar??null;renderTour();$("onboardingExtra").querySelector(".onboard-keep")?.focus();};extra.append(reset);
 }
 if(s.icon==="book"){const b=findBook(tourBook);const cover=el("span",b?.label??"Aa","profile-book-cover tour-book-cover");cover.dataset.book=b?.id??"none";art.append(cover);bookGrid(extra,tourBook,id=>{if(tourWorking)return;tourBook=id;renderTour();for(const button of extra.querySelectorAll("button[data-book]"))if(button.dataset.book===(id??"none")){button.focus();break;}});}
 if(s.icon==="rewards"){
 art.append(tourCoin(),el("span","+" ,"onboard-plus"),tourCoin());
 const activities=el("div",undefined,"onboard-activities");
 for(const [icon,label] of [["✓","Homework"],["↻","Revision"],["▤","Book completed"],["★","Benchmark"]]){const row=el("div");row.append(el("span",icon),el("span",label));activities.append(row);}
 extra.append(activities,el("p","WizDollars are school reward points, not real money.","onboard-note"));
 }
 if(s.icon==="card"){const card=el("div",undefined,"onboard-mini-card");card.append(el("strong","WIZCARD"),tourAvatarIcon(),el("small","SCHOOL ID"));art.append(card);extra.append(el("p","Your card identifies your wallet. It cannot sign you in or authorize purchases.","onboard-note"));}
 $("onboardingBack").disabled=tourStep===0||tourWorking;
 $("onboardingNext").textContent=tourStep===tourSteps.length-1?"Open my wallet":"Continue";
 $("onboardingNext").disabled=tourWorking;$("onboardingSkip").disabled=tourWorking;
 $("onboardingFeedback").textContent="";help();
}
function gridFocus(id){for(const b of $("onboardingExtra").querySelectorAll("[data-avatar]"))if(b.dataset.avatar===id){b.focus();break;}}
function openTour(){
 if(busy||profile?.role!=="student"||document.querySelector("dialog[open]"))return;
 tourStep=0;tourAvatar=profile.avatar??null;tourBook=profile.current_book??null;renderTour();$("onboardingDialog").showModal();$("onboardingTitle").focus();
}
function maybeOnboard(){if(profile?.role==="student"&&!profile.onboarding_seen_at)openTour();}
$("replayOnboarding").onclick=openTour;
$("onboardingBack").onclick=()=>{if(tourWorking||tourStep===0)return;tourStep--;renderTour();$("onboardingTitle").focus();};
$("onboardingNext").onclick=()=>{if(tourWorking)return;if(tourStep<tourSteps.length-1){tourStep++;renderTour();$("onboardingTitle").focus();}else finishTour(false);};
$("onboardingSkip").onclick=()=>finishTour(true);
$("onboardingDialog").addEventListener("cancel",e=>{e.preventDefault();if(!tourWorking)finishTour(true);});
$("onboardingDialog").addEventListener("close",()=>{tourAvatar=null;$("onboardingArt").replaceChildren();$("onboardingExtra").replaceChildren();});
async function finishTour(skip){
 if(busy||tourWorking||profile?.role!=="student"||!$("onboardingDialog").open)return;
 tourWorking=true;busy=true;
 const who=profile,choice=skip?null:tourAvatar,bookChoice=tourBook;
 $("onboardingNext").disabled=true;$("onboardingBack").disabled=true;$("onboardingSkip").disabled=true;$("onboardingFeedback").textContent="Saving your preference…";
 try{
 const ok=await api("/rest/v1/rpc/wiz_finish_onboarding_book","POST",{p_avatar:choice,p_book:bookChoice,p_save_book:!skip});
 if(ok!==true||profile!==who)throw Error("Tour not saved");
 profile.onboarding_seen_at=profile.onboarding_seen_at||new Date().toISOString();
 if(choice)profile.avatar=choice;if(!skip)profile.current_book=bookChoice;renderOwnAvatar();applyBookTheme();suggestBookCollection();$("onboardingDialog").close();
 if(!skip)say("Your wallet is ready. You can replay the quick tour anytime.","success","Welcome!");
 }catch(e){
 if(e.status===401)handle(e);
 else if(profile===who&&$("onboardingDialog").open){$("onboardingDialog").close();say("The tour preference could not be saved. You can open the tour again from your profile.","warning");}
 }finally{tourWorking=false;busy=false;}
}
