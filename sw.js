// Offline-Betrieb. Den Block zwischen den Marken schreibt tools/ausgabe.mjs, nicht von Hand ändern.
// <ausgabe>
const VERSION = '6cd084f5', HUELLE = {
  "index.html": "sha256-oHlT0QDYb30ki02rEYZT6r1zyJXYl6S7CLuvWTOU08A=",
  "manifest.webmanifest": "sha256-6hGx2chZGz7w8HwifFMrpRR8laH4G42whwSsnbMjm5k=",
  "css/app.css": "sha256-tpyvpweKT6nDsBn49Ewxt9+N6y4DPWnBZ4WCeP1aUYQ=",
  "css/szenen.css": "sha256-6tF4k0yRYFdj7K/JNClGtbdOZ8Z5oIcKq6RiYCgFJcA=",
  "js/ansichten.js": "sha256-8NR5nN88ltBccu56EpIsCkoD+frQB6POQPvdmJ6jFNY=",
  "js/app.js": "sha256-/blJMfDrew0gRqzSKtd0C/xCX1U6pj4j76qmwFQVdeI=",
  "js/bildquelle.js": "sha256-rWKw2Ra9zsnGpb1B4hPNX6l3lgVj/CqRorhxMDA8Xdc=",
  "js/figuren.js": "sha256-+iCBWdfik9gIAIrzhZzjJCD+c/1ct8PSsiRXJ+MK6Mc=",
  "js/karte.js": "sha256-et9D8QCAVrzZ0G7gHC0g9lBaQg10+jHmUSWE2+2kfdg=",
  "js/offline.js": "sha256-2ocvFxl1VsialqUoB4gCfuYbpkzkxMfo3x8GtKdAZa8=",
  "js/sicherung.js": "sha256-XUL2Iknav+s0Q0q2cZDuEcyfq2pfZ6NBCoqJE0z9pSc=",
  "js/speicher.js": "sha256-8xh/PsztVUWLCNZw/oLyKwVctwbSxNk/EfO/50xLui4=",
  "js/suche.js": "sha256-hT0rEKMyV01So/xFCSbiVIEX1dlJ7echQYq57sZFfY4=",
  "js/tag.js": "sha256-Zo8b8fr1ZiJdM1vq8IkbvoW6jx1NU3aC1u8QfHJqTe8=",
  "js/vorab.js": "sha256-lw4FWvrGT/nSjOIZtVMv0PJZj4yxF2+jjxam+j9s4L0=",
  "js/wiederholung.js": "sha256-jWq3M8W369sxXJMkMUsWfcFcLw7Ofu2U2TesGZuK7lk=",
  "js/zeichnungen.js": "sha256-Z+/r0seetwlq16Ea6yi1MbZAV0mBf82TzEEt0WuY23A=",
  "content/fotofragen.json": "sha256-U6z5qzW81LXr3ZqCZrdNFPqEFCTBoOgBqT9csxLzKuU=",
  "content/kopfkino.json": "sha256-Yg9RzsWm4bQr1TgxyUiVAkrIlPD4ABbN+hmrkOP2J00=",
  "content/pfade.json": "sha256-BKdU4J2wXhXAWKDV7GExpPHXRXQ1S5CB2cAUvKN7PRA=",
  "content/stoa.json": "sha256-TGCzC2Nrhx8jCvoDO0SFT5g9kx2nqMHYMNrehBLab8s=",
  "content/zitatcheck.json": "sha256-jfA3/IVIMlh2WLo/WyS6Q0ct25a3Y1nJvBCicHkfF9s=",
  "fonts/Vollkorn.woff2": "sha256-xip24bUjuPHv3Ed/HJEycJ31fAejci+K7yPTy24rRGo=",
  "fonts/Vollkorn-Italic.woff2": "sha256-lRT1vTf1ZtlQPHyjNmI0d45xgamD5sCmmUNijy+LcJk=",
  "fonts/HankenGrotesk.woff2": "sha256-R6ktm4MUvQA82cK0TQzaZ4PlRv+9QuuMG/JUpFZMmiM=",
  "icons/apple-touch-icon.png": "sha256-kDcut3T0oAnS5tn7wUwCPX8YtZjXEconsXDr2CuNBWc=",
  "icons/icon-192.png": "sha256-wGmoZZ6rKb0V63S5K1wjVpOyFeyHvk3AExEmvb8JDIg=",
  "icons/icon-512.png": "sha256-IIuYAxbuqI5GOvvwPjKVcxdKN5BriCWE4mIil/sBAtY="
}, BILDER = {
  "bilder/stoa-01.webp": "sha256-JnLskXPjaksARLwBE9OQ2LY4yQ/hJsTtpyaCFHQJDWQ=",
  "bilder/stoa-04.webp": "sha256-YX+uRMdYg0yFIUQySYfBDZ8TKh+ILNgGyfZcK5iYwMc=",
  "bilder/stoa-06-vorne.webp": "sha256-Vhu4Y88Tx1zFx6x1Lp1CxtKLEEvNs2tYcwqmYa1KwEI=",
  "bilder/stoa-06.webp": "sha256-ooOisdKKHE/o5sss0MCF5qXRgu2wACv5SHeS6L2VmZE=",
  "bilder/zitat-02-vorne.webp": "sha256-zUvrd4ysjwsVIl8Qk856a3ZQnCO1HeaxRg83VS/NT4k=",
  "bilder/zitat-02.webp": "sha256-xRmaSuRJh2ep6IfDqGwz6FNfT/qLCuSqQmwpz03t/ac=",
  "bilder/zitat-03-vorne.webp": "sha256-x0ciNlLBPXCuIDTLuUeKTqbuW+T8lQmoxszrWlEqz7w=",
  "bilder/zitat-03.webp": "sha256-RYMHcsUtwE01coYKUj1cNColhpfHnyIa1xztGS7fB2c=",
  "bilder/zitat-04.webp": "sha256-cuNIBpmHODfkOZRmM6XRp0GNCHixgKqIi9RuQm8D6r4=",
  "bilder/zitat-05.webp": "sha256-0OSLqYRCwmdqROZQFF7E7TkhdkSx7/YTL8RnEsId5sY=",
  "bilder/zitat-07.webp": "sha256-VlR/L59lDujbpiHLqZ6BGpAd0qW3cr9tECeQdmUwCnI="
};
// </ausgabe>
const HAUS = `denkzettel-${VERSION}`, GALERIE = 'denkzettel-bilder';
const wo = p => new URL(p, self.registration.scope).href;
const bildSchluessel = p => `${wo(p)}?h=${encodeURIComponent(BILDER[p].slice(7, 19))}`;

