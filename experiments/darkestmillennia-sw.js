const prefix='millennia:'+self.registration.scope+':';
const version=prefix+'26ff841c21e279';
const files=[
  "darkestmillennia.html",
  "darkestmillennia/192.png",
  "darkestmillennia/512.png",
  "darkestmillennia/age.webp",
  "darkestmillennia/arena.js",
  "darkestmillennia/data.js",
  "darkestmillennia/game.js",
  "darkestmillennia/game.webmanifest",
  "darkestmillennia/lords.webp",
  "darkestmillennia/mark.svg",
  "darkestmillennia/render.js",
  "darkestmillennia/spire.webp",
  "darkestmillennia/ui.css"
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
