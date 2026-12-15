const prefix = 'celenite:' + self.registration.scope + ':';
const version = prefix + '1';
const files = [
  'etherealcelenite.html', 'etherealcelenite/manifest.webmanifest',
  'etherealcelenite/title.png', 'etherealcelenite/background.jpg', 'etherealcelenite/tiles.png',
  'etherealcelenite/bomb1.png', 'etherealcelenite/bomb2.png', 'etherealcelenite/bomb3.png',
  'etherealcelenite/icon.svg', 'etherealcelenite/icon192.png', 'etherealcelenite/icon512.png',
  ...['music','rotate','level','rise','beam','line','blast','pop','impact']
    .map(name => 'etherealcelenite/audio/' + name + '.mp3')
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== version)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

// Audio elements may request just a few bytes before starting playback.
async function respond(request) {
  const cache = await caches.open(version);
  const cached = await cache.match(request);
  if (!cached) return fetch(request);
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range'));
  if (!range) return cached;
  const data = await cached.blob();
  const start = Number(range[1]);
  const end = Math.min(data.size - 1, Number(range[2] || Infinity));
  if (start > end) return new Response(null, {status:416});
  return new Response(data.slice(start,end+1), {
    status: 206,
    headers: {
      'Content-Type': data.type,
      'Content-Range': 'bytes ' + start + '-' + end + '/' + data.size,
      'Content-Length': String(end-start+1),
      'Accept-Ranges': 'bytes'
    }
  });
}
self.addEventListener('fetch', event => {
  if (event.request.method === 'GET') event.respondWith(respond(event.request));
});
