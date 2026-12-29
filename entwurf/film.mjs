// Filmt den Vergleich Bild für Bild ab (Chrome ohne Fenster, Uhr wird von außen gestellt). Aufruf: node film.mjs
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
const HIER = import.meta.dirname, ORDNER = tmpdir() + '/denkzettel-film', FPS = 25, PROBE = process.argv.includes('--probe');
rmSync(ORDNER, { recursive: true, force: true }); mkdirSync(ORDNER, { recursive: true }); mkdirSync(HIER + '/film', { recursive: true });
const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--user-data-dir=' + ORDNER + '/profil', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
let nr = 0, rest = ''; const offen = new Map();
c.stdio[4].on('data', d => { rest += d; let i; while ((i = rest.indexOf('\0')) >= 0) { const m = JSON.parse(rest.slice(0, i)); rest = rest.slice(i + 1); if (offen.has(m.id)) { offen.get(m.id)(m); offen.delete(m.id); } } });
let sessionId; const ruf = (method, params = {}) => new Promise((ok, nein) => { const id = ++nr; offen.set(id, m => m.error ? nein(new Error(method + ': ' + m.error.message)) : ok(m.result)); c.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0'); });
const js = async t => { const r = await ruf('Runtime.evaluate', { expression: t, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const warte = ms => new Promise(r => setTimeout(r, ms));
const ziel = await ruf('Target.createTarget', { url: 'about:blank' }); sessionId = (await ruf('Target.attachToTarget', { targetId: ziel.targetId, flatten: true })).sessionId;
await ruf('Emulation.setDeviceMetricsOverride', { width: 960, height: 930, deviceScaleFactor: 1.5, mobile: false });
await ruf('Page.enable'); await ruf('Page.navigate', { url: 'http://localhost:8808/entwurf/index.html' }); await warte(2500);
const D = await js(`(() => { window.F = [...document.querySelectorAll('iframe')].map(f => f.contentWindow); F.forEach(w => { w.__film.rennen.halt(); w.document.querySelector('#bahn').style.cssText = 'scroll-snap-type:none;scroll-behavior:auto'; });
 document.querySelector('.kopf').style.display = 'none';
 window.stell = (t, karte, tief, scroll) => F.forEach(w => { const d = w.document, b = d.querySelector('#bahn'); w.__film.rennen.halt(); w.__film.rennen.zeichne(Math.min(t, w.__film.DAUER)); b.scrollLeft = scroll * b.clientWidth;
   d.querySelectorAll('.bild').forEach(x => x.classList.remove('steht')); d.getAnimations({ subtree: true }).forEach(a => { if (['hinten','vorne','schein'].includes(a.animationName)) { a.pause(); a.currentTime = tief * 1000; } }); });
 return F[0].__film.DAUER })()`);
const T1 = D + 1.2, T2 = T1 + .7, T3 = T2 + 9, T4 = T3 + 4, N = Math.round(T4 * FPS), w = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const zeiten = PROBE ? [D, T1 + .35, T3 - .1, T4 - .1] : [...Array(N)].map((_, i) => i / FPS); let dunkel = false, k = 0;
for (const t of zeiten) {
  if (!dunkel && t > T3) { dunkel = true; await js(`document.querySelector('[data-w=dunkel]').click()`); await warte(700); }
  await js(`stell(${t}, 0, ${Math.max(0, t - T1) * 1.5}, ${w((t - T1) / .7)}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  if (PROBE && t > T1) await warte(700);
  const b = await ruf('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); writeFileSync(`${ORDNER}/${String(k++).padStart(5, '0')}.jpg`, Buffer.from(b.data, 'base64'));
}
// Kontrolle: „Bewegung reduzieren“ zeigt sofort das Schlussbild, nichts läuft
await ruf('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await ruf('Page.navigate', { url: 'http://localhost:8808/entwurf/karte.html?r=a' }); await warte(1200);
console.log('reduzierte Bewegung:', await js(`document.querySelector('.stand').textContent + ' | laufende Animationen: ' + document.getAnimations({subtree:true}).filter(a=>['hinten','vorne','schein'].includes(a.animationName)).length`));
c.kill();
if (!PROBE) { const r = spawnSync('/opt/homebrew/bin/ffmpeg', ['-y', '-loglevel', 'error', '-framerate', FPS, '-i', ORDNER + '/%05d.jpg', '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-movflags', '+faststart', HIER + '/film/zwei-richtungen.mp4']); console.log(String(r.stderr), 'fertig', T4.toFixed(1), 's'); }
