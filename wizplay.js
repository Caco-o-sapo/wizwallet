"use strict";
let wordState=null,wordLast={},practiceMode="word",miniState=null;
const wordLevels={beginner:"Beginner",intermediate:"Intermediate",advanced:"Advanced"};
const wordLabels=["absent","present","exact"],wordSymbols=["×","↔","✓"];
function resetWizPlay(){resetMini();practiceMode="word";wordState=null;wordLast={};document.querySelector('input[name="playCollection"][value="general"]').checked=true;$("playLevel").querySelector('input[value="beginner"]').checked=true;for(const id of ["wizardCollections","teensCollections"])$(id).querySelector("input").checked=true;syncBookPack();$("playHero").hidden=false;$("playLobby").hidden=false;$("practiceSetup").hidden=true;$("wordGame").hidden=true;$("wordBoard").replaceChildren();$("wordKeys").replaceChildren();$("wordResult").replaceChildren();$("wordResult").hidden=true;wordFeedback("");$("wordHintText").textContent="";$("wordHintText").hidden=true;}
function openWizPlay(){if(!busy&&profile?.role==="student")showPage("play");}
$("playTab").onclick=openWizPlay;
function newWord(){
 if(busy||profile?.role!=="student")return;
 resetDaily();
 const {pack,level,list}=selectedCollection();if(!list?.length)return;
 const options=list.filter(w=>w[0]!==wordLast[level]),entry=options[Math.floor(Math.random()*options.length)]??list[0];wordLast[level]=entry[0];
 wordState={level,label:pack?pack.label:wordLevels[level],entry,rows:[],draft:"",done:false,won:false,hint:false};
 $("playLobby").hidden=true;$("practiceSetup").hidden=true;$("playHero").hidden=true;$("wordGame").hidden=false;buildWordKeys();renderWord();wordFeedback("Enter five letters.","Digite cinco letras.");
}
$("playStart").onclick=()=>practiceMode==="word"?newWord():startMini();
$("wordExit").onclick=()=>{wordState=null; $("wordGame").hidden=true;$("playLobby").hidden=true;$("playHero").hidden=true;$("practiceSetup").hidden=false;$("wordResult").replaceChildren();$("wordBoard").replaceChildren();$("wordKeys").replaceChildren();$("wordHintText").textContent="";wordFeedback("");};
function buildWordKeys(){
 const host=$("wordKeys");host.replaceChildren();
 for(const row of ["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"]){
 const line=el("div",undefined,"word-key-row");
 const keys=row==="ZXCVBNM"?["Enter",...row,"Backspace"]:[...row];
 for(const k of keys){const b=el("button",k==="Backspace"?"⌫":k==="Enter"?"Enter":k,"word-key");b.type="button";b.dataset.key=k;b.setAttribute("aria-label",k==="Backspace"?"Delete letter":k==="Enter"?"Submit guess":k);b.onclick=()=>wordInput(k);line.append(b);}host.append(line);
 }
}
function renderWord(){
 if(!wordState)return;const s=wordState,host=$("wordBoard");host.replaceChildren();
 $("wordRound").textContent=s.label+" · "+s.rows.length+" of 6 tries";
 const seen={};
 for(let i=0;i<6;i++){
 const row=el("div",undefined,"word-row");row.setAttribute("role","group");row.setAttribute("aria-label","Attempt "+(i+1));const saved=s.rows[i],letters=saved?saved.guess:i===s.rows.length&&!s.done?s.draft:"";
 for(let k=0;k<5;k++){const status=saved?saved.score[k]:null,c=el("div",undefined,"word-tile"+(status!==null?" "+wordLabels[status]:"")+(letters[k]?" filled":""));c.append(el("span",letters[k]??""));if(status!==null){c.append(el("small",wordSymbols[status],"word-marker"));seen[letters[k]]=Math.max(seen[letters[k]]??-1,status);}c.setAttribute("aria-label",letters[k]?letters[k]+(status!==null?", "+wordLabels[status]:""):"Empty");row.append(c);}host.append(row);
 }
 for(const b of $("wordKeys").querySelectorAll("button")){const k=b.dataset.key,v=seen[k];b.className="word-key"+(v!==undefined?" "+wordLabels[v]:"")+(k.length>1?" word-key-wide":"");b.disabled=s.done;b.setAttribute("aria-label",k==="Backspace"?"Delete letter":k==="Enter"?"Submit guess":k+(v!==undefined?", "+wordLabels[v]:""));}
 $("wordKeys").hidden=s.done;$("wordActions").hidden=s.done;$("wordHintText").hidden=!s.hint||s.done;$("wordHintText").textContent=s.hint?s.entry[2]:"";$("wordHint").textContent=s.hint?"Hide hint":"Show hint";$("wordHint").setAttribute("aria-expanded",String(s.hint&&!s.done));
 $("wordResult").hidden=!s.done;
 if(s.done){const result=$("wordResult");result.replaceChildren(createWally(s.won?"celebrate":"encourage","wally-result"),el("h3",s.won?"Well done!":"Here's the word"),el("strong",s.entry[0],"word-answer"),el("p",s.entry[1],"word-translation"),el("p",s.entry[2]),el("p",s.entry[3],"word-example"));const next=el("button","Choose another puzzle","quiet");next.type="button";next.onclick=()=>$("wordExit").click();result.append(next);}else $("wordResult").replaceChildren();
}
function wordInput(k){
 const s=wordState;if(busy||profile?.role!=="student"||!s||s.done||$("playPage").hidden||document.querySelector("dialog[open]"))return;
 if(k==="Backspace"){s.draft=s.draft.slice(0,-1);wordFeedback("");renderWord();return;}
 if(k==="Enter"){
 if(s.draft.length!==5){wordFeedback("Enter a five-letter word.","Digite uma palavra de cinco letras.");return;}
 if(!wizDictionary.has(s.draft)){wordFeedback("This word is not in our practice dictionary. Try another word.","Esta palavra não está no dicionário do jogo. Tente outra.");return;}
 const score=scoreWord(s.draft,s.entry[0]);s.rows.push({guess:s.draft,score});s.won=s.draft===s.entry[0];s.done=s.won||s.rows.length===6;s.draft="";
 wordFeedback(s.done?(s.won?"You found the word.":"All six tries used."):"Guess "+s.rows.length+": "+score.map(x=>wordLabels[x]).join(", ")+".",s.done?(s.won?"Você acertou a palavra!":"Você usou as seis tentativas."):"Tentativa "+s.rows.length+": "+score.map(x=>["ausente","posição diferente","posição correta"][x]).join(", ")+".");
 renderWord();return;
 }
 if(/^[A-Z]$/.test(k)&&s.draft.length<5){s.draft+=k;wordFeedback("");renderWord();}
}
$("wordHint").onclick=()=>{if(wordState&&!wordState.done){wordState.hint=!wordState.hint;renderWord();}};
$("wordReveal").onclick=()=>{if(wordState&&!wordState.done){wordState.done=true;wordState.won=false;wordState.draft="";wordFeedback("Word revealed.","Resposta revelada.");renderWord();}};
document.addEventListener("keydown",e=>{
 if(!wordState||wordState.done||$("wordGame").hidden||$("playPage").hidden||profile?.role!=="student"||busy||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.repeat||document.querySelector("dialog[open]")||e.target?.matches?.("input,select,textarea,[contenteditable=true]"))return;
 if(e.target?.matches?.("button")&&(e.key==="Enter"||e.key===" "))return;
 const k=e.key.length===1?e.key.toUpperCase():e.key;if(/^[A-Z]$/.test(k)||["Enter","Backspace"].includes(k)){e.preventDefault();wordInput(k);}
});