// Die Prüfsumme stellt sicher, dass während einer Veröffentlichung keine alten und neuen Dateien vermischt werden.
async function hole(lager, pfad, summe, schluessel = wo(pfad)) {
  if (await lager.match(schluessel)) return;
  const a = await fetch(wo(pfad), { cache: 'reload', integrity: summe });
  if (!a.ok) throw new Error(pfad); await lager.put(schluessel, a);
}
const huelle = async () => { const c = await caches.open(HAUS); await Promise.all(Object.entries(HUELLE).map(([p, s]) => hole(c, p, s))); };

self.addEventListener('install', e => e.waitUntil(huelle()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('denkzettel-') && n !== HAUS && n !== GALERIE) await caches.delete(n);
  const g = await caches.open(GALERIE), gut = new Set(Object.keys(BILDER).map(bildSchluessel));
  for (const r of await g.keys()) if (!gut.has(r.url)) await g.delete(r);
  await self.clients.claim();
})()));

let laeuft = null;
async function galerie(sag) {
  await huelle();                                   // falls das System etwas weggeräumt hat
  const g = await caches.open(GALERIE), alle = Object.keys(BILDER); let fertig = 0, fehlt = 0;
  for (const p of alle) { try { await hole(g, p, BILDER[p], bildSchluessel(p)); fertig++; } catch { fehlt++; } sag({ fertig, gesamt: alle.length }); }
  return { fertig, gesamt: alle.length, bereit: !fehlt };
}
self.addEventListener('message', e => {
  if (e.data?.art === 'sofort') return self.skipWaiting();
  if (e.data?.art !== 'laden') return;
  const sag = async s => { for (const c of await self.clients.matchAll()) c.postMessage({ art: 'stand', version: VERSION, ...s }); };
  laeuft ??= galerie(sag).then(sag, () => sag({ bereit: false, fehler: true })).finally(() => { laeuft = null; });
  e.waitUntil(laeuft);
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), basis = new URL(self.registration.scope);
  if (r.method !== 'GET' || u.origin !== basis.origin || !u.pathname.startsWith(basis.pathname)) return;
  let p = decodeURIComponent(u.pathname.slice(basis.pathname.length)) || 'index.html';
  if (Object.hasOwn(HUELLE, p)) e.respondWith(caches.open(HAUS).then(c => c.match(wo(p))).then(a => a ?? fetch(r)));
  else if (Object.hasOwn(BILDER, p)) e.respondWith((async () => {
    const g = await caches.open(GALERIE), da = await g.match(bildSchluessel(p)); if (da) return da;
    const a = await fetch(r); if (a.ok) e.waitUntil(g.put(bildSchluessel(p), a.clone()).catch(() => {})); return a;
  })());
});
