/* Часы работают без интернета. При изменении файлов поменять номер версии. */
var C="fl-clock-2",N=["restorate","activize","omega","skin4ever","zellschutz","lutein","powercocktail","q10","gelenk","basics","beauty","proshape1"];
var F=["/clock/","/clock/clock.js?v=2","/clock/manifest.webmanifest","/clock/manifest.kk.webmanifest","/clock/icon-192.png"].concat(N.map(function(n){return"/img/clock/"+n+".webp"}));
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf("fl-clock-")===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
if(e.request.mode==="navigate"){if(u.pathname!=="/clock/")return;e.respondWith(fetch(e.request).catch(function(){return caches.match("/clock/")}));return}
e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}))});
