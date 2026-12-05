"use strict";
// Original vector mascot. Constant geometry, no user data or external dependencies.
const wallyPoses={
 welcome:{arms:"M88 127 Q62 150 40 123 L34 101 M232 127 Q253 150 271 134",hand:"wave",face:"open",mouth:"happy"},
 celebrate:{arms:"M88 127 Q60 108 40 73 M232 127 Q260 108 280 73",hand:"raised",face:"closed",mouth:"happy"},
 thinking:{arms:"M88 127 Q57 151 45 136 M232 127 Q246 151 196 155",hand:"thinking",face:"think",mouth:"think"},
 guide:{arms:"M88 127 Q62 150 40 132 M232 127 Q256 136 276 106",hand:"guide",face:"open",mouth:"smile"},
 encourage:{arms:"M88 127 Q62 150 40 132 M232 127 Q253 150 271 134",hand:"rest",face:"closed",mouth:"smile"},
 rest:{arms:"M88 127 Q62 150 40 132 M232 127 Q253 150 271 134",hand:"rest",face:"open",mouth:"smile"}
};
function createWally(pose="welcome",size=""){
 const p=Object.hasOwn(wallyPoses,pose)?wallyPoses[pose]:wallyPoses.welcome;
 const left=p.hand==="wave"?'<path d="M27 103 Q13 97 18 87 Q20 83 27 91 L21 74 Q20 67 26 68 L34 84 L35 65 Q38 59 43 65 L44 84 L52 74 Q59 71 60 78 L51 99 Q42 113 27 103Z"/>':p.hand==="raised"?'<ellipse cx="39" cy="69" rx="12" ry="14" transform="rotate(-25 39 69)"/>':'<ellipse cx="40" cy="132" rx="12" ry="14" transform="rotate(-30 40 132)"/>';
 const right=p.hand==="raised"?'<ellipse cx="280" cy="69" rx="12" ry="14" transform="rotate(25 280 69)"/>':p.hand==="thinking"?'<ellipse cx="194" cy="155" rx="12" ry="10"/>':p.hand==="guide"?'<path d="M270 115 Q262 109 269 100 L284 82 Q288 78 292 82 Q294 85 290 90 L282 100 Q298 97 299 105 Q296 117 285 121Z"/>':'<ellipse cx="275" cy="131" rx="12" ry="14" transform="rotate(35 275 131)"/>';
 const eyes=p.face==="closed"?'<path d="M111 120 Q123 105 135 120 M166 120 Q178 105 190 120" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>':[123,178].map(x=>'<ellipse cx="'+x+'" cy="120" rx="13" ry="16" fill="#fff"/><ellipse cx="'+(x+(p.face==="think"?5:3))+'" cy="'+(p.face==="think"?116:121)+'" rx="6" ry="10" fill="#142e4b"/><circle cx="'+(x+(p.face==="think"?7:5))+'" cy="'+(p.face==="think"?112:117)+'" r="2.5" fill="#fff"/>').join("");
 const mouth=p.mouth==="happy"?'<path d="M136 143 Q151 168 167 143Z" fill="#142e4b"/><path d="M140 144 H163 L160 150 H144Z" fill="#fff"/>':p.mouth==="think"?'<path d="M145 151 Q151 146 159 151" stroke="#142e4b" stroke-width="3" fill="none" stroke-linecap="round"/>':'<path d="M137 144 Q151 160 165 144" stroke="#142e4b" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
 const spark=(x,y,r)=>'<path d="M0 -'+r+' Q2 -2 '+r+' 0 Q2 2 0 '+r+' Q-2 2 -'+r+' 0 Q-2 -2 0 -'+r+'Z" transform="translate('+x+' '+y+')" fill="#eabf55"/>';
 const extras=pose==="thinking"?'<g transform="translate(255 14) rotate(12 18 18)"><rect width="36" height="36" rx="8" fill="#eabf55" stroke="#142e4b" stroke-width="2"/><text x="18" y="26" text-anchor="middle" font-size="24" font-weight="900" fill="#142e4b">?</text></g>':pose==="celebrate"?spark(54,35,15)+spark(265,24,14)+spark(285,160,10):pose==="guide"?spark(263,40,11)+spark(60,27,9):spark(62,44,13)+spark(266,58,10);
 const source='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 245"><ellipse cx="162" cy="222" rx="94" ry="9" fill="#8297ad" opacity=".15"/><g stroke="#142e4b" stroke-width="7" stroke-linecap="round" fill="none"><path d="'+p.arms+'"/><path d="M130 175 L121 209 M190 175 L199 209"/></g><g fill="#f4f7fb" stroke="#142e4b" stroke-width="3.5">'+left+right+'</g><g fill="#087da9" stroke="#142e4b" stroke-width="4"><path d="M123 201 Q107 198 96 209 Q90 220 107 221 H138 Q146 220 140 207Z"/><path d="M198 201 Q214 198 225 209 Q231 220 214 221 H183 Q175 220 181 207Z"/></g><path d="M98 215 H139 M183 215 H223" stroke="#f4f7fb" stroke-width="5" stroke-linecap="round"/><rect x="90" y="52" width="141" height="126" rx="22" fill="#142e4b" transform="rotate(-5 160 110)"/><g transform="rotate(-16 139 58)"><circle cx="139" cy="52" r="27" fill="#eabf55" stroke="#b98c30" stroke-width="4"/><circle cx="139" cy="52" r="20" fill="#f9d477" stroke="#ffeab2" stroke-width="2"/><text x="139" y="59" text-anchor="middle" font-size="19" font-weight="900" fill="#142e4b">W$</text></g><rect x="164" y="26" width="49" height="68" rx="7" fill="#e7f5fc" stroke="#142e4b" stroke-width="3" transform="rotate(13 188 60)"/><path d="M175 41 L199 47" stroke="#087da9" stroke-width="7" stroke-linecap="round"/><rect x="76" y="70" width="163" height="119" rx="21" fill="#142e4b"/><rect x="81" y="75" width="153" height="109" rx="17" fill="#205478"/><rect x="90" y="83" width="135" height="92" rx="13" stroke="#87b7ce" stroke-width="1.5" stroke-dasharray="4 5" fill="none" opacity=".7"/><rect x="213" y="112" width="38" height="31" rx="9" fill="#087da9" stroke="#142e4b" stroke-width="3"/><circle cx="233" cy="127" r="7" fill="#eabf55" stroke="#f9d477" stroke-width="2"/>'+eyes+'<ellipse cx="109" cy="142" rx="8" ry="4" fill="#e995a1" opacity=".75"/><ellipse cx="192" cy="142" rx="8" ry="4" fill="#e995a1" opacity=".75"/>'+mouth+extras+'</svg>';
 const parsed=new DOMParser().parseFromString(source,"image/svg+xml");
 const svg=document.importNode(parsed.documentElement,true);
 svg.setAttribute("class","wally-vector"+(size?" "+size:""));svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");svg.setAttribute("preserveAspectRatio","xMidYMid meet");svg.setAttribute("width","320");svg.setAttribute("height","245");
 svg.dataset.wallyPose=pose;
 return svg;
}
for(const host of document.querySelectorAll("[data-wally]")){
 const svg=createWally(host.dataset.wally);
 const sizes={"wally-slot-sm":76,"wally-slot-game":72,"wally-slot-hero":132,"wally-slot-profile":58,"wally-slot-lesson":80};
 const slot=Object.keys(sizes).find(k=>host.classList.contains(k));
 if(slot){svg.setAttribute("width",String(sizes[slot]));svg.setAttribute("height",String(Math.round(sizes[slot]*245/320)));}
 host.replaceChildren(svg);
}

