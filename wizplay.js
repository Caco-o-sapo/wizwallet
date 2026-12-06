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
 const entry=practiceDraw(list,"word:"+level,1)[0];
 if(typeof markStudentChecklistStep==="function")markStudentChecklistStep("play");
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
 renderWord();practiceReveal("wordBoard",s.rows.length-1);if(s.done)practiceEffect($("wordResult"),"game-result-pop");return;
 }
 if(/^[A-Z]$/.test(k)&&s.draft.length<5){s.draft+=k;wordFeedback("");renderWord();practiceEffect($("wordBoard").children[s.rows.length]?.children[s.draft.length-1],"game-letter-pop");}
}
$("wordHint").onclick=()=>{if(wordState&&!wordState.done){wordState.hint=!wordState.hint;renderWord();}};
$("wordReveal").onclick=()=>{if(wordState&&!wordState.done){wordState.done=true;wordState.won=false;wordState.draft="";wordFeedback("Word revealed.","Resposta revelada.");renderWord();}};
document.addEventListener("keydown",e=>{
 if(!wordState||wordState.done||$("wordGame").hidden||$("playPage").hidden||profile?.role!=="student"||busy||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.repeat||document.querySelector("dialog[open]")||e.target?.matches?.("input,select,textarea,[contenteditable=true]"))return;
 if(e.target?.matches?.("button")&&(e.key==="Enter"||e.key===" "))return;
 const k=e.key.length===1?e.key.toUpperCase():e.key;if(/^[A-Z]$/.test(k)||["Enter","Backspace"].includes(k)){e.preventDefault();wordInput(k);}
});

$("playDictionaryCount").textContent=wizDictionary.size.toLocaleString("en-US")+" words";

function practicePool(level,pack=null){
 const base=pack?pack.words:wizWords[level];const extra=typeof wizExtraPractice!=="undefined"?wizExtraPractice[level]??[]:[];
 const pool=[...new Map([...(practiceMode==="word"?[]:extra),...(base??[])].filter(e=>Array.isArray(e)&&e.length>=4&&e.every(x=>typeof x==="string")).map(e=>[e[0],e])).values()];
 if(practiceMode==="word")return pool.filter(e=>/^[A-Z]{5}$/.test(e[0]));
 if(practiceMode==="scramble")return pool.filter((e,i,a)=>a.findIndex(x=>x[1].trim().toLowerCase()===e[1].trim().toLowerCase())===i);
 return pool.filter((e,i,a)=>e[3].trim().split(/\s+/).length>=4&&a.findIndex(x=>x[3]===e[3])===i);
}
function practiceCountLabel(list){return list.length+(practiceMode==="word"?" words":practiceMode==="quiz"?" sentences":" pairs");}
function selectedCollection(){
 const mode=document.querySelector('input[name="playCollection"]:checked')?.value??"general";
 const field=mode==="wizard"?$("wizardCollections"):mode==="teens"?$("teensCollections"):$("playLevel");
 const choice=field.querySelector("input:checked")?.value;
 const pack=mode==="general"?null:wizBookPacks.find(p=>p.id===choice);
 const level=mode==="general"?choice:pack?.id;
 return {mode,pack,level,list:practicePool(level,pack)};
}
function syncBookPack(){
 const {mode,pack,level,list}=selectedCollection();
 for(const [value,id] of [["general","playLevel"],["wizard","wizardCollections"],["teens","teensCollections"]]){$(id).hidden=mode!==value;$(id).disabled=mode!==value;}
 $("playPackTitle").textContent=pack?pack.label+" Collection":"General English · "+(wordLevels[level]??"");
 $("playPackDescription").textContent=pack?pack.desc+". Book-inspired practice, not an official glossary.":({beginner:"Everyday words",intermediate:"Common vocabulary",advanced:"More challenging words"}[level]??"Choose a difficulty.");
 $("playPackCount").textContent=practiceCountLabel(list);
 for(const card of document.querySelectorAll(".collection-card")){const id=card.querySelector("input")?.value,p=wizBookPacks.find(x=>x.id===id),label=card.querySelector(".collection-meta small");if(p&&label)label.textContent=practiceCountLabel(practicePool(id,p));}
 $("playPackCount").title=practiceMode==="word"?"Five-letter answer pool":practiceMode==="quiz"?"Available sentence examples":"Available English–Portuguese pairs";
 $("playStart").disabled=list.length<(practiceMode==="word"?1:4);
 $("playStart").firstElementChild.textContent=practiceMode==="scramble"?"Start matching":practiceMode==="quiz"?"Start building":"Start puzzle";
 $("practiceSetup").dataset.collection=mode;
 $("practiceSetup").dataset.game=practiceMode;
}
for(const control of document.querySelectorAll('.play-pack-picker input[type="radio"]'))control.addEventListener("change",syncBookPack);
syncBookPack();

