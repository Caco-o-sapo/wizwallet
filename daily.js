"use strict";
let dailyState=null,dailyPending=null,dailyDraft="",dailyHintOpen=false;
function dailyMessage(en="",pt=""){$("dailyFeedback").textContent=en;$("dailyFeedbackPT").textContent=pt;}
function resetDaily(){resetDailyRanking();dailyState=null;dailyPending=null;dailyDraft="";dailyHintOpen=false;$("dailyGame").hidden=true;$("dailyBoard").replaceChildren();$("dailyKeys").replaceChildren();$("dailyResult").replaceChildren();$("dailyResult").hidden=true;dailyMessage();}
function dailyDate(){return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).filter(x=>x.type!=="literal").reduce((obj,x)=>(obj[x.type]=x.value,obj),{});}
function localDailyDate(){const d=dailyDate();return d.year+"-"+d.month+"-"+d.day;}
function dailySnapshot(data){
 if(!data||typeof data.day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(data.day)||!Array.isArray(data.rows)||data.rows.length>6||!data.rows.every(x=>/^[A-Z]{5}$/.test(x.guess)&&Array.isArray(x.score)&&x.score.length===5&&x.score.every(n=>[0,1,2].includes(n)))||typeof data.done!=="boolean"||typeof data.won!=="boolean"||(data.done&&(!Array.isArray(data.answer)||data.answer.length!==4||!data.answer.every(x=>typeof x==="string"))))throw Error("Invalid puzzle response");
 if(dailyState?.day!==data.day)dailyHintOpen=false;dailyState=data;dailyDraft="";dailyPending=null;renderDaily();
}
function buildDailyKeys(){
 const host=$("dailyKeys");host.replaceChildren();
 for(const row of ["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"]){const line=el("div",undefined,"word-key-row"),keys=row==="ZXCVBNM"?["Enter",...row,"Backspace"]:[...row];for(const k of keys){const b=el("button",k==="Backspace"?"⌫":k==="Enter"?"Enter":k,"word-key");b.type="button";b.dataset.key=k;b.onclick=()=>dailyInput(k);line.append(b);}host.append(line);}
}
function renderDaily(){
 const s=dailyState;if(!s)return;
 $("dailyRound").textContent=s.day+" · "+s.rows.length+" of 6 tries";
 const host=$("dailyBoard"),seen={};host.replaceChildren();
 for(let i=0;i<6;i++){const row=el("div",undefined,"word-row");row.setAttribute("role","group");row.setAttribute("aria-label","Attempt "+(i+1));const saved=s.rows[i],letters=saved?saved.guess:i===s.rows.length&&!s.done?dailyDraft:"";for(let k=0;k<5;k++){const status=saved?saved.score[k]:null,c=el("div",undefined,"word-tile"+(status!==null?" "+wordLabels[status]:"")+(letters[k]?" filled":""));c.append(el("span",letters[k]??""));if(status!==null){c.append(el("small",wordSymbols[status],"word-marker"));seen[letters[k]]=Math.max(seen[letters[k]]??-1,status);}c.setAttribute("aria-label",letters[k]?letters[k]+(status!==null?", "+wordLabels[status]:""):"Empty");row.append(c);}host.append(row);}
 for(const b of $("dailyKeys").querySelectorAll("button")){const k=b.dataset.key,v=seen[k];b.className="word-key"+(v!==undefined?" "+wordLabels[v]:"")+(k.length>1?" word-key-wide":"");b.disabled=s.done||busy;b.setAttribute("aria-label",k==="Backspace"?"Delete letter":k==="Enter"?"Submit guess":k+(v!==undefined?", "+wordLabels[v]:""));}
 $("dailyKeys").hidden=s.done;
 const result=$("dailyResult");result.hidden=!s.done;result.replaceChildren();
 $("dailyRankingEntry").hidden=true;const hint=$("dailyHint"),hintText=$("dailyHintText");hint.hidden=s.done||typeof s.hint!=="string";hint.disabled=busy;hint.setAttribute("aria-expanded",String(dailyHintOpen&&!hint.hidden));hint.textContent=dailyHintOpen?"Hide hint":"Show hint";hintText.hidden=hint.hidden||!dailyHintOpen;hintText.textContent=hintText.hidden?"":s.hint;
 if(s.done){result.append(createWally(s.won?"celebrate":"encourage","wally-result"),el("h3",s.won?"Well done!":"Here's today's word"),el("strong",s.answer[0],"word-answer"),el("p",s.answer[1],"word-translation"),el("p",s.answer[2]),el("p",s.answer[3],"word-example"),el("p",s.won?"Solved in "+s.rows.length+" of 6 tries.":"You used all six tries.","muted"));}
}
async function openDaily(){
 if(busy||profile?.role!=="student")return;
 const who=profile;busy=true;$("dailyStart").disabled=true;$("dailyRefresh").disabled=true;$("dailyExit").disabled=true;
 try{
 const data=await api("/rest/v1/rpc/wiz_daily_start","POST",{});
 if(profile!==who)return;
 wordState=null;$("wordGame").hidden=true;$("practiceSetup").hidden=true;$("playHero").hidden=true;$("playLobby").hidden=true;$("dailyGame").hidden=false;buildDailyKeys();dailySnapshot(data);dailyMessage(data.done?"Today's puzzle is complete.":"Enter a five-letter word.",data.done?"Desafio de hoje concluído.":"Digite uma palavra de cinco letras.");help();
 }catch(e){if(e.status===401)handle(e);else if(profile===who){if($("dailyGame").hidden)say("Daily challenge could not be loaded. Please try again.","warning");else dailyMessage("Could not refresh saved progress. Try again.","Não foi possível atualizar o progresso. Tente novamente.");}}
 finally{busy=false;$("dailyStart").disabled=false;$("dailyRefresh").disabled=false;$("dailyExit").disabled=false;if(dailyState&&!$("dailyGame").hidden)renderDaily();}
}
$("dailyStart").onclick=openDaily;$("dailyRefresh").onclick=openDaily;
$("dailyExit").onclick=()=>{if(busy)return;resetDaily();$("practiceSetup").hidden=true;$("playHero").hidden=false;$("playLobby").hidden=false;$("dailyStart").focus();};
async function dailySubmit(){
 const s=dailyState;if(!s||s.done||busy||profile?.role!=="student")return;
 if(dailyDraft.length!==5){dailyMessage("Enter a five-letter word.","Digite cinco letras.");return;}
 if(!wizDictionary.has(dailyDraft)){dailyMessage("This word is not in our practice dictionary.","Esta palavra não está no dicionário.");return;}
 if(dailyPending&&dailyPending.guess!==dailyDraft){dailyMessage("Refresh saved progress before changing an unconfirmed guess.","Atualize o progresso antes de alterar um palpite não confirmado.");return;}
 let confirmed=false;const who=profile,request=dailyPending??{guess:dailyDraft,expected:s.rows.length,day:s.day,id:crypto.randomUUID()};dailyPending=request;busy=true;$("dailyRefresh").disabled=true;$("dailyExit").disabled=true;renderDaily();dailyMessage("Checking your guess…","Conferindo seu palpite…");
 try{
 const data=await api("/rest/v1/rpc/wiz_daily_guess","POST",{p_day:request.day,p_guess:request.guess,p_expected:request.expected,p_request:request.id});if(profile!==who)return;dailySnapshot(data);confirmed=true;dailyMessage(data.done?(data.won?"You found the word!":"All six tries used."):"Guess saved.",data.done?(data.won?"Você acertou!":"Você usou as seis tentativas."):"Palpite salvo.");
 }catch(e){if(e.status===401)handle(e);else if(profile===who){if(e.detail==="Day changed"||e.detail==="Game changed"){dailyMessage("The saved game changed. Refresh saved progress to continue.","A partida mudou. Atualize o progresso para continuar.");}else if(e.detail==="Unknown word"){dailyPending=null;dailyMessage("This word is not in the daily dictionary.","Esta palavra não está no dicionário diário.");}else dailyMessage("Guess not confirmed. Press Enter to retry the same guess or refresh saved progress.","Palpite não confirmado. Pressione Enter para repetir ou atualize o progresso.");}}
 finally{busy=false;$("dailyRefresh").disabled=false;$("dailyExit").disabled=false;if(dailyState&&!$("dailyGame").hidden){renderDaily();if(confirmed&&dailyState.rows.length>s.rows.length){practiceReveal("dailyBoard",dailyState.rows.length-1);if(dailyState.done)practiceEffect($("dailyResult"),"game-result-pop");}}}
}
function dailyInput(k){
 if(busy||profile?.role!=="student"||!dailyState||dailyState.done||$("dailyGame").hidden||$("playPage").hidden||document.querySelector("dialog[open]"))return;
 if(k==="Enter"){dailySubmit();return;}
 if(dailyPending){dailyMessage("Retry or refresh the unconfirmed guess first.","Repita ou atualize o palpite pendente.");return;}
 if(k==="Backspace")dailyDraft=dailyDraft.slice(0,-1);else if(/^[A-Z]$/.test(k)&&dailyDraft.length<5)dailyDraft+=k;dailyMessage();renderDaily();if(/^[A-Z]$/.test(k))practiceEffect($("dailyBoard").children[dailyState.rows.length]?.children[dailyDraft.length-1],"game-letter-pop");
}
document.addEventListener("keydown",e=>{if(!dailyState||dailyState.done||busy||$("dailyGame").hidden||$("playPage").hidden||profile?.role!=="student"||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.repeat||document.querySelector("dialog[open]")||e.target?.matches?.("input,select,textarea,[contenteditable=true]"))return;if(e.target?.matches?.("button")&&(e.key==="Enter"||e.key===" "))return;const k=e.key.length===1?e.key.toUpperCase():e.key;if(/^[A-Z]$/.test(k)||["Enter","Backspace"].includes(k)){e.preventDefault();dailyInput(k);}});

$("dailyHint").onclick=()=>{if(busy||!dailyState||dailyState.done||typeof dailyState.hint!=="string")return;dailyHintOpen=!dailyHintOpen;renderDaily();};
$("lobbyDailyRanking").onclick=$("quickDailyRanking").onclick=()=>$("openDailyRanking").click();
