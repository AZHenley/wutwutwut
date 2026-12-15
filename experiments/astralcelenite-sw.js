const prefix='astral:'+self.registration.scope+':';
const version=prefix+'1';
const files=['astralcelenite.html',...[
  'engine.js','game.js','style.css','sky.webp','vale.webp','wordmark.svg',
  'manifest.webmanifest','icon.svg','icon192.png','icon512.png'
].map(path=>'astralcelenite/'+path)];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version)
    .then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'}))))
    .then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys
    .filter(key=>key.startsWith(prefix)&&key!==version)
    .map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method==='GET')event.respondWith(caches.open(version)
    .then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)));
});