/* Animate visible mascots once per visit, including dynamically rendered games. */
const wallyVisible=new WeakMap();
const wallyObserver=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{
 for(const entry of entries){const svg=entry.target;if(!entry.isIntersecting){wallyVisible.set(svg,false);continue;}if(wallyVisible.get(svg))continue;wallyVisible.set(svg,true);svg.classList.remove("wally-alive");requestAnimationFrame(()=>{if(svg.isConnected)svg.classList.add("wally-alive");});}
},{threshold:.35}):null;
function observeWally(root){if(root.nodeType!==1&&root.nodeType!==9)return;const nodes=root.matches?.(".wally-vector")?[root]:root.querySelectorAll(".wally-vector");for(const svg of nodes){if(!wallyVisible.has(svg)){wallyVisible.set(svg,false);wallyObserver?.observe(svg);}}}
observeWally(document);
new MutationObserver(records=>{for(const record of records){for(const node of record.removedNodes){if(node.nodeType!==1)continue;const svgs=node.matches(".wally-vector")?[node]:node.querySelectorAll(".wally-vector");for(const svg of svgs)if(!svg.isConnected){wallyObserver?.unobserve(svg);wallyVisible.delete(svg);}}for(const node of record.addedNodes)observeWally(node);}}).observe(document.body,{childList:true,subtree:true});
