const prefix='darkestdaysplus:'+self.registration.scope+':';
const key=prefix+'86763c0afddd';
const files=[
  "darkestdaysplus.html",
  "darkestdaysplus/audio/10.mp3",
  "darkestdaysplus/audio/11.mp3",
  "darkestdaysplus/audio/12.mp3",
  "darkestdaysplus/audio/14.mp3",
  "darkestdaysplus/audio/15.mp3",
  "darkestdaysplus/audio/17.mp3",
  "darkestdaysplus/audio/18.mp3",
  "darkestdaysplus/audio/20.mp3",
  "darkestdaysplus/audio/21.mp3",
  "darkestdaysplus/audio/22.mp3",
  "darkestdaysplus/audio/23.mp3",
  "darkestdaysplus/audio/24.mp3",
  "darkestdaysplus/audio/25.mp3",
  "darkestdaysplus/audio/26.mp3",
  "darkestdaysplus/audio/27.mp3",
  "darkestdaysplus/audio/28.mp3",
  "darkestdaysplus/audio/3.mp3",
  "darkestdaysplus/audio/35.mp3",
  "darkestdaysplus/audio/36.mp3",
  "darkestdaysplus/audio/38.mp3",
  "darkestdaysplus/audio/4.mp3",
  "darkestdaysplus/audio/7.mp3",
  "darkestdaysplus/audio/8.mp3",
  "darkestdaysplus/audio/9.mp3",
  "darkestdaysplus/icon.svg",
  "darkestdaysplus/icon192.png",
  "darkestdaysplus/icon512.png",
  "darkestdaysplus/manifest.webmanifest",
  "darkestdaysplus/sprites.png",
  "darkestdaysplus/title.png"
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(key)
    .then(cache => cache.addAll(files.map(file => new Request(file,{cache:'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(k => k.startsWith(prefix) && k !== key)
    .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if(event.request.method==='GET') event.respondWith(caches.open(key)
    .then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)));
});
