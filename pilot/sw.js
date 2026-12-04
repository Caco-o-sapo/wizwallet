"use strict";
const CACHE="wizwallet-static-v0931-1";
const SHELL=["/pilot/offline.html","/pilot/pwa.css","/assets/icon.svg","/pilot/assets/app-192.png","/pilot/assets/app-512.png","/pilot/assets/app-maskable-512.png"];
const ALLOWED=new Set(SHELL);
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)));
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("wizwallet-static-")&&k!==CACHE)await caches.delete(k);await self.clients.claim();})());
});
self.addEventListener("message",event=>{if(event.data?.type==="SKIP_WAITING")self.skipWaiting();});
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||u.origin!==self.location.origin||req.headers.has("authorization")||req.headers.has("apikey"))return;
 if(req.mode==="navigate"&&u.pathname.startsWith("/pilot/")){
 event.respondWith(fetch(req).catch(async()=>await caches.match("/pilot/offline.html")||new Response("WizWallet requires internet.",{status:503,headers:{"Content-Type":"text/plain"}})));return;
 }
 if(u.search||!ALLOWED.has(u.pathname))return;
 event.respondWith((async()=>{try{const response=await fetch(req);if(response.ok){const cache=await caches.open(CACHE);await cache.put(req,response.clone());}return response;}catch(e){return await caches.match(req)||Response.error();}})());
});