function wordFeedback(en,pt=""){ $("wordFeedback").textContent=en; $("wordFeedbackPT").textContent=pt; }

function openPracticeSetup(mode="word"){if(busy||profile?.role!=="student")return;resetDaily();resetMini();practiceMode=mode;$("practiceTitle").textContent=mode==="scramble"?"WizMatch":mode==="quiz"?"WizBuilder":"WizWord · Free Practice";$("playLobby").hidden=true;$("playHero").hidden=true;$("wordGame").hidden=true;$("practiceSetup").hidden=false;syncBookPack();$("practiceBack").focus();}
$("practiceOpen").onclick=()=>openPracticeSetup("word");
$("scrambleOpen").onclick=()=>openPracticeSetup("scramble");
$("quizOpen").onclick=()=>openPracticeSetup("quiz");
$("practiceBack").onclick=()=>{if(busy)return;$("practiceSetup").hidden=true;$("playLobby").hidden=false;$("playHero").hidden=false;$("practiceOpen").focus();};

function miniShuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

function resetMini(){if(miniState?.timer)clearTimeout(miniState.timer);miniState=null;$("miniGame").hidden=true;for(const id of ["miniQuestion","miniChoices","miniActions"])$(id).replaceChildren();$("miniChoices").className="mini-choices";$("miniFeedback").textContent="";}
function miniButton(label,action,cls="quiet"){const b=el("button",label,cls);b.type="button";b.onclick=action;return b;}
function miniGuard(){return !!miniState&&!busy&&profile?.role==="student"&&!$("miniGame").hidden&&!$("playPage").hidden;}
function startMini(){
 if(busy||profile?.role!=="student")return;
 const {pack,level,list}=selectedCollection();
 const pool=[...new Map((list??[]).filter(e=>Array.isArray(e)&&e.length>=4&&e.every(x=>typeof x==="string")).map(e=>[e[0],e])).values()];
 const memory=practiceMode==="scramble";
 const unique=pool.filter((e,i,a)=>a.findIndex(x=>x[1].trim().toLowerCase()===e[1].trim().toLowerCase())===i);
 const sentences=pool.filter((e,i,a)=>e[3].trim().split(/\s+/).length>=4&&a.findIndex(x=>x[3]===e[3])===i);
 if((memory?unique:sentences).length<4){say("Choose a collection with more practice items.","warning");return;}
 if(typeof markStudentChecklistStep==="function")markStudentChecklistStep("play");
 resetMini();resetDaily();wordState=null;$("wordGame").hidden=true;
 const pairs=memory?practiceDraw(unique,"match:"+level,level==="beginner"?4:6):[];
 miniState={mode:practiceMode,label:pack?.label??wordLevels[level],rounds:memory?[]:practiceDraw(sentences,"builder:"+level,8),index:0,score:0,answered:false,chosen:[],moves:0,matched:new Set(),open:[],locked:false,timer:null,cards:miniShuffle(pairs.flatMap((e,i)=>[{pair:i,text:e[0],lang:"EN"},{pair:i,text:e[1],lang:"PT"}])),pairCount:pairs.length};
 $("miniTitle").textContent=memory?"WizMatch":"WizBuilder";$("playLobby").hidden=true;$("playHero").hidden=true;$("practiceSetup").hidden=true;$("miniGame").hidden=false;
 if(memory)renderMemory();else prepareSentence();
 $("miniExit").focus();
}
function renderMemory(){
 const s=miniState,q=$("miniQuestion"),board=$("miniChoices"),actions=$("miniActions");
 q.replaceChildren(el("h2","Find the matching pairs"),el("p","Flip one English card and its Portuguese meaning.","muted"));
 $("miniRound").textContent=s.label+" · Memory match";$("miniProgress").max=s.pairCount;$("miniProgress").value=s.matched.size;$("miniScore").textContent=s.matched.size+" / "+s.pairCount+" pairs · "+s.moves+" moves";
 board.className="mini-choices memory-board";board.replaceChildren();actions.replaceChildren();
 s.cards.forEach((c,i)=>{const matched=s.matched.has(c.pair),open=s.open.includes(i),revealed=matched||open;const b=miniButton(undefined,()=>flipMemory(i),"memory-card");b.classList.toggle("revealed",revealed);b.classList.toggle("matched",matched);b.setAttribute("aria-label",revealed?c.lang+": "+c.text+(matched?", matched":""):"Hidden card "+(i+1));b.setAttribute("aria-disabled",String(matched||open||s.locked));b.append(el("span",revealed?c.lang:"W","memory-card-label"),el("strong",revealed?c.text:"?", "memory-card-text"));if(matched)b.append(el("span","✓","memory-check"));board.append(b);});
 if(s.matched.size===s.pairCount){$("miniFeedback").textContent="All pairs found in "+s.moves+" moves!";actions.append(miniButton("Play again",startMini,"primary"),miniButton("Back to games",exitMini));}
}
function flipMemory(i){
 if(!miniGuard())return;const s=miniState,c=s.cards[i];if(s.locked||s.matched.has(c.pair)||s.open.includes(i))return;
 s.open.push(i);if(s.open.length===1){renderMemory();practiceEffect($("miniChoices").children[i],"game-card-flip");$("miniChoices").children[i]?.focus();return;}
 s.moves++;const [a,b]=s.open.map(n=>s.cards[n]);if(a.pair===b.pair){s.matched.add(a.pair);s.open=[];$("miniFeedback").textContent="✓ Match found!";renderMemory();for(const [n,card] of s.cards.entries())if(card.pair===a.pair)practiceEffect($("miniChoices").children[n],"game-match-pop");if(s.matched.size===s.pairCount)practiceEffect($("miniActions"),"game-result-pop");$("miniChoices").children[i]?.focus();return;}
 s.locked=true;$("miniFeedback").textContent="Not a match. Try again.";renderMemory();for(const n of s.open)practiceEffect($("miniChoices").children[n],"game-try-again");$("miniChoices").children[i]?.focus();s.timer=setTimeout(()=>{if(miniState!==s)return;s.open=[];s.locked=false;s.timer=null;const focus=$("miniChoices").contains(document.activeElement);renderMemory();if(focus)$("miniChoices").children[i]?.focus();},1100);
}
function prepareSentence(){
 const s=miniState,e=s.rounds[s.index];s.answered=false;s.chosen=[];s.expected=e[3].trim().split(/\s+/);s.tiles=miniShuffle(s.expected.map((word,id)=>({word,id})));if(s.tiles.map(x=>x.word).join(" ")===s.expected.join(" "))s.tiles.push(s.tiles.shift());$("miniFeedback").textContent="";renderSentence();
}
function renderSentence(){
 const s=miniState,e=s.rounds[s.index],q=$("miniQuestion"),board=$("miniChoices"),actions=$("miniActions");
 q.replaceChildren(el("h2","Build the sentence"),el("p","Use the words to create a complete English sentence. Vocabulary: "+e[0]+" · "+e[1],"muted"));
 $("miniRound").textContent=s.label+" · Sentence "+(s.index+1)+" / "+s.rounds.length;$("miniProgress").max=s.rounds.length;$("miniProgress").value=s.index+(s.answered?1:0);$("miniScore").textContent=s.score+" / "+s.rounds.length+" correct";
 const draft=el("div",undefined,"sentence-draft");draft.setAttribute("aria-label","Your sentence");if(!s.chosen.length)draft.append(el("span","Tap words below to begin.","muted"));
 s.chosen.forEach((id,pos)=>{const t=s.tiles.find(x=>x.id===id);const b=miniButton(t.word,()=>{if(miniGuard()&&!s.answered){s.chosen.splice(pos,1);renderSentence();$("miniChoices").querySelector("button:not(:disabled)")?.focus();}},"sentence-token");b.disabled=s.answered;draft.append(b);});q.append(draft);
 board.className="mini-choices sentence-bank";board.replaceChildren();actions.replaceChildren();
 s.tiles.forEach(t=>{const b=miniButton(t.word,()=>{if(miniGuard()&&!s.answered&&!s.chosen.includes(t.id)){s.chosen.push(t.id);renderSentence();practiceEffect($("miniQuestion").querySelector(".sentence-draft")?.lastElementChild,"game-letter-pop");($("miniChoices").querySelector("button:not(:disabled)")||$("miniActions").querySelector(".primary"))?.focus();}},"sentence-token");b.disabled=s.answered||s.chosen.includes(t.id);board.append(b);});
 if(!s.answered){const check=miniButton("Check sentence",()=>finishSentence(false),"primary");check.disabled=s.chosen.length!==s.tiles.length;actions.append(miniButton("Clear",()=>{if(miniGuard()){s.chosen=[];renderSentence();}}),check,miniButton("Show example",()=>finishSentence(true)));}
 else{q.append(el("p",e[3],"mini-translation"));actions.append(miniButton(s.index+1===s.rounds.length?"See results":"Next sentence →",()=>{if(!miniGuard())return;if(s.index+1===s.rounds.length)miniResults();else{s.index++;prepareSentence();$("miniChoices").querySelector("button")?.focus();}},"primary"));}
}
function finishSentence(reveal){if(!miniGuard()||miniState.answered)return;const s=miniState;if(!reveal&&s.chosen.length!==s.tiles.length)return;const answer=s.chosen.map(id=>s.tiles.find(x=>x.id===id).word).join(" "),correct=!reveal&&answer===s.expected.join(" ");s.answered=true;if(correct)s.score++;renderSentence();practiceEffect($("miniQuestion").querySelector(".sentence-draft"),correct?"game-match-pop":"game-try-again");$("miniFeedback").textContent=correct?"✓ Correct!":reveal?"Here is the example sentence.":"Compare your sentence with this example. Other word orders may also be valid.";$("miniActions").querySelector("button")?.focus();}
function miniResults(){const s=miniState;if(!miniGuard())return;s.completed=true;$("miniQuestion").replaceChildren(createWally(s.score>=s.rounds.length/2?"celebrate":"encourage","wally-result"),el("h2","Round complete!"),el("p",s.score+" out of "+s.rounds.length+" matched the examples.","mini-result-score"));$("miniChoices").replaceChildren();$("miniFeedback").textContent="";$("miniActions").replaceChildren(miniButton("Play again",startMini,"primary"),miniButton("Choose another collection",()=>openPracticeSetup(s.mode)),miniButton("Back to games",exitMini));practiceEffect($("miniQuestion"),"game-result-pop");$("miniActions").querySelector("button")?.focus();}
function exitMini(){if(busy)return;resetMini();$("practiceSetup").hidden=true;$("playHero").hidden=false;$("playLobby").hidden=false;$("practiceOpen").focus();}
$("miniExit").onclick=exitMini;

