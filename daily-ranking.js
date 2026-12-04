"use strict";
let dailyRankData=null;
function resetDailyRanking(){dailyRankData=null;$("dailyRankingEntry").hidden=true;$("dailyRankingRows").replaceChildren();$("dailyRankingShare").hidden=true;$("dailyRankingChoice").textContent="";$("dailyRankFeedback").textContent="";if($("dailyRankingDialog").open)$("dailyRankingDialog").close();}
function rankDuration(n){const t=Math.max(0,Number(n)||0);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0");}
function renderDailyRank(data){
 if(!data||!Array.isArray(data.rows)||typeof data.published!=="boolean"||typeof data.eligible!=="boolean")throw Error("Invalid results");
 dailyRankData=data;const host=$("dailyRankingRows");host.replaceChildren();
 if(data.day!==dailyState?.day){$("dailyRankingShare").hidden=true;host.append(el("p","A new daily challenge has started. Return to Games and open it.","muted"));return;}
 if(!data.rows.length)host.append(el("p","No shared results yet.","muted"));
 else {const table=el("table",undefined,"daily-rank-table"),head=el("thead"),header=el("tr");for(const t of ["Rank","Player","Tries","Time"]){const cell=el("th",t);cell.scope="col";header.append(cell);}head.append(header);table.append(head);const body=el("tbody");for(const row of data.rows){const tr=el("tr");if(row.mine)tr.className="rank-mine";tr.append(el("td",String(row.position)),el("td",row.alias+(row.mine?" (you)":"")),el("td",row.attempts+"/6"),el("td",rankDuration(row.seconds)));body.append(tr);}table.append(body);const wrap=el("div",undefined,"daily-rank-scroll");wrap.append(table);host.append(wrap);}
 if(data.published&&data.my_rank!=null)host.append(el("p","Your rank: "+data.my_rank+" · "+data.total+" shared results","muted"));
 $("dailyRankingShare").hidden=!data.eligible;
 $("dailyRankingChoice").textContent=data.published?"Your result is shared as "+data.my_alias+". You can remove it.":"Your result is private. Sharing is optional for today only.";
 $("dailyPublish").textContent=data.published?"Remove my result":"Share my result";
}
async function fetchDailyRanking(change=null){
 if(busy||profile?.role!=="student"||!dailyState?.done||!$("dailyRankingDialog").open)return;
 const who=profile;busy=true;$("dailyPublish").disabled=true;$("refreshDailyRanking").disabled=true;$("closeDailyRanking").disabled=true;$("dailyRankFeedback").textContent="Loading…";
 try{const result=change===null?await api("/rest/v1/rpc/wiz_daily_rankings","POST",{}):await api("/rest/v1/rpc/wiz_daily_publish","POST",{p_day:dailyState.day,p_share:change});if(profile!==who)return;renderDailyRank(result);$("dailyRankFeedback").textContent=change===null?"":change?"Your result is now shared.":"Your result has been removed.";}
 catch(e){if(e.status===401)handle(e);else if(profile===who){$("dailyRankingShare").hidden=true;$("dailyRankFeedback").textContent="Could not confirm results. Refresh to check the current status.";}}
 finally{busy=false;$("dailyPublish").disabled=false;$("refreshDailyRanking").disabled=false;$("closeDailyRanking").disabled=false;}
}
$("openDailyRanking").onclick=()=>{if(busy||profile?.role!=="student"||!dailyState?.done||$("dailyRankingDialog").open)return;$("dailyRankingRows").replaceChildren();$("dailyRankingShare").hidden=true;$("dailyRankFeedback").textContent="";$("dailyRankingDialog").showModal();fetchDailyRanking();};
$("closeDailyRanking").onclick=()=>{if(!busy)$("dailyRankingDialog").close();};
$("dailyRankingDialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});
$("refreshDailyRanking").onclick=()=>fetchDailyRanking();
$("dailyPublish").onclick=()=>{if(dailyRankData?.eligible&&dailyRankData.day===dailyState?.day)fetchDailyRanking(!dailyRankData.published);};
