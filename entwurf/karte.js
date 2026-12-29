import { KARTEN } from './karten.js';
import { rennen, DAUER } from './achill.js';
const $ = (s, w = document) => w.querySelector(s), such = new URLSearchParams(location.search);
const B = document.body, bahn = $('#bahn'), blatt = $('#blatt'), voll = $('#voll');
if (such.has('rahmen')) B.dataset.rahmen = '';
B.dataset.r = such.get('r') === 'b' ? 'b' : 'a';
const systemDunkel = matchMedia('(prefers-color-scheme: dark)');
const modus = m => B.toggleAttribute('data-dunkel', m === 'dunkel' || (m !== 'hell' && systemDunkel.matches));
let gewaehlt = such.get('modus') || 'auto'; modus(gewaehlt); systemDunkel.addEventListener('change', () => modus(gewaehlt));
addEventListener('message', e => { if (e.origin === location.origin && e.data?.modus) modus(gewaehlt = e.data.modus); });

const TAG = ['stoa', 'kopf', 'paradox', 'wissen', 'check', 'stoa', 'kopf'];   // Beispiel-Ausgabe mit 7 Karten
const fundstueck = `<div class="ebenen"><div class="ebene hinten"><img src="../bilder/friedrich-hinten.webp" alt=""><span class="schein"></span></div><div class="ebene vorne"><img src="../bilder/friedrich-vorne.webp" alt=""></div></div>`;
const tief = k => `<div class="tief"><h2>${k.titel}</h2>${k.tiefer.map(p => `<p>${p}</p>`).join('')}
  <h3>Einwand</h3><p class="einwand">${k.einwand}</p>
  <h3>Zum Mitnehmen</h3><p class="mitnehmen">${k.frage}</p>
  <h3>Quelle</h3><p class="klein">${k.quelle}<br><span class="geprueft">Geprüft</span>, <a href="${k.link}" target="_blank" rel="noopener">Stelle ansehen</a></p>
  <p class="klein">Bild: ${k.bild.herkunftLink ? `<a href="${k.bild.herkunftLink}" target="_blank" rel="noopener">${k.bild.herkunft}</a>` : k.bild.herkunft}</p>
  <h3>Verwandt</h3><p class="klein">${k.verwandt.join(', ')}</p>
  <h3><label for="notiz-${k.id}">Meine Notiz</label></h3><textarea id="notiz-${k.id}" placeholder="Wird im Entwurf noch nicht gespeichert"></textarea></div>`;

bahn.innerHTML = KARTEN.map((k, i) => `<article class="karte" data-pfad="${k.pfad}" style="--c:var(--c-${k.pfad})" role="group" aria-roledescription="Karte" aria-label="Karte ${k.nr} von 7">
  <div class="kartenkopf" aria-hidden="true">${TAG.map((p, n) => `<span class="reiter ${n + 1 === k.nr ? 'an' : n + 1 < k.nr ? 'weg' : ''}" style="--c:var(--c-${p})">${n + 1 === k.nr ? k.pfadname : ''}</span>`).join('')}</div>
  <div class="zettel" style="display:flex;flex-direction:column;flex:1;min-height:0">
  <div class="bild ${k.bild.art} steht"><button type="button" class="bild-tipp" aria-label="Bild groß zeigen: ${k.bild.alt}">${k.bild.art === 'fundstueck' ? fundstueck : ''}</button>
    ${k.bild.art === 'zeichnung' ? '<p class="stand" aria-hidden="true"></p>' : ''}<button type="button" class="bild-knopf"></button></div>
  <div class="textfeld"><header class="schildchen"><p class="typ"><span>${k.typ}</span> <span>${k.nr} von 7</span></p><h1>${k.titel}</h1></header>
    <div class="rollt"><p class="text">${k.text}</p><p class="person"><b>${k.person}</b>, ${k.leben}</p></div></div></div></article>`).join('');

