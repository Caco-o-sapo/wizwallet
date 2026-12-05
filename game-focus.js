"use strict";
/* Shared game dialogs. Keep original state and actions in the game controllers. */
let gameResultKey=null,gameInfoReturn=null;
function gameInfo(title,build,trigger){
 const dialog=$("gameInfoDialog"),body=$("gameInfoBody");
 if(!dialog||document.querySelector("dialog[open]:not(#gameInfoDialog)"))return;
 gameInfoReturn=trigger??document.activeElement;$("gameInfoTitle").textContent=title;body.replaceChildren();build(body);
 if(!dialog.open)dialog.showModal();$("gameInfoClose").focus();
}
function closeGameInfo(){if($("gameInfoDialog").open)$("gameInfoDialog").close();}
$("gameInfoClose").onclick=closeGameInfo;
$("gameInfoDialog").addEventListener("close",()=>{if($("gameInfoDialog").open)return;if(gameInfoReturn?.isConnected&&!gameInfoReturn.hidden&&!document.querySelector("dialog[open]"))gameInfoReturn.focus();gameInfoReturn=null;});
function gameInfoButton(host,label,action,cls="quiet"){const b=el("button",label,cls);b.type="button";b.onclick=()=>{closeGameInfo();action();};host.append(b);}
function gameRules(mode){
 const daily=mode==="daily",mini=mode==="mini",memory=mini&&miniState?.mode==="scramble";
 gameInfo("How to play",body=>{
 const lines=mini?(memory?["Flip two cards to find an English word and its Portuguese meaning.","Find all matching pairs in as few moves as possible."]:["Tap words to build the example sentence.","Check your answer or show the example. Other word orders may also be valid."]):["Guess the five-letter English word in six tries.","✓ Green: correct letter and position. ↔ Yellow: correct letter, different position. × Gray: absent letter.",daily?"The same puzzle is available to all students until midnight in São Paulo. Guesses are saved. Solved results appear automatically under a random alias.":"Choose your book or difficulty. Use a hint or reveal the word when needed."];
 for(const line of lines)body.append(el("p",line));body.append(el("p","Practice does not change your WizDollars.","muted"));
 const pt=mini?(memory?"Encontre os pares em inglês e português.":"Organize as palavras para montar a frase de exemplo."):"Adivinhe a palavra em seis tentativas. Verde: posição correta. Amarelo: outra posição. Cinza: letra ausente.";
 body.append(ptGuide(pt));if(typeof help==="function")help();
 });
}
function showWordGameResult(daily=false){
 const state=daily?dailyState:wordState;if(!state?.done)return;const e=daily?state.answer:state.entry;
 gameInfo(state.won?"Well done!":"Round complete",body=>{
 body.append(createWally(state.won?"celebrate":"encourage","wally-result"),el("strong",e[0],"word-answer"),el("p",e[1],"word-translation"),el("p",e[2]),el("p",e[3],"word-example"),el("p",state.won?"Solved in "+state.rows.length+" of 6 tries.":"The answer is shown above.","muted"));
 if(daily&&Number.isFinite(state.elapsed_seconds))body.append(el("p","Time: "+rankDuration(state.elapsed_seconds),"muted"));
 const actions=el("div",undefined,"game-dialog-actions");
 if(daily)gameInfoButton(actions,"View leaderboard",()=>$("openDailyRanking").click(),"primary");else gameInfoButton(actions,"Play again",newWord,"primary");
 gameInfoButton(actions,daily?"Back to games":"Choose collection",()=>$(daily?"dailyExit":"wordExit").click());body.append(actions);
 });
}
function showMiniGameResult(){
 const s=miniState;if(!s)return;const memory=s.mode==="scramble";
 gameInfo("Round complete!",body=>{
 body.append(createWally("celebrate","wally-result"),el("p",memory?"All "+s.pairCount+" pairs found in "+s.moves+" moves!":s.score+" out of "+s.rounds.length+" matched the examples.","mini-result-score"));
 const actions=el("div",undefined,"game-dialog-actions");gameInfoButton(actions,"Play again",startMini,"primary");gameInfoButton(actions,"Back to games",exitMini);body.append(actions);
 });
}
$("wordHow").onclick=()=>gameRules("word");$("dailyHow").onclick=()=>gameRules("daily");$("miniHow").onclick=()=>gameRules("mini");
$("wordHintOpen").onclick=()=>{if(wordState&&!wordState.done)gameInfo("Hint",b=>b.append(el("p",wordState.entry[2])));};
$("dailyHint").onclick=()=>{if(!busy&&dailyState&&!dailyState.done&&typeof dailyState.hint==="string")gameInfo("Hint",b=>b.append(el("p",dailyState.hint)));};
$("wordRevealOpen").onclick=()=>{if(!wordState||wordState.done)return;gameInfo("Reveal the word?",b=>{b.append(el("p","This ends the current practice puzzle."));gameInfoButton(b,"Reveal word",()=>$("wordReveal").click(),"primary");});};
$("wordResultOpen").onclick=()=>showWordGameResult(false);$("dailyResultOpen").onclick=()=>showWordGameResult(true);$("miniResultOpen").onclick=showMiniGameResult;
function syncGameFocus(){
 const active=!$("playPage").hidden&&["wordGame","dailyGame","miniGame"].some(id=>!$(id).hidden);
 $("dashboard").classList.toggle("game-focused",active);
 const word=!$("wordGame").hidden&&wordState,daily=!$("dailyGame").hidden&&dailyState,mini=!$("miniGame").hidden&&miniState;
 $("wordHintOpen").hidden=!word||word.done;$("wordRevealOpen").hidden=!word||word.done;$("wordResultOpen").hidden=!word?.done;
 $("dailyHint").hidden=!daily||daily.done||typeof daily.hint!=="string";$("dailyResultOpen").hidden=!daily?.done;
 const miniDone=!!mini&&(mini.mode==="scramble"?mini.matched.size===mini.pairCount:!!mini.completed);
 $("miniResultOpen").hidden=!miniDone;
 const key=active?(word?.done?word:daily?.done?"daily:"+daily.day:miniDone?mini:null):null;
 if(key&&key!==gameResultKey&&!busy&&!document.querySelector("dialog[open]")){gameResultKey=key;if(word?.done)showWordGameResult();else if(daily?.done)showWordGameResult(true);else showMiniGameResult();}
 if(!key)gameResultKey=null;
}
const gameFocusObserver=new MutationObserver(()=>syncGameFocus());
for(const id of ["playPage","wordGame","dailyGame","miniGame","wordBoard","dailyBoard","miniActions"]){gameFocusObserver.observe($(id),{attributes:true,attributeFilter:["hidden"],childList:true,subtree:false});}
syncGameFocus();
