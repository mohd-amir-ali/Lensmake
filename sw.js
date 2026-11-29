var CACHE_NAME = 'lensmake-public-development';
var BUILD_ASSETS = [];
var CORE_ASSETS = ['./app.html','./index.html','./manifest.json','./styles/app.css','./styles/platform.css','./scripts/web_platform.js','./data/lensmake_catalog.js','./data/asset-map.js','./scripts/commerce.js','./scripts/attachments.js','./scripts/app_controller.js','./Logo-Brandkit/icons/app-icon-192.png'];
var ASSETS=BUILD_ASSETS.length?BUILD_ASSETS:CORE_ASSETS;
var PUBLIC_PATHS=new Set(ASSETS.map(function(path){return new URL(path,self.registration.scope).pathname;}));
self.addEventListener('install',function(event){
 event.waitUntil(caches.open(CACHE_NAME).then(function(cache){return cache.addAll(ASSETS);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(event){
 event.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(key){return /^(lensmake-public-|lensmake-cache-)/.test(key)&&key!==CACHE_NAME;}).map(function(key){return caches.delete(key);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(event){
 var url=new URL(event.request.url),scope=new URL(self.registration.scope).pathname;
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 var navigation=event.request.mode==='navigate';
 if(!navigation&&!PUBLIC_PATHS.has(url.pathname))return;
 var relative=url.pathname.slice(scope.length);
 if(navigation&&!['','index.html','app.html'].includes(relative))return;
 var key=navigation?(relative==='app.html'?'./app.html':'./index.html'):event.request;
 event.respondWith(caches.open(CACHE_NAME).then(function(cache){return cache.match(key).then(function(cached){
  if(cached)return cached;
  return fetch(event.request).then(function(response){return response;}).catch(function(){return new Response('Unavailable offline',{status:503,statusText:'Offline'});});
 });}));
});
