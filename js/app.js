import { stelleZusammen, wuerfel, datumText, fruehereAntwort } from './tag.js';
import { lade, sichere } from './speicher.js';
import { spiele, SZENEN } from './zeichnungen.js';
import { TYP, ZEICHEN, vorderseite, tief, erstDu, ende } from './karte.js';

const ANZAHL = 5;                       // Karten am Tag, wird in Phase 3 einstellbar
const $ = (s, w = document) => w.querySelector(s);
const app = $('.app'), bahn = $('#bahn'), blatt = $('#blatt'), voll = $('#voll'), spalte = $('#spalte'), liste = $('#liste');
const breit = matchMedia('(min-width:900px)'), ruhig = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Inhalte und persönliche Daten ----------
const hole = async n => { const a = await fetch(`content/${n}`); if (!a.ok) throw new Error(n); return a.json(); };
let pfade, karten, daten, heute = datumText();
const melde = text => { $('#meldung p').textContent = text; $('#meldung').hidden = false; };
$('#meldung button').onclick = () => { $('#meldung').hidden = true; };
let gewarnt = false;
function speichern() {
  if (sichere(localStorageSicher(), daten, heute) || gewarnt) return;
  gewarnt = true; melde('Ich kann auf diesem Gerät gerade nichts speichern. Gemerktes und Notizen gehen beim Schließen verloren.');
}
function localStorageSicher() { try { return localStorage; } catch { return { getItem() { throw 0; }, setItem() { throw 0; } }; } }

// ---------- Ansicht ----------
// art: 'heute' (Tagesausgabe mit Schlusskarte), 'gemerkt' oder 'einzeln'; davor: Ansicht, zu der „Zurück“ führt
let ansicht = null, artikel = [], ix = -1, gesehen = 0;
const bilder = new Map();               // Kartenplatz → { szene?, pause }
const zustand = new Map();              // Karten-ID → { zustand, wahl, frueher }
const karte = () => karten.get(ansicht.ids[ix]);

function tagesausgabe() {
  heute = datumText();
  if (daten.tag?.datum === heute && daten.tag.ids.every(id => karten.has(id))) return;
  const { ids, alte } = stelleZusammen({ karten: [...karten.values()], gelesen: daten.gelesen, schluessel: heute, anzahl: ANZAHL });
  daten.tag = { datum: heute, ids, alte, grund: ids.length, stelle: 0 }; zustand.clear(); speichern();
}
const zeigeHeute = () => { tagesausgabe(); oeffne({ art: 'heute', ids: daten.tag.ids, ix: Math.min(daten.tag.stelle, daten.tag.ids.length) }); };

function zustandVon(id) {
  if (!zustand.has(id)) { const a = daten.antworten[id]?.at(-1); zustand.set(id, a?.tag === heute ? { zustand: 'ergebnis', wahl: a.wahl, frueher: fruehereAntwort(daten.antworten[id], heute, a.wahl) } : { zustand: 'text' }); }
  return zustand.get(id);
}
const kennt = id => daten.gelesen[id]?.erst < heute;

