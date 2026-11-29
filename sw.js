/* Lensmake V5. Cache only public application assets. */
var CACHE_NAME = 'lensmake-public-v7-1-0';
var BUILD_ASSETS = /* BUILD_ASSETS */ [];
var CORE_ASSETS = ['./app.html','./index.html','./manifest.json','./styles/app.css','./data/lensmake_catalog.js','./data/asset-map.js','./scripts/commerce.js','./scripts/attachments.js','./scripts/app_controller.js','./Logo-Brandkit/icons/app-icon-192.png'];
self.addEventListener('install',function(event){
  event.waitUntil(caches.open(CACHE_NAME).then(function(cache){return cache.addAll(BUILD_ASSETS.length?BUILD_ASSETS:CORE_ASSETS);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(event){
  event.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return (k.indexOf('lensmake-public-')===0||k.indexOf('lensmake-cache-')===0)&&k!==CACHE_NAME;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(event){
  var url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  var publicPaths=(BUILD_ASSETS.length?BUILD_ASSETS:CORE_ASSETS).map(function(path){return new URL(path,self.registration.scope).pathname;});
  var relativePath=url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if(publicPaths.indexOf(url.pathname)===-1&&!/^(Logo-Brandkit\/(logos|icons|partners|products|banners)\/|assets\/contact-lenses\/)/.test(relativePath)&&event.request.mode!=='navigate')return;
  if(!/\.(html|js|css|json|png|jpg|jpeg|webp|svg|ico)$/.test(url.pathname)&&event.request.mode!=='navigate')return;
  event.respondWith(caches.match(event.request).then(function(cached){
    if(cached)return cached;
    return fetch(event.request).then(function(response){
      if(response.ok&&response.type==='basic'){var copy=response.clone();event.waitUntil(caches.open(CACHE_NAME).then(function(cache){return cache.put(event.request,copy);}));}
      return response;
    }).catch(function(){if(event.request.mode==='navigate')return caches.match('./app.html');return new Response('Unavailable offline',{status:503,statusText:'Offline'});});
  }));
});
