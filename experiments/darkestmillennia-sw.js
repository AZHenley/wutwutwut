const prefix='millennia:'+self.registration.scope+':';
const version=prefix+'a0cdab89376cb0';
const files=[
  "darkestmillennia.html",
  "darkestmillennia/192.png",
  "darkestmillennia/512.png",
  "darkestmillennia/arena.js",
  "darkestmillennia/data.js",
  "darkestmillennia/game.js",
  "darkestmillennia/game.webmanifest",
  "darkestmillennia/mark.svg",
  "darkestmillennia/render.js",
  "darkestmillennia/shaders.js",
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