function huelle(k, i, von) {
  const zahl = ansicht.art === 'einzeln' ? '' : `${i + 1} von ${von}`;
  return `<article class="karte" data-pfad="${k.pfad}" role="group" aria-roledescription="Karte" aria-label="${zahl ? `Karte ${zahl}` : 'Karte'}">
    <div class="bild ${k.bild.datei ? 'foto' : 'gezeichnet'}"><button type="button" class="bild-tipp" aria-label="Bild groß zeigen: ${k.bild.alt}"></button><button type="button" class="bild-knopf"></button></div>
    <div class="textfeld"><header class="schildchen${k.titel.length > 30 ? ' lang' : ''}"><p class="typ"><span>${TYP[k.typ]}</span>${zahl ? ` <span>${zahl}</span>` : ''}${kennt(k.id) && ansicht.art === 'heute' ? ' <span>kennst du schon</span>' : ''}</p><h1>${k.titel}</h1></header>
      <div class="rollt"></div></div></article>`;
}
function schluss() {
  const t = daten.tag, grund = t.ids.slice(0, t.grund ?? t.ids.length), id = grund[Math.floor(wuerfel(t.datum + '/frage')() * grund.length)], k = karten.get(id);
  return `<article class="karte ende" data-pfad="ende" role="group" aria-roledescription="Karte" aria-label="Ende der Tagesausgabe">${ende({ frage: k.frage, titel: k.titel, id, alte: t.alte, neu: t.ids.length - t.alte, uebrig: Math.min(5, karten.size - t.ids.length), gesamt: karten.size })}</article>`;
}
function oeffne(neu) {
  halteAlles(); bilder.clear(); ansicht = neu; ix = -1; app.dataset.ansicht = neu.art === 'liste' ? 'liste' : 'karten';
  liste.hidden = neu.art !== 'liste'; navigation();
  if (neu.art === 'liste') { document.body.dataset.pfad = 'ende'; farbeOben(); return zeigeListe(); }
  bahn.innerHTML = neu.ids.map((id, i) => huelle(karten.get(id), i, neu.ids.length)).join('') + (neu.art === 'heute' ? schluss() : '');
  artikel = [...bahn.children]; neu.ids.forEach((_, i) => textfeld(i));
  springe(neu.ix ?? 0, false); zeige(neu.ix ?? 0);
}
function navigation() {
  const h = ansicht.art === 'heute' || ansicht.art === 'einzeln' && wurzel(ansicht).art === 'heute';
  $('#nav-heute').toggleAttribute('aria-current', h); $('#nav-gemerkt').toggleAttribute('aria-current', !h);
  for (const b of [$('#nav-heute'), $('#nav-gemerkt')]) if (b.hasAttribute('aria-current')) b.setAttribute('aria-current', 'page');
}
const wurzel = a => a.davor ? wurzel(a.davor) : a;
const farbeOben = () => { $('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--papier').trim(); };

const textfeld = i => { const k = karten.get(ansicht.ids[i]); $('.rollt', artikel[i]).innerHTML = vorderseite(k, zustandVon(k.id)); };
const springe = (i, weich = true) => bahn.scrollTo({ left: i * bahn.clientWidth, behavior: weich && !ruhig.matches ? 'smooth' : 'instant' });

function zeige(i, ansagen = false) {
  if (i === ix || !artikel[i]) return;
  merkeGelesen(); ix = i; gesehen = Date.now();
  if (ansicht.art === 'heute' && daten.tag.stelle !== i) { daten.tag.stelle = i; speichern(); }
  ansicht.ix = i;
  document.body.dataset.pfad = artikel[i].dataset.pfad; farbeOben(); stumm();
  artikel.forEach((a, n) => { a.inert = n !== i; Math.abs(n - i) <= 1 ? fuelle(n) : leere(n); });
  zeigeSpalte(); knoepfe(); bewegung();
  if (ansagen) { const k = karte(); $('#ansage').textContent = k ? `Karte ${i + 1} von ${ansicht.ids.length}: ${k.titel}` : 'Das war’s für heute.'; }
}
// Gelesen ist eine Karte, wenn sie mindestens drei Sekunden offen lag.
function merkeGelesen() {
  const k = ix >= 0 && ansicht?.ids ? karte() : null; if (!k || Date.now() - gesehen < 3000) return;
  daten.gelesen[k.id] = { erst: daten.gelesen[k.id]?.erst ?? heute, zuletzt: heute }; speichern();
}

