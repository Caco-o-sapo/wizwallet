"use strict";
// Presentation only: never delay navigation, data requests or user actions.
const wizMotionReduced=()=>document.documentElement.dataset.motion==="reduce"||matchMedia("(prefers-reduced-motion: reduce)").matches;
function wizMotionOnce(node,cls,delay=0){
 if(!node||wizMotionReduced())return;
 node.classList.remove(cls);
 node.style.setProperty("--wiz-delay",delay+"ms");
 void node.offsetWidth;
 node.classList.add(cls);
 const finish=e=>{if(e.target!==node)return;node.classList.remove(cls);node.style.removeProperty("--wiz-delay");node.removeEventListener("animationend",finish);node.removeEventListener("animationcancel",finish);};
 node.addEventListener("animationend",finish);node.addEventListener("animationcancel",finish);
}
function wizPageMotion(node){
 if(!node||wizMotionReduced()||node.hidden||document.getElementById("dashboard")?.hidden)return;
 wizMotionOnce(node,"wiz-page-enter");
 const mascot=node.querySelector(".wally-vector");if(mascot)wizMotionOnce(mascot,"wiz-wally-greet");
}
function wizHomeMotion(grid){if(!grid||wizMotionReduced())return;Array.from(grid.children).slice(0,6).forEach((node,i)=>wizMotionOnce(node,"wiz-tile-enter",i*30));}
function wizTourMotion(){const art=document.getElementById("onboardingArt");if(!art)return;wizMotionOnce(art,"wiz-tour-step");wizMotionOnce(art.querySelector(".wally-vector"),"wiz-wally-greet");}