/* A shuffled cycle per collection and game; no repeat until the pool is exhausted. */
const practiceCycles=new Map();
function practiceDraw(pool,key,count){
 const id=(profile?.id??"local")+":"+key,byWord=new Map(pool.map(e=>[e[0],e]));let seen;
 try{const stored=localStorage.getItem("wizplay-cycle:"+id);if(stored!==null)seen=JSON.parse(stored);}catch{}
 if(!Array.isArray(seen))seen=practiceCycles.get(id)||[];
 seen=seen.filter(x=>byWord.has(x));const picks=[];
 while(picks.length<Math.min(count,byWord.size)){
 let available=pool.filter(e=>!seen.includes(e[0])&&!picks.some(p=>p[0]===e[0]));
 if(!available.length){seen=[];available=pool.filter(e=>!picks.some(p=>p[0]===e[0]));}
 if(!available.length)break;
 const item=available[Math.floor(Math.random()*available.length)];picks.push(item);seen.push(item[0]);
 }
 practiceCycles.set(id,seen);try{localStorage.setItem("wizplay-cycle:"+id,JSON.stringify(seen));}catch{}return picks;
}
function practiceEffect(node,cls,delay=0){if(!node||typeof wizMotionOnce!=="function")return;wizMotionOnce(node,cls,delay);}
function practiceReveal(id,index){const row=$(id).children[index];if(row)Array.from(row.children).forEach((tile,i)=>practiceEffect(tile,"game-tile-reveal",i*55));}