$("playDictionaryCount").textContent=wizDictionary.size.toLocaleString("en-US")+" words";

function selectedCollection(){
 const mode=document.querySelector('input[name="playCollection"]:checked')?.value??"general";
 const field=mode==="wizard"?$("wizardCollections"):mode==="teens"?$("teensCollections"):$("playLevel");
 const choice=field.querySelector("input:checked")?.value;
 const pack=mode==="general"?null:wizBookPacks.find(p=>p.id===choice);
 const level=mode==="general"?choice:pack?.id;
 return {mode,pack,level,list:pack?pack.words:wizWords[level]};
}
function syncBookPack(){
 const {mode,pack,level,list}=selectedCollection();
 for(const [value,id] of [["general","playLevel"],["wizard","wizardCollections"],["teens","teensCollections"]]){$(id).hidden=mode!==value;$(id).disabled=mode!==value;}
 $("playPackTitle").textContent=pack?pack.label+" Collection":"General English · "+(wordLevels[level]??"");
 $("playPackDescription").textContent=pack?pack.desc+". Book-inspired practice, not an official glossary.":({beginner:"Everyday words",intermediate:"Common vocabulary",advanced:"More challenging words"}[level]??"Choose a difficulty.");
 $("playPackCount").textContent=(list?.length??0)+" words";
 $("playStart").disabled=!list?.length;
}
for(const control of document.querySelectorAll('.play-pack-picker input[type="radio"]'))control.addEventListener("change",syncBookPack);
syncBookPack();

