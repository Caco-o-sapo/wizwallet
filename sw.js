"use strict";
const CACHE="wizwallet-root-v01002-1";
const SHELL=["/offline.html","/pwa.css","/assets/icon.svg","/assets/app-192.png","/assets/app-512.png","/assets/app-maskable-512.png"];
const ALLOWED=new Set(SHELL);
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)));
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{for(const k of await caches.keys())if((k.startsWith("wizwallet-static-")||k.startsWith("wizwallet-root-"))&&k!==CACHE)await caches.delete(k);await self.clients.claim();})());
});
self.addEventListener("message",event=>{if(event.data?.type==="SKIP_WAITING")self.skipWaiting();});
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||u.origin!==self.location.origin||req.headers.has("authorization")||req.headers.has("apikey"))return;
 if(req.mode==="navigate"&&(u.pathname==="/"||u.pathname==="/index.html")){
 event.respondWith(fetch(req).catch(async()=>await caches.match("/offline.html")||new Response("WizWallet requires internet.",{status:503,headers:{"Content-Type":"text/plain"}})));return;
 }
 if(u.search||!ALLOWED.has(u.pathname))return;
 event.respondWith((async()=>{try{const response=await fetch(req);if(response.ok){const cache=await caches.open(CACHE);await cache.put(req,response.clone());}return response;}catch(e){return await caches.match(req)||Response.error();}})());
});

self.addEventListener("push",event=>{
 let payload={};try{payload=event.data?.json()||{};}catch{}
 const tag=typeof payload.tag==="string"&&/^wiztalk-\d{4}-\d{2}-\d{2}$/.test(payload.tag)?payload.tag:"wiztalk-daily";
 event.waitUntil(self.registration.showNotification("WizTalk",{body:"A new question is ready! / Nova pergunta do dia!",icon:"/assets/app-192.png",badge:"/assets/app-192.png",tag,renotify:false,data:{url:"/?open=wiztalk"}}));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 event.waitUntil((async()=>{const url=new URL("/?open=wiztalk",self.location.origin).href;const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});for(const client of windows){if(new URL(client.url).origin===self.location.origin){await client.focus();client.postMessage({type:"OPEN_WIZTALK"});return;}}await self.clients.openWindow(url);})());
});