const artikel = [...bahn.children];
const S = KARTEN.map(() => ({ gemerkt: false, raetsel: false, gestartet: false, pause: false }));
const I = { nochmal: '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 107-7H7M10 2L7 5l3 3"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>', los: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>' };
let ix = -1;
const laeufer = KARTEN.map((k, i) => k.bild.art === 'zeichnung' ? rennen($('.bild-tipp', artikel[i]), (r, v) => { $('.stand', artikel[i]).textContent = `Vorsprung: ${v}`; }) : null);
function bewegung() {
  const zu = blatt.open || voll.open || document.hidden;
  artikel.forEach((a, i) => {
    const aktiv = i === ix && !zu, l = laeufer[i];
    $('.bild', a).classList.toggle('steht', !aktiv || S[i].pause);
    if (l) { if (!aktiv) l.halt(); else if (!S[i].gestartet) { S[i].gestartet = true; l.start(); } else l.weiter(); }
    const kn = $('.bild-knopf', a); kn.innerHTML = l ? I.nochmal : S[i].pause ? I.los : I.pause; kn.setAttribute('aria-label', l ? 'Zeichnung noch einmal abspielen' : S[i].pause ? 'Bewegung fortsetzen' : 'Bewegung anhalten');
  });
}
function zeige(i, ansagen) {
  if (i === ix) return; ix = i; const k = KARTEN[i];
  B.dataset.pfad = k.pfad; document.documentElement.style.setProperty('--c', getComputedStyle(B).getPropertyValue('--c-' + k.pfad));
  speechSynthesis?.cancel();
  $('#spalte').innerHTML = tief(k); $('#spalte').scrollTop = 0; $('.blatt-inhalt').innerHTML = '';
  knoepfe(); bewegung(); if (ansagen) $('#ansage').textContent = `Karte ${k.nr} von 7: ${k.titel}`;
}
function knoepfe() {
  const k = KARTEN[ix], offen = k.wahl && !S[ix].raetsel, t = $('#tiefer');
  $('#zurueck').disabled = ix === 0; $('#weiter').disabled = ix === KARTEN.length - 1;
  $('#merken').setAttribute('aria-pressed', S[ix].gemerkt); t.textContent = offen ? 'Rätseln' : 'Tiefer'; t.classList.toggle('raetsel', !!offen);
}
const aktuell = () => Math.round(bahn.scrollLeft / bahn.clientWidth);
let wart; bahn.addEventListener('scroll', () => { clearTimeout(wart); wart = setTimeout(() => zeige(aktuell(), true), 90); }, { passive: true });
const gehe = d => bahn.scrollBy({ left: d * bahn.clientWidth });
$('#zurueck').onclick = () => gehe(-1); $('#weiter').onclick = () => gehe(1);
$('#merken').onclick = () => { S[ix].gemerkt = !S[ix].gemerkt; knoepfe(); };

function raetsel(i) {
  const k = KARTEN[i], feld = $('.rollt', artikel[i]), alt = feld.innerHTML; S[i].raetsel = true; knoepfe();
  feld.innerHTML = `<p class="haken" style="border:0;padding:0">${k.frageKurz}</p><ul class="wahl">${k.wahl.map((w, n) => `<li><button type="button" data-n="${n}">${w[0]}</button></li>`).join('')}</ul>`;
  feld.scrollTop = 0; $('button', feld).focus({ preventScroll: true });
  feld.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) { feld.innerHTML = `<p class="person" style="margin-top:12px"><b>Du sagst:</b> ${k.wahl[b.dataset.n][0]}</p><p class="haken" tabindex="-1">${k.wahl[b.dataset.n][1]}</p><button type="button" class="neu">Karte noch einmal lesen</button>`; $('.haken', feld).focus(); }
    else { feld.onclick = null; feld.innerHTML = alt; S[i].raetsel = false; knoepfe(); } };
}
$('#tiefer').onclick = () => { if (KARTEN[ix].wahl && !S[ix].raetsel) return raetsel(ix); $('.blatt-inhalt').innerHTML = tief(KARTEN[ix]); blatt.showModal(); bewegung(); };
blatt.addEventListener('close', bewegung);

let grossLaeufer;
artikel.forEach((a, i) => {
  $('.bild-tipp', a).onclick = () => { const z = $('.voll-bild'), gez = !!laeufer[i]; z.innerHTML = gez ? '' : fundstueck; z.classList.toggle('zeichnung', gez); voll.classList.toggle('gezeichnet', gez); voll.showModal(); bewegung(); if (gez) (grossLaeufer = rennen(z)).start(); };
  $('.bild-knopf', a).onclick = () => { if (laeufer[i]) laeufer[i].start(); else { S[i].pause = !S[i].pause; bewegung(); } };
});
voll.addEventListener('close', () => { grossLaeufer?.halt(); grossLaeufer = null; $('.voll-bild').innerHTML = ''; bewegung(); });
$('.voll-bild').onclick = () => grossLaeufer?.start();
for (const d of [blatt, voll]) if (!('closedBy' in HTMLDialogElement.prototype)) d.addEventListener('click', e => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); });
document.addEventListener('visibilitychange', bewegung);

const stimme = () => window.speechSynthesis?.getVoices().find(v => v.lang.startsWith('de'));
const pruefeStimme = () => { $('#vorlesen').hidden = !stimme(); }; pruefeStimme(); window.speechSynthesis?.addEventListener?.('voiceschanged', pruefeStimme);
$('#vorlesen').onclick = () => { const s = speechSynthesis; if (s.speaking) return s.cancel(); const k = KARTEN[ix], u = new SpeechSynthesisUtterance(`${k.titel}. ${k.text}`); u.voice = stimme(); u.lang = 'de-DE'; s.speak(u); };
$('#teilen').onclick = async () => { const k = KARTEN[ix], text = `${k.titel}\n\n${k.text}\n\n${k.quelle}`; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); $('#ansage').textContent = 'Text kopiert'; } } catch {} };

zeige(0);
const nr = Number(such.get('karte')) || 0; if (nr) { bahn.style.scrollBehavior = 'auto'; bahn.scrollLeft = nr * bahn.clientWidth; bahn.style.scrollBehavior = ''; zeige(nr); }
window.__film = { rennen: laeufer[0], DAUER, gehe, zeige };   // nur für das Abfilmen