function wordFeedback(en,pt=""){ $("wordFeedback").textContent=en; $("wordFeedbackPT").textContent=pt; }

function openPracticeSetup(mode="word"){if(busy||profile?.role!=="student")return;resetDaily();resetMini();practiceMode=mode;$("practiceTitle").textContent=mode==="scramble"?"WizScramble":mode==="quiz"?"WizQuiz":"WizWord · Free Practice";$("playLobby").hidden=true;$("playHero").hidden=true;$("wordGame").hidden=true;$("practiceSetup").hidden=false;$("practiceBack").focus();}
$("practiceOpen").onclick=()=>openPracticeSetup("word");
$("scrambleOpen").onclick=()=>openPracticeSetup("scramble");
$("quizOpen").onclick=()=>openPracticeSetup("quiz");
$("practiceBack").onclick=()=>{if(busy)return;$("practiceSetup").hidden=true;$("playLobby").hidden=false;$("playHero").hidden=false;$("practiceOpen").focus();};

function miniShuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function miniScramble(word){let letters=miniShuffle([...word]);for(let i=0;i<8&&letters.join("")===word;i++)letters=miniShuffle([...word]);if(letters.join("")===word){const j=letters.findIndex(c=>c!==letters[0]);if(j>0)[letters[0],letters[j]]=[letters[j],letters[0]];}return letters;}
function resetMini(){miniState=null;$("miniGame").hidden=true;for(const id of ["miniQuestion","miniChoices","miniActions"])$(id).replaceChildren();$("miniFeedback").textContent="";}
function miniButton(label,action,cls="quiet"){const b=el("button",label,cls);b.type="button";b.onclick=action;return b;}
function miniGuard(){return !!miniState&&!busy&&profile?.role==="student"&&!$("miniGame").hidden&&!$("playPage").hidden;}
function startMini(){
 if(busy||profile?.role!=="student")return;
 const {pack,level,list}=selectedCollection();const pool=[...new Map((list??[]).filter(e=>Array.isArray(e)&&e.length>=4&&typeof e[0]==="string"&&/^[A-Z]{5}$/.test(e[0])&&typeof e[2]==="string").map(e=>[e[0],e])).values()];
 if(pool.length<4){say("This collection needs at least four words.","warning");return;}
 resetDaily();wordState=null;$("wordGame").hidden=true;
 miniState={mode:practiceMode,pool,rounds:miniShuffle(pool).slice(0,10),label:pack?.label??wordLevels[level],index:0,score:0,answered:false,chosen:[],letters:[],options:[]};
 $("miniTitle").textContent=practiceMode==="scramble"?"WizScramble":"WizQuiz";$("playLobby").hidden=true;$("playHero").hidden=true;$("practiceSetup").hidden=true;$("miniGame").hidden=false;prepareMini();
}
function prepareMini(){const s=miniState,e=s.rounds[s.index];s.answered=false;s.chosen=[];s.letters=miniScramble(e[0]);s.options=miniShuffle([e,...miniShuffle(s.pool.filter(x=>x[0]!==e[0]&&x[2]!==e[2])).slice(0,3)]);$("miniFeedback").textContent="";renderMini();}
function renderMini(){
 const s=miniState,e=s.rounds[s.index],question=$("miniQuestion"),choices=$("miniChoices"),actions=$("miniActions");
 question.replaceChildren();choices.replaceChildren();actions.replaceChildren();
 $("miniRound").textContent=s.label+" · Round "+(s.index+1)+" / "+s.rounds.length;
 $("miniProgress").max=s.rounds.length;$("miniProgress").value=s.index+(s.answered?1:0);$("miniScore").textContent=s.score+" / "+s.rounds.length+" correct";
 question.append(el("h2",s.mode==="quiz"?"Which word matches this definition?":"Put the letters in the correct order."),el("p",e[2],"mini-clue"));
 if(s.mode==="scramble"){
  const draft=el("div",undefined,"mini-letter-row");draft.setAttribute("aria-label","Your answer");
  for(let i=0;i<e[0].length;i++){const tile=miniButton(s.chosen[i]===undefined?"·":s.letters[s.chosen[i]],()=>{if(miniGuard()&&!s.answered){s.chosen.splice(i,1);renderMini();}},"mini-letter");tile.disabled=s.answered||s.chosen[i]===undefined;tile.setAttribute("aria-label",s.chosen[i]===undefined?"Empty slot":"Remove "+s.letters[s.chosen[i]]);draft.append(tile);}question.append(draft);
  const letters=el("div",undefined,"mini-letter-row");for(const [i,c] of s.letters.entries()){const btn=miniButton(c,()=>{if(miniGuard()&&!s.answered&&!s.chosen.includes(i)){s.chosen.push(i);renderMini();}},"mini-letter");btn.disabled=s.answered||s.chosen.includes(i);letters.append(btn);}choices.append(letters);
  if(!s.answered){const check=miniButton("Check answer",()=>finishMini(s.chosen.map(i=>s.letters[i]).join("")),"primary");check.disabled=s.chosen.length!==e[0].length;actions.append(miniButton("Clear",()=>{if(miniGuard()){s.chosen=[];renderMini();}}),check,miniButton("Skip",()=>finishMini("")));}
 }else{
  for(const option of s.options){const btn=miniButton(option[0],()=>finishMini(option[0]),"mini-option");btn.disabled=s.answered;if(s.answered&&option[0]===e[0])btn.classList.add("mini-correct");if(s.answered&&option[0]===s.answer&&s.answer!==e[0])btn.classList.add("mini-incorrect");choices.append(btn);}
 }
 if(s.answered){question.append(el("p",e[0]+" · "+e[1],"mini-translation"),el("p",e[3],"mini-example"));actions.append(miniButton(s.index+1===s.rounds.length?"See results":"Next question →",()=>{if(!miniGuard())return;if(s.index+1===s.rounds.length)miniResults();else{s.index++;prepareMini();}},"primary"));}
}
function finishMini(answer){if(!miniGuard()||miniState.answered)return;const s=miniState,e=s.rounds[s.index];if(s.mode==="scramble"&&answer&&answer.length!==e[0].length)return;s.answer=answer;s.answered=true;const correct=answer===e[0];if(correct)s.score++;renderMini();$("miniFeedback").textContent=correct?"✓ Correct! / Certo!":"The answer is "+e[0]+". / A resposta é "+e[0]+".";}
function miniResults(){const s=miniState;if(!miniGuard())return;$("miniQuestion").replaceChildren(createWally(s.score>=s.rounds.length/2?"celebrate":"encourage","wally-result"),el("h2","Round complete!"),el("p",s.score+" out of "+s.rounds.length+" correct.","mini-result-score"),el("p","Practice again to improve your score. No WizDollars are awarded.","muted"));$("miniChoices").replaceChildren();$("miniFeedback").textContent="";$("miniActions").replaceChildren(miniButton("Play again",startMini,"primary"),miniButton("Choose another collection",()=>openPracticeSetup(s.mode)),miniButton("Back to games",exitMini));}
function exitMini(){if(busy)return;resetMini();$("practiceSetup").hidden=true;$("playHero").hidden=false;$("playLobby").hidden=false;$("practiceOpen").focus();}
$("miniExit").onclick=exitMini;
