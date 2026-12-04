"use strict";
let wordState=null,wordLast={};
const wordLevels={beginner:"Beginner",intermediate:"Intermediate",advanced:"Advanced"};
const wordLabels=["absent","present","exact"],wordSymbols=["×","↔","✓"];
function resetWizPlay(){wordState=null;wordLast={};document.querySelector('input[name="playCollection"][value="general"]').checked=true;$("playLevel").querySelector('input[value="beginner"]').checked=true;for(const id of ["wizardCollections","teensCollections"])$(id).querySelector("input").checked=true;syncBookPack();$("playHero").hidden=false;$("playLobby").hidden=false;$("practiceSetup").hidden=true;$("wordGame").hidden=true;$("wordBoard").replaceChildren();$("wordKeys").replaceChildren();$("wordResult").replaceChildren();$("wordResult").hidden=true;wordFeedback("");$("wordHintText").textContent="";$("wordHintText").hidden=true;}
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
$("playStart").onclick=newWord;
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

function openPracticeSetup(){if(busy||profile?.role!=="student")return;resetDaily();$("playLobby").hidden=true;$("playHero").hidden=true;$("wordGame").hidden=true;$("practiceSetup").hidden=false;$("practiceBack").focus();}
$("practiceOpen").onclick=openPracticeSetup;
$("practiceBack").onclick=()=>{if(busy)return;$("practiceSetup").hidden=true;$("playLobby").hidden=false;$("playHero").hidden=false;$("practiceOpen").focus();};
