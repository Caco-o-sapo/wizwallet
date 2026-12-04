"use strict";
// Retire the previous /pilot/ scoped service worker; the app is now at /.
self.addEventListener("install",e=>e.waitUntil(self.skipWaiting()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith("wizwallet-static-"))await caches.delete(key);await self.registration.unregister();})()));