// ---------- Bild und Bewegung ----------
function malBild(ziel, k) {
  const b = k.bild;
  if (!b.datei) return spiele(ziel, k.id);
  const ebene = (datei, art) => { const d = document.createElement('div'), im = new Image(); d.className = `ebene ${art}`; im.alt = ''; im.decoding = 'async'; im.src = `bilder/${datei}`; if (b.fokus) im.style.objectPosition = b.fokus; d.append(im); return d; };
  const e = document.createElement('div'); e.className = `ebenen ${b.bewegung ?? ''}`;
  e.append(ebene(b.datei, 'hinten')); if (b.vordergrund) e.append(ebene(b.vordergrund, 'vorne'));
  ziel.replaceChildren(e); return null;
}
function fuelle(i) { const k = karten.get(ansicht.ids[i]); if (k && !bilder.has(i)) bilder.set(i, { szene: malBild($('.bild-tipp', artikel[i]), k), pause: false, lief: false }); }
function leere(i) { if (!bilder.has(i)) return; bilder.get(i).szene?.halt(); $('.bild-tipp', artikel[i]).replaceChildren(); bilder.delete(i); }
const halteAlles = () => bilder.forEach(b => b.szene?.halt());
function bewegung() {
  const zu = blatt.open || voll.open || document.hidden;
  bilder.forEach((b, i) => {
    const aktiv = i === ix && !zu, kn = $('.bild-knopf', artikel[i]), s = b.szene;
    $('.bild', artikel[i]).classList.toggle('steht', !aktiv || b.pause);
    if (s) { if (!aktiv) s.halt(); else if (!b.lief) { b.lief = true; s.start(); } else s.weiter(); }
    kn.hidden = ruhig.matches || !!s && !s.dauer;
    kn.innerHTML = s ? ZEICHEN.nochmal : b.pause ? ZEICHEN.los : ZEICHEN.pause;
    kn.setAttribute('aria-label', s ? 'Zeichnung noch einmal abspielen' : b.pause ? 'Bewegung fortsetzen' : 'Bewegung anhalten');
  });
}
let grosseSzene = null;
function zeigeVoll() {
  const k = karte(), z = $('.voll-bild'); z.classList.toggle('gezeichnet', !k.bild.datei); voll.classList.toggle('gezeichnet', !k.bild.datei);
  voll.dataset.pfad = k.pfad; voll.setAttribute('aria-label', k.bild.alt); grosseSzene = malBild(z, k); voll.showModal(); bewegung(); grosseSzene?.start();
}
$('.voll-bild').onclick = () => grosseSzene?.start();
voll.addEventListener('close', () => { grosseSzene?.halt(); grosseSzene = null; $('.voll-bild').replaceChildren(); bewegung(); });

// ---------- Antworten ----------
function antworte(n) {
  const k = karte(), alt = daten.antworten[k.id] ?? [], frueher = fruehereAntwort(alt, heute, n);
  daten.antworten[k.id] = [...alt.filter(a => a.tag !== heute), { tag: heute, wahl: n }]; speichern();
  setzeZustand({ zustand: 'ergebnis', wahl: n, frueher });
}
function setzeZustand(z) {
  zustand.set(karte().id, z); textfeld(ix); const feld = $('.rollt', artikel[ix]); feld.scrollTop = 0;
  (feld.querySelector('[tabindex="-1"]') ?? feld.querySelector('button'))?.focus({ preventScroll: true });
  knoepfe(); zeigeSpalte();
}
const offen = k => k?.wahl && zustandVon(k.id).zustand !== 'ergebnis' && !zustandVon(k.id).verraten;

// ---------- Tiefer ----------
function fuelleTief(ziel) {
  const k = karte(); ziel.innerHTML = tief(k, karten, pfade.find(p => p.id === k.pfad)); ziel.scrollTop = 0;
  const feld = $('#notiz', ziel); feld.value = daten.notizen[k.id] ?? '';
  let warte; const ab = () => { clearTimeout(warte); const v = feld.value.trim() ? feld.value : ''; if (v === (daten.notizen[k.id] ?? '')) return; if (v) daten.notizen[k.id] = v; else delete daten.notizen[k.id]; speichern(); };
  feld.oninput = () => { clearTimeout(warte); warte = setTimeout(ab, 400); }; feld.onblur = ab;
}
function zeigeSpalte() {
  if (!breit.matches) return spalte.replaceChildren();
  const k = karte(); if (!k) return spalte.replaceChildren();
  if (offen(k)) spalte.innerHTML = erstDu(k); else fuelleTief(spalte);
}
const klickTief = e => { const b = e.target.closest('[data-karte]'); if (b) { if (blatt.open) blatt.close(); merkeGelesen(); oeffne({ art: 'einzeln', ids: [b.dataset.karte], ix: 0, davor: ansicht }); } };
spalte.onclick = klickTief; $('.blatt-inhalt').onclick = klickTief;
blatt.addEventListener('close', () => { document.activeElement?.blur?.(); $('.blatt-inhalt').replaceChildren(); bewegung(); });
breit.addEventListener('change', () => { if (ix >= 0) { if (blatt.open) blatt.close(); zeigeSpalte(); knoepfe(); springe(ix, false); } });

