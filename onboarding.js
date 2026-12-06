"use strict";
let tourStep=0,tourAvatar=null,tourWorking=false,tourBook=null,tourMode="full",studentChecklistCache=null,studentChecklistUser=null,studentTutorialPending=null;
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
const quickTourSteps=[
 {k:"WELCOME",icon:"welcome",title:"Hi, I’m Wally!",desc:"Your school wallet keeps your WizDollars, rewards and English activities in one place.",pt:"Sua carteira escolar reúne seus WizDollars, recompensas e atividades de inglês."},
 {k:"WIZDOLLARS",icon:"rewards",title:"WizDollars are school points.",desc:"Earn W$ through eligible school activities and use them for rewards at your school’s physical store. They are not real money.",pt:"Ganhe W$ em atividades elegíveis e use os pontos nas recompensas da lojinha física da escola. Não são dinheiro de verdade."},
 {k:"YOUR WALLET",icon:"card",title:"You’re ready to explore!",desc:"Check your balance and activity history here, and open your WizCard when school staff asks for it. Keep your password private.",pt:"Consulte seu saldo e extrato aqui. Abra seu WizCard quando a equipe pedir e nunca compartilhe sua senha."}
];
function resetOnboarding(){
 tourStep=0;tourAvatar=null;tourBook=null;tourWorking=false;tourMode="full";studentChecklistCache=null;studentChecklistUser=null;$("replayOnboarding").hidden=true;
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
 const steps=tourMode==="quick"?quickTourSteps:tourSteps,s=steps[tourStep],art=$("onboardingArt"),extra=$("onboardingExtra");
 $("onboardingProgressLabel").textContent=s.k+" · "+(tourStep+1)+" / "+steps.length; $("onboardingProgress").style.setProperty("--tour-count",steps.length);
 $("onboardingProgress").replaceChildren(...steps.map((_,i)=>el("span",undefined,i<=tourStep?"active":"")));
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
 if(tourMode==="quick"){
  const preview=el("div",undefined,"onboard-reward-preview");preview.append(tourCoin(),el("strong","SCHOOL REWARD POINTS"));art.append(preview);
  extra.append(el("p","WizDollars are school reward points, not real money.","onboard-note"));
 }else{
  const activities=el("div",undefined,"onboard-activities");
  for(const [icon,label] of [["✓","Homework"],["↻","Revision"],["▤","Book completed"],["★","Benchmark"]]){const row=el("div");row.append(el("span",icon),el("span",label));activities.append(row);}
  extra.append(activities,el("p","WizDollars are school reward points, not real money.","onboard-note"));
 }
 }
 if(["store","play","talk"].includes(s.icon)){
 const info={store:{pose:"guide",label:"WIZSTORE",items:[["♡","Save favorites / Salve favoritos"],["W$","Spend at school / Use na escola"]],note:"No online purchases or reservations. / Não há compras online ou reservas."},play:{pose:"thinking",label:"WIZPLAY",items:[["Aa","WizWord & Daily"],["↔","WizMatch"],["▤","WizBuilder"]],note:"Practice is free and does not award W$. / Os jogos não dão W$."},talk:{pose:"encourage",label:"WIZTALK",items:[["?","Daily question / Pergunta diária"],["Aa","Portuguese help / Ajuda em português"],["♡","Positive reactions / Reações positivas"]],note:"Staff review answers before publication. Never share personal details. / A equipe revisa as respostas. Não compartilhe dados pessoais."}}[s.icon];
 const preview=el("div",undefined,"onboard-module-preview");preview.append(el("strong",info.label));for(const [symbol,label] of info.items){const line=el("div",undefined,"onboard-module-item");line.append(el("span",symbol),el("span",label));preview.append(line);}art.append(createWally(info.pose,"wally-tour"),preview);extra.append(el("p",info.note,"onboard-note"));
 }
 if(s.icon==="card"){const card=el("div",undefined,"onboard-mini-card");card.append(el("strong","WIZCARD"),tourAvatarIcon(),el("small","SCHOOL ID"));art.append(createWally("guide","wally-tour wally-tour-small"),card);if(tourMode==="quick")extra.append(el("p","Your balance and activity history are on this page. Keep your password private.","onboard-note"));else extra.append(el("p","Your card identifies your wallet. It cannot sign you in or authorize purchases. / Seu cartão identifica sua carteira, mas não autoriza compras nem acessos.","onboard-note"));}
 $("onboardingBack").disabled=tourStep===0||tourWorking;
 $("onboardingSkip").textContent=tourMode==="quick"?"Skip intro":"Skip tour";
 $("onboardingNext").textContent=tourStep===steps.length-1?(tourMode==="quick"?"Let’s go!":"Open my wallet"):"Continue →";
 $("onboardingNext").disabled=tourWorking;$("onboardingSkip").disabled=tourWorking;
 $("onboardingFeedback").textContent="";help();$("onboardingPT").hidden=false;if(typeof wizTourMotion==="function"&&$( "onboardingDialog").open)wizTourMotion();
}
function gridFocus(id){for(const b of $("onboardingExtra").querySelectorAll("[data-avatar]"))if(b.dataset.avatar===id){b.focus();break;}}
function openTour(){
 if(busy||profile?.role!=="student"||document.querySelector("dialog[open]"))return;
 tourMode="full";tourStep=0;tourAvatar=profile.avatar??null;tourBook=profile.current_book??null;renderTour();$("onboardingDialog").showModal();if(typeof wizTourMotion==="function")wizTourMotion();$("onboardingTitle").focus();
}
function openQuickOnboarding(){
 if(busy||profile?.role!=="student"||document.querySelector("dialog[open]"))return;
 tourMode="quick";tourStep=0;tourAvatar=profile.avatar??null;tourBook=profile.current_book??null;renderTour();$("onboardingDialog").showModal();if(typeof wizTourMotion==="function")wizTourMotion();$("onboardingTitle").focus();
}
function maybeOnboard(){
 if(profile?.role!=="student")return;
 let seen=false;try{seen=localStorage.getItem("wizwallet-onboarding-v2:"+profile.id)==="done";}catch{seen=!!profile.onboarding_seen_at;}
 if(!profile.onboarding_seen_at||!seen)openQuickOnboarding();
}
$("replayOnboarding").onclick=openTour;
$("closeStudentTutorials").onclick=()=>$("studentTutorialDialog").close();
$("studentTutorialDialog").addEventListener("click",event=>{if(event.target===$("studentTutorialDialog"))$("studentTutorialDialog").close();});
$("onboardingBack").onclick=()=>{if(tourWorking||tourStep===0)return;tourStep--;renderTour();$("onboardingTitle").focus();};
$("onboardingNext").onclick=()=>{if(tourWorking)return;const steps=tourMode==="quick"?quickTourSteps:tourSteps;if(tourStep<steps.length-1){tourStep++;renderTour();$("onboardingTitle").focus();}else if(tourMode==="quick")finishTour(true,"Your wallet is ready. Explore at your own pace.");else finishTour(false);};
$("onboardingSkip").onclick=()=>finishTour(true);
$("onboardingDialog").addEventListener("cancel",e=>{e.preventDefault();if(!tourWorking)finishTour(true);});
$("onboardingDialog").addEventListener("close",()=>{tourAvatar=null;$("onboardingArt").replaceChildren();$("onboardingExtra").replaceChildren();});
async function finishTour(skip,successMessage){
 if(busy||tourWorking||profile?.role!=="student"||!$("onboardingDialog").open)return;
 tourWorking=true;busy=true;
 const who=profile,choice=skip?null:tourAvatar,bookChoice=tourBook;
 $("onboardingNext").disabled=true;$("onboardingBack").disabled=true;$("onboardingSkip").disabled=true;$("onboardingFeedback").textContent="Saving your preference…";
 try{
 const ok=await api("/rest/v1/rpc/wiz_finish_onboarding_book","POST",{p_avatar:choice,p_book:bookChoice,p_save_book:!skip});
 if(ok!==true||profile!==who)throw Error("Tour not saved");
 profile.onboarding_seen_at=profile.onboarding_seen_at||new Date().toISOString();
 if(tourMode==="quick"){try{localStorage.setItem("wizwallet-onboarding-v2:"+who.id,"done");}catch{}}
 if(choice)profile.avatar=choice;if(!skip)profile.current_book=bookChoice;renderOwnAvatar();applyBookTheme();suggestBookCollection();$("onboardingDialog").close();
 if(successMessage)say(successMessage,"success","Welcome!");else if(!skip)say("Your wallet is ready. You can replay the full tour from Settings.","success","Welcome!");
 }catch(e){
 if(e.status===401)handle(e);
 else if(profile===who&&$("onboardingDialog").open){tourWorking=false;renderTour();$("onboardingFeedback").textContent="Could not save. Please try again. / Não foi possível salvar. Tente novamente.";}
 }finally{tourWorking=false;busy=false;}
}

