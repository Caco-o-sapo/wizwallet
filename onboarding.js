"use strict";
let tourStep=0,tourAvatar=null,tourWorking=false,tourBook=null;
const tourSteps=[
 {k:"WELCOME",icon:"welcome",title:"Hi, I’m Wally!",desc:"Welcome to WizWallet! I’ll show you how to earn rewards, practice English and make this space yours.",pt:"Oi, eu sou o Wally! Vou te mostrar como ganhar recompensas, praticar inglês e personalizar seu espaço."},
 {k:"YOUR PROFILE",icon:"avatar",title:"Make it yours.",desc:"Choose your avatar, or keep your current one. You can change it later in Settings.",pt:"Escolha seu avatar ou mantenha o atual. Você pode alterá-lo nas configurações."},
 {k:"YOUR ENGLISH JOURNEY",icon:"book",title:"Which book are you studying?",desc:"Your book helps personalize the app and suggest English practice. This is optional.",pt:"Seu livro ajuda a personalizar o aplicativo e sugerir atividades de inglês. A escolha é opcional."},
 {k:"LEARN & EARN",icon:"rewards",title:"Meet your WizDollars!",desc:"Earn W$ through eligible school activities. Your school decides the rewards; check your balance and history in Wallet.",pt:"Ganhe W$ pelas atividades elegíveis da escola. Consulte seu saldo e extrato na carteira."},
 {k:"YOUR SCHOOL STORE",icon:"store",title:"Find something to aim for.",desc:"Explore WizStore, save your favorite products and spend your WizDollars at the physical school store.",pt:"Explore a WizStore, salve produtos favoritos e use seus WizDollars na lojinha física."},
 {k:"PRACTICE ENGLISH",icon:"play",title:"Play, practice, repeat.",desc:"Discover words, match vocabulary and build sentences with WizPlay. Try the shared daily word challenge!",pt:"Descubra palavras, combine vocabulário e monte frases no WizPlay. Experimente também o desafio diário."},
 {k:"LET’S TALK",icon:"talk",title:"One question. Many voices.",desc:"Answer the daily question in English, use Portuguese learning help and react to approved community answers.",pt:"Responda à pergunta diária em inglês, use a ajuda em português e reaja às respostas aprovadas pela equipe."},
 {k:"READY TO GO",icon:"card",title:"Your adventure starts here!",desc:"Open your WizCard directly from Wallet and show it only to school staff. Keep your password private. You can replay this tour from Settings.",pt:"Abra seu WizCard pela carteira e mostre apenas à equipe. Proteja sua senha. Você pode rever este tour nas configurações."}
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
 $("onboardingProgressLabel").textContent=s.k+" · "+(tourStep+1)+" / "+tourSteps.length; $("onboardingProgress").style.setProperty("--tour-count",tourSteps.length);
 $("onboardingProgress").replaceChildren(...tourSteps.map((_,i)=>el("span",undefined,i<=tourStep?"active":"")));
 $("onboardingTitle").textContent=s.title;$("onboardingDescription").textContent=s.desc;$("onboardingPT").textContent=s.pt;
 art.replaceChildren();extra.replaceChildren();art.dataset.scene=s.icon;
 if(s.icon==="welcome"){art.append(createWally("welcome","wally-tour"));}
 if(s.icon==="profile"){art.append(tourAvatarIcon());const identity=el("div",undefined,"onboard-identity");identity.append(el("strong",profile.display_name),el("small","@"+profile.username));extra.append(identity);}
 if(s.icon==="avatar"){
 art.append(createWally("guide","wally-tour wally-tour-small"),tourAvatarIcon());
 const grid=el("div",undefined,"avatar-options onboarding-avatars");
 for(const a of avatars){const b=el("button",undefined,"avatar-option");b.type="button";b.setAttribute("aria-pressed",String(tourAvatar===a[0]));const symbol=el("span",a[1],"avatar-symbol");symbol.style.background=a[3];symbol.setAttribute("aria-hidden","true");b.append(symbol,el("small",a[2]));b.onclick=()=>{if(tourWorking)return;tourAvatar=a[0];renderTour();gridFocus(a[0]);};b.dataset.avatar=a[0];grid.append(b);}
 extra.append(grid);
 const reset=el("button","Keep my current avatar","quiet onboard-keep");reset.type="button";reset.onclick=()=>{if(tourWorking)return;tourAvatar=profile.avatar??null;renderTour();$("onboardingExtra").querySelector(".onboard-keep")?.focus();};extra.append(reset);
 }
 if(s.icon==="book"){const b=findBook(tourBook);const cover=el("span",b?.label??"Aa","profile-book-cover tour-book-cover");cover.dataset.book=b?.id??"none";art.append(createWally("thinking","wally-tour wally-tour-small"),cover);bookGrid(extra,tourBook,id=>{if(tourWorking)return;tourBook=id;renderTour();for(const button of extra.querySelectorAll("button[data-book]"))if(button.dataset.book===(id??"none")){button.focus();break;}});}
 if(s.icon==="rewards"){
 art.append(createWally("celebrate","wally-tour"));
 const activities=el("div",undefined,"onboard-activities");
 for(const [icon,label] of [["✓","Homework"],["↻","Revision"],["▤","Book completed"],["★","Benchmark"]]){const row=el("div");row.append(el("span",icon),el("span",label));activities.append(row);}
 extra.append(activities,el("p","WizDollars are school reward points, not real money.","onboard-note"));
 }
 if(["store","play","talk"].includes(s.icon)){
 const info={store:{pose:"guide",label:"WIZSTORE",items:[["♡","Save favorites / Salve favoritos"],["W$","Spend at school / Use na escola"]],note:"No online purchases or reservations. / Não há compras online ou reservas."},play:{pose:"thinking",label:"WIZPLAY",items:[["Aa","WizWord & Daily"],["↔","WizMatch"],["▤","WizBuilder"]],note:"Practice is free and does not award W$. / Os jogos não dão W$."},talk:{pose:"encourage",label:"WIZTALK",items:[["?","Daily question / Pergunta diária"],["Aa","Portuguese help / Ajuda em português"],["♡","Positive reactions / Reações positivas"]],note:"Staff review answers before publication. Never share personal details. / A equipe revisa as respostas. Não compartilhe dados pessoais."}}[s.icon];
 const preview=el("div",undefined,"onboard-module-preview");preview.append(el("strong",info.label));for(const [symbol,label] of info.items){const line=el("div",undefined,"onboard-module-item");line.append(el("span",symbol),el("span",label));preview.append(line);}art.append(createWally(info.pose,"wally-tour"),preview);extra.append(el("p",info.note,"onboard-note"));
 }
 if(s.icon==="card"){const card=el("div",undefined,"onboard-mini-card");card.append(el("strong","WIZCARD"),tourAvatarIcon(),el("small","SCHOOL ID"));art.append(createWally("guide","wally-tour wally-tour-small"),card);extra.append(el("p","Your card identifies your wallet. It cannot sign you in or authorize purchases. / Seu cartão identifica sua carteira, mas não autoriza compras nem acessos.","onboard-note"));}
 $("onboardingBack").disabled=tourStep===0||tourWorking;
 $("onboardingNext").textContent=tourStep===tourSteps.length-1?"Open my wallet":"Continue →";
 $("onboardingNext").disabled=tourWorking;$("onboardingSkip").disabled=tourWorking;
 $("onboardingFeedback").textContent="";help();$("onboardingPT").hidden=false;if(typeof wizTourMotion==="function"&&$( "onboardingDialog").open)wizTourMotion();
}
function gridFocus(id){for(const b of $("onboardingExtra").querySelectorAll("[data-avatar]"))if(b.dataset.avatar===id){b.focus();break;}}
function openTour(){
 if(busy||profile?.role!=="student"||document.querySelector("dialog[open]"))return;
 tourStep=0;tourAvatar=profile.avatar??null;tourBook=profile.current_book??null;renderTour();$("onboardingDialog").showModal();if(typeof wizTourMotion==="function")wizTourMotion();$("onboardingTitle").focus();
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
 else if(profile===who&&$("onboardingDialog").open){tourWorking=false;renderTour();$("onboardingFeedback").textContent="Could not save. Please try again. / Não foi possível salvar. Tente novamente.";}
 }finally{tourWorking=false;busy=false;}
}

function appendWalletTour(host){if(profile?.role!=="student")return;const section=el("section",undefined,"panel wallet-tour-card spaced"),art=el("div",undefined,"wallet-tour-mascot"),copy=el("div",undefined,"wallet-tour-copy");art.append(createWally("guide"));copy.append(el("span","WALLY'S GUIDE","eyebrow"),el("h3","Need a quick tour?"),el("p","Explore WizWallet again whenever you like.","muted"),ptGuide("Reveja o tutorial inicial quando quiser."));const button=el("button","Replay welcome tour","quiet");button.type="button";button.setAttribute("aria-haspopup","dialog");button.setAttribute("aria-controls","onboardingDialog");button.onclick=()=>openTour();copy.append(button);section.append(art,copy);host.append(section);}