// ---------- Knöpfe ----------
function knoepfe() {
  const k = karte(), t = $('#tiefer'); app.classList.toggle('am-ende', !k);
  $('#zurueck').disabled = ix === 0 && !ansicht.davor; $('#zurueck').setAttribute('aria-label', ix === 0 && ansicht.davor ? 'Zurück' : 'Vorige Karte'); $('#weiter').disabled = ix >= artikel.length - 1;
  if (!k) return;
  $('#merken').setAttribute('aria-pressed', !!daten.gemerkt[k.id]);
  const wahl = zustandVon(k.id).zustand === 'wahl';
  t.textContent = !offen(k) ? 'Tiefer' : k.typ === 'zitatcheck' ? 'Auflösen' : wahl ? 'Tiefer' : k.typ === 'paradox' ? 'Rätseln' : 'Entscheiden';
  t.classList.toggle('immer', !!offen(k));
}
const weiter = d => { if (d < 0 && ix === 0 && ansicht.davor) return oeffne(ansicht.davor); const z = ix + d; if (artikel[z]) springe(z); };
$('#zurueck').onclick = () => weiter(-1); $('#weiter').onclick = () => weiter(1);
bahn.addEventListener('keydown', e => { if (e.target !== bahn) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); weiter(e.key === 'ArrowRight' ? 1 : -1); } });
$('#merken').onclick = () => { const id = karte().id; if (daten.gemerkt[id]) delete daten.gemerkt[id]; else daten.gemerkt[id] = heute; speichern(); knoepfe(); $('#ansage').textContent = daten.gemerkt[id] ? 'Gemerkt' : 'Nicht mehr gemerkt'; };
$('#tiefer').onclick = () => {
  const k = karte(), z = zustandVon(k.id);
  if (offen(k)) {
    if (k.typ === 'zitatcheck') return setzeZustand({ zustand: 'ergebnis', wahl: null });
    if (z.zustand === 'text') return setzeZustand({ zustand: 'wahl' });
    z.verraten = true; knoepfe(); zeigeSpalte();          // ohne Antwort weiterlesen ist erlaubt
  }
  if (breit.matches) return;
  fuelleTief($('.blatt-inhalt')); blatt.showModal(); bewegung();
};
bahn.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.matches('.bild-tipp')) return zeigeVoll();
  if (b.matches('.bild-knopf')) { const z = bilder.get(ix); if (z.szene) z.szene.start(); else { z.pause = !z.pause; bewegung(); } return; }
  if (b.dataset.wahl) return antworte(Number(b.dataset.wahl));
  if ('zurueck' in b.dataset) return setzeZustand({ zustand: 'text' });
  if (b.dataset.hin) return springe(ansicht.ids.indexOf(b.dataset.hin));
  if ('nachschlag' in b.dataset) nachschlag();
});
function nachschlag() {
  const t = daten.tag, ab = t.ids.length, { ids, alte } = stelleZusammen({ karten: [...karten.values()], gelesen: daten.gelesen, schluessel: `${heute}/${ab}`, anzahl: 5, ausser: t.ids, davor: karten.get(t.ids.at(-1)).pfad });
  t.ids = [...t.ids, ...ids]; t.alte += alte; speichern(); oeffne({ art: 'heute', ids: t.ids, ix: ab });
}
const aktuell = () => Math.round(bahn.scrollLeft / bahn.clientWidth);
let ruhe; bahn.addEventListener('scroll', () => { clearTimeout(ruhe); ruhe = setTimeout(() => { if (ansicht.ids) zeige(aktuell(), true); }, 90); }, { passive: true });
let breite = 0; new ResizeObserver(() => { if (bahn.clientWidth !== breite) { breite = bahn.clientWidth; if (ix >= 0 && ansicht.ids) springe(ix, false); } }).observe(bahn);

for (const d of [blatt, voll]) {
  $('.zu', d).onclick = () => d.close();
  if (!('closedBy' in HTMLDialogElement.prototype)) d.addEventListener('click', e => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); });
}

