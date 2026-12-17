const prefix='millennia:'+self.registration.scope+':';
const version=prefix+'521bc194fac146';
const files=[
  "darkestmillennia.html",
  "darkestmillennia/achievements.js",
  "darkestmillennia/arena.js",
  "darkestmillennia/campaign.js",
  "darkestmillennia/sounds.js",
  "darkestmillennia/game.js",
  "darkestmillennia/game.webmanifest",
  "darkestmillennia/ui.css",
  "darkestdaysplus/icon.svg",
  "darkestdaysplus/icon192.png",
  "darkestdaysplus/icon512.png",
  "darkestdaysplus/sprites.png",
  "darkestdaysplus/title.png"
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version)
    .then(cache=>cache.addAll(files.map(file=>new Request(file,{cache:'reload'}))))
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