function studentChecklistKey(){return "wizwallet-first-steps-v1:"+profile.id;}
function readStudentChecklist(){
 if(!profile?.id)return [];
 if(studentChecklistUser!==profile.id){studentChecklistUser=profile.id;studentChecklistCache=null;}
 if(studentChecklistCache)return studentChecklistCache.slice();
 try{const saved=JSON.parse(localStorage.getItem(studentChecklistKey())||"[]");studentChecklistCache=Array.isArray(saved)?["history","store","play"].filter(id=>saved.includes(id)):[];}
 catch{studentChecklistCache=[];}
 return studentChecklistCache.slice();
}
function updateStudentChecklist(done=readStudentChecklist()){
 const host=document.querySelector(".student-checklist-card");if(!host)return;
 const progress=host.querySelector("[data-checklist-progress]");if(progress)progress.textContent=done.length+"/3 completed";
 const fill=host.querySelector("[data-checklist-fill]");if(fill)fill.style.width=(done.length/3*100)+"%";
 const heading=host.querySelector("[data-checklist-heading]");if(heading)heading.textContent=done.length===3?"You’re all set!":"Explore at your own pace";
 for(const button of host.querySelectorAll("[data-checklist-task]")){
  const complete=done.includes(button.dataset.checklistTask);button.classList.toggle("is-done",complete);button.setAttribute("aria-pressed",String(complete));
  const status=button.querySelector(".student-checklist-status");if(status)status.textContent=complete?"✓":"→";
 }
}
function markStudentChecklistStep(page){
 if(profile?.role!=="student")return;
 const id=({history:"history",store:"store"})[page];if(!id)return;
 const done=readStudentChecklist();if(done.includes(id))return;
 done.push(id);studentChecklistCache=done;
 try{localStorage.setItem(studentChecklistKey(),JSON.stringify(done));}catch{}
 updateStudentChecklist(done);
}
const studentModuleTips={
 wallet:{title:"Your wallet & WizCard",body:"Your W$ balance is school reward points, not cash. Use Your activity in Explore WizWallet to review rewards and purchases, and open your WizCard when school staff asks.",pt:"Seu saldo W$ representa pontos da escola, não dinheiro. Use Atividade em Explore WizWallet para consultar recompensas e compras e abra seu WizCard quando a equipe pedir."},
 history:{title:"Your activity history",body:"See the rewards you earned and purchases made with your WizDollars. If something looks wrong, ask your school team.",pt:"Veja as recompensas recebidas e as compras feitas com seus WizDollars. Se algo parecer errado, fale com a equipe da escola."},
 store:{title:"WizStore: find your next reward",body:"Browse products and save favorites. Purchases happen in person at the school store.",pt:"Explore os produtos e salve seus favoritos. As compras acontecem presencialmente na lojinha."},
 play:{title:"WizPlay: practice English",body:"Try a quick vocabulary game. Playing is free and does not award W$.",pt:"Experimente um jogo rápido de vocabulário. Jogar é gratuito e não gera W$."},
 talk:{title:"WizTalk: join the conversation",body:"Answer the daily question in English. Staff review answers; never share personal details.",pt:"Responda à pergunta do dia em inglês. A equipe revisa as respostas; não compartilhe dados pessoais."}
};
const studentTutorialChoices=[
 {id:"quick",title:"Quick introduction",description:"A short refresher of the essentials.",pt:"Uma revisão rápida do essencial."},
 {id:"full",title:"Full onboarding tour",description:"All eight steps, including profile and learning preferences.",pt:"As oito etapas, incluindo perfil e preferências de aprendizagem."},
 {id:"wallet",title:"Your wallet & WizCard",description:"Understand your W$ balance and school card.",pt:"Entenda seu saldo W$ e seu cartão da escola."},
 {id:"history",title:"Activity history",description:"Review rewards and purchases in your statement.",pt:"Confira recompensas e compras no seu extrato."},
 {id:"store",title:"WizStore",description:"Browse rewards and save your favorites.",pt:"Explore as recompensas e salve seus favoritos."},
 {id:"play",title:"WizPlay",description:"Learn how to start an English practice game.",pt:"Veja como começar um jogo para praticar inglês."},
 {id:"talk",title:"WizTalk",description:"Learn how to join the daily English conversation.",pt:"Veja como participar da conversa diária em inglês."}
];
function openStudentTutorialLibrary(){
 if(busy||profile?.role!=="student"||document.querySelector("dialog[open]"))return;
 const list=$("studentTutorialList");list.replaceChildren();
 for(const item of studentTutorialChoices){
  const button=el("button",undefined,"student-tutorial-option"),copy=el("span",undefined,"student-tutorial-option-copy");
  copy.append(el("strong",item.title),el("small",item.description),ptGuide(item.pt,"small","pt-guide"));
  button.append(copy,el("span","→","student-tutorial-option-arrow"));button.type="button";button.onclick=()=>openStudentTutorial(item.id);list.append(button);
 }
 $("studentTutorialDialog").showModal();$("studentTutorialTitle").focus();
}
function openStudentTutorial(id){
 if(busy||profile?.role!=="student")return;
 if(id==="quick"||id==="full"){
  $("studentTutorialDialog").close();
  if(id==="quick")openQuickOnboarding();else openTour();
  return;
 }
 const tabs={wallet:"walletTab",history:"studentHistoryTab",store:"storeTab",play:"playTab",talk:"talkTab"};
 if(!tabs[id])return;
 try{localStorage.removeItem("wizwallet-module-tip-v1:"+profile.id+":"+id);}catch{}
 if(id==="wallet")studentTutorialPending="wallet";
 $("studentTutorialDialog").close();
 const tab=$(tabs[id]);
 if(!tab||tab.hidden){studentTutorialPending=null;return;}
 tab.click();
}
function showPendingStudentTutorial(module,host){
 if(studentTutorialPending!==module||!host)return;
 studentTutorialPending=null;showStudentModuleTip(module,host);
}
function showStudentModuleTip(module,host){
 const info=studentModuleTips[module];if(profile?.role!=="student"||!info||!host)return;
 const key="wizwallet-module-tip-v1:"+profile.id+":"+module;
 try{if(localStorage.getItem(key)==="dismissed")return;}catch{}
 if(host.querySelector('[data-module-tip="'+module+'"]'))return;
 const tip=el("section",undefined,"panel student-module-tip");tip.dataset.moduleTip=module;
 const art=el("div",undefined,"student-module-tip-art");art.append(createWally("guide","student-module-tip-wally"));
 const copy=el("div",undefined,"student-module-tip-copy");copy.append(el("strong",info.title),el("p",info.body,"muted"),ptGuide(info.pt));
 const close=el("button","Got it","quiet student-module-tip-close");close.type="button";close.onclick=()=>{try{localStorage.setItem(key,"dismissed");}catch{}tip.remove();};
 tip.append(art,copy,close);host.insertBefore(tip,host.firstChild);help();
}
function appendWalletTour(host){
 if(profile?.role!=="student")return;
 const section=el("section",undefined,"panel student-checklist-card spaced"),details=el("details",undefined,"student-checklist-details"),summary=el("summary",undefined,"student-checklist-summary"),art=el("div",undefined,"wallet-tour-mascot"),copy=el("div",undefined,"wallet-tour-copy student-checklist-copy");
 art.append(createWally("guide"));copy.append(el("span","WALLY’S FIRST STEPS","eyebrow"));
 const heading=el("h3","Explore at your own pace");heading.dataset.checklistHeading="true";copy.append(heading);
 const progressRow=el("div",undefined,"student-checklist-progress-row"),progress=el("small","0/3 completed","muted");progress.dataset.checklistProgress="true";
 const track=el("span",undefined,"student-checklist-progress"),fill=el("span",undefined,"student-checklist-progress-fill");fill.dataset.checklistFill="true";track.append(fill);progressRow.append(progress,track);copy.append(progressRow,ptGuide("Abra para ver seus primeiros passos.","small","pt-guide"));
 summary.append(art,copy);details.append(summary);
 const list=el("div",undefined,"student-checklist-list");
 const items=[
  {id:"history",title:"Check your activity history",action:"Open history",pt:"Confira seu extrato.",tab:"studentHistoryTab"},
  {id:"store",title:"Explore WizStore",action:"Open store",pt:"Explore a lojinha.",tab:"storeTab"},
  {id:"play",title:"Try a WizPlay game",action:"Play now",pt:"Experimente um jogo.",tab:"playTab"}
 ];
 for(const item of items){
  const button=el("button",undefined,"student-checklist-task");button.type="button";button.dataset.checklistTask=item.id;
  const status=el("span","→","student-checklist-status"),text=el("span",undefined,"student-checklist-task-copy");
  text.append(el("strong",item.title),el("small",item.action));button.append(status,text,ptGuide(item.pt,"small","pt-guide"));
  button.onclick=()=>{if(!busy)$(item.tab).click();};list.append(button);
 }
 details.append(list);
 const replay=el("button","See all tutorials","quiet student-checklist-replay");replay.type="button";replay.onclick=()=>openStudentTutorialLibrary();
 section.append(details,replay);host.append(section);updateStudentChecklist();
}