// ---------- Gemerkt ----------
function zeigeListe() {
  const ids = gemerkteIds();
  liste.innerHTML = `<h1>Gemerkt</h1>${ids.length ? `<ul>${ids.map(id => { const k = karten.get(id); return `<li><button type="button" data-karte="${id}" data-pfad="${k.pfad}"><span class="typ">${TYP[k.typ]}</span><span class="t">${k.titel}</span>${daten.notizen[id] ? '<span class="klein">mit Notiz</span>' : ''}</button></li>`; }).join('')}</ul>` : '<p>Noch leer. Das Lesezeichen unter jeder Karte legt sie hier ab.</p>'}`;
  liste.scrollTop = 0;
}
const gemerkteIds = () => Object.entries(daten.gemerkt).filter(([id]) => karten.has(id)).sort((a, b) => b[1].localeCompare(a[1])).map(([id]) => id);
liste.onclick = e => { const b = e.target.closest('[data-karte]'); if (b) { const ids = gemerkteIds(); oeffne({ art: 'gemerkt', ids, ix: ids.indexOf(b.dataset.karte), davor: { art: 'liste' } }); } };
$('#nav-heute').onclick = () => { merkeGelesen(); zeigeHeute(); };
$('#nav-gemerkt').onclick = () => { merkeGelesen(); stumm(); oeffne({ art: 'liste' }); };

// ---------- Vorlesen und Teilen ----------
const sprecher = window.speechSynthesis, stimme = () => sprecher?.getVoices().find(v => v.lang.startsWith('de'));
const stumm = () => sprecher?.cancel();
const pruefeStimme = () => { $('#vorlesen').hidden = !stimme(); }; pruefeStimme(); sprecher?.addEventListener?.('voiceschanged', pruefeStimme);
$('#vorlesen').onclick = () => {
  if (sprecher.speaking) return stumm();
  const k = karte(), u = new SpeechSynthesisUtterance(`${k.titel}. ${$('.rollt', artikel[ix]).querySelectorAll('.text,.urteil,.haken').length ? [...$('.rollt', artikel[ix]).querySelectorAll('.text,.urteil,.haken,[data-wahl]')].map(e => e.textContent).join('. ') : k.text}`);
  u.voice = stimme(); u.lang = 'de-DE'; sprecher.speak(u);
};
$('#teilen').onclick = async () => {
  const k = karte(), text = `${k.titel}\n\n${k.text}\n\n${k.typ === 'zitatcheck' ? `${k.aufloesung}\n\n` : ''}Quelle: ${k.quelle.werk}${k.quelle.stelle ? `, ${k.quelle.stelle}` : ''}`;
  try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); melde('Text kopiert.'); } }
  catch (f) { if (f.name !== 'AbortError') melde('Teilen hat nicht geklappt.'); }
};

// ---------- Start ----------
document.addEventListener('visibilitychange', () => {
  if (!ansicht) return;
  if (document.hidden) { merkeGelesen(); stumm(); } else { gesehen = Date.now(); if (datumText() !== heute && ansicht.art === 'heute' && !blatt.open) return zeigeHeute(); }
  if (ansicht.ids) bewegung();
});
addEventListener('pagehide', () => { if (ansicht) merkeGelesen(); });
ruhig.addEventListener('change', () => { if (ansicht?.ids) bewegung(); });
// Zweites Fenster derselben App: dessen Stand übernehmen, statt ihn zu überschreiben.
addEventListener('storage', e => { if (e.key === 'denkzettel:daten' && daten) daten = lade(localStorage).daten; });

async function start() {
  try {
    pfade = await hole('pfade.json');
    karten = new Map((await Promise.all(pfade.map(p => hole(p.datei)))).flat().map(k => [k.id, k]));
  } catch { bahn.innerHTML = '<div class="fehler"><h1>Keine Karten</h1><p>Die Inhalte ließen sich nicht laden. Prüf die Verbindung und versuch es noch einmal.</p><button type="button" class="haupt">Noch einmal</button></div>'; $('.fehler button').onclick = () => location.reload(); return; }
  for (const k of karten.values()) if (!k.bild.datei && !SZENEN[k.id]) console.warn(`Kein Bild für ${k.id}`);
  const stand = lade(localStorageSicher()); daten = stand.daten; if (stand.meldung) melde(stand.meldung);
  const einzeln = new URLSearchParams(location.search).get('karte');   // z. B. ?karte=stoa-08, praktisch zum Durchsehen
  if (karten.has(einzeln)) { tagesausgabe(); oeffne({ art: 'einzeln', ids: [einzeln], ix: 0, davor: { art: 'heute', ids: daten.tag.ids, ix: daten.tag.stelle } }); } else zeigeHeute();
}
start();
