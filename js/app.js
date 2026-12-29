import { stelleZusammen, wuerfel, datumText, fruehereAntwort, fotoDesTages } from './tag.js';
import { lade, sichere, loesche, leer } from './speicher.js';
import { spiele, SZENEN } from './zeichnungen.js';
import { TYP, ZEICHEN, vorderseite, tief, erstDu, ende, h } from './karte.js';
import { anfang, bewerte, faellige, naechste, tageZwischen, inTagen, ABSTAENDE, AM_TAG } from './wiederholung.js';
import { suche, leute } from './suche.js';
import { packe, lies, zaehle, groesse } from './sicherung.js';
import * as fotos from './bildquelle.js';
import * as offline from './offline.js';
import * as seite from './ansichten.js';

const $ = (s, w = document) => w.querySelector(s);
const app = $('.app'), bahn = $('#bahn'), blatt = $('#blatt'), voll = $('#voll'), bilderBlatt = $('#bilder'), spalte = $('#spalte'), liste = $('#liste');
const breit = matchMedia('(min-width:900px)'), ruhig = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Inhalte und persönliche Daten ----------
const hole = async n => { const a = await fetch(`content/${n}`); if (!a.ok) throw new Error(n); return a.json(); };
let pfade, karten, fragen = [], daten, gesperrt = false, heute = datumText(), fotoListe = [];
const fotosGehen = fotos.verfuegbar();
let meldungTut = null;
function melde(text, knopf = 'Verstanden', tun = null) { $('#meldung p').textContent = text; $('#meldung button').textContent = knopf; meldungTut = tun; $('#meldung').hidden = false; }
$('#meldung button').onclick = () => { $('#meldung').hidden = true; meldungTut?.(); };
const sage = text => { $('#ansage').textContent = text; };
let gewarnt = false;
function speichern() {
  if (gesperrt || sichere(localStorageSicher(), daten, heute) || gewarnt) return;
  gewarnt = true; melde('Ich kann auf diesem Gerät gerade nichts speichern. Gemerktes und Notizen gehen beim Schließen verloren.');
}
function localStorageSicher() { try { return localStorage; } catch { return { getItem() { throw 0; }, setItem() { throw 0; } }; } }
// Bittet das System einmal, den Speicher nicht wegzuräumen.
let gebeten = false;
const behalte = () => { if (!gebeten) { gebeten = true; navigator.storage?.persist?.().catch(() => {}); } };

// Jede Karte, egal woher: Inhalt, eigener Zettel oder Foto-Karte
function hol(id) {
  if (!id) return undefined;              // Schlusskarte
  if (karten.has(id)) return karten.get(id);
  if (Object.hasOwn(daten.zettel, id)) {
    const z = daten.zettel[id];
    return { id, typ: 'zettel', pfad: 'zettel', titel: titelVon(z), text: z.text, quelle: { werk: z.quelle ?? '' }, frage: 'Was stand auf diesem Zettel?', foto: z.bild ?? null, bild: { alt: z.bild ? 'dein eigenes Foto' : 'ein beschriebenes Blatt mit Feder', bewegung: 'fahrt' } };
  }
  const [art, foto, n] = id.split('/'), f = art === 'foto' && fragen[n];
  return f ? { id, typ: 'foto', pfad: 'foto', titel: f.titel, text: f.frage, nach: f.nach, foto, bild: { alt: 'eines deiner Fotos', bewegung: 'fahrt' } } : undefined;
}
const titelVon = z => z.titel.trim() || z.text.trim().split(/\s+/).slice(0, 6).join(' ') || 'Ohne Titel';
const fotoVon = k => k.foto ?? daten.bildtausch[k.id] ?? null;
const alleKarten = () => [...karten.values(), ...Object.keys(daten.zettel).map(hol)];

// ---------- Ansicht ----------
// art: 'heute', 'karten' (Auswahl zum Durchblättern), 'wieder' (Wiederholung) oder eine Liste; davor: Ansicht, zu der „Zurück“ führt
const LISTEN = new Set(['pfade', 'stapel', 'suche', 'gemerkt', 'zettel', 'haufen']);
let ansicht = null, artikel = [], ix = -1, gesehen = 0;
const bilder = new Map();               // Kartenplatz → { szene?, url?, pause, lief }
const zustand = new Map();              // Karten-ID → { zustand, wahl, frueher }, bei Wiederholungen mit „w/“ davor
const karte = () => ansicht?.ids && ix >= 0 ? hol(ansicht.ids[ix]) : undefined;
const wurzel = a => a.davor ? wurzel(a.davor) : a;

function tagesausgabe() {
  heute = datumText();
  const t = daten.tag;
  if (t?.datum === heute) {
    const ids = t.ids.filter(hol);
    if (ids.length) { if (ids.length < t.ids.length) { t.grund = Math.min(t.grund ?? ids.length, ids.length); t.ids = ids; } return; }
  }
  const { anzahl, fotokarte } = daten.einstellungen, dran = faellige(daten, heute).filter(hol);
  const wieder = dran.slice(0, Math.min(AM_TAG, Math.floor(anzahl / 2)));
  const f = fotokarte && anzahl - wieder.length >= 3 && fotoDesTages(fotoListe.map(x => x.id), fragen.length, heute);
  const fest = [...wieder, ...(f ? [`foto/${f.foto}/${f.frage}`] : [])].map(hol);
  const { ids, alte } = stelleZusammen({ karten: [...karten.values()], gelesen: daten.gelesen, schluessel: heute, anzahl, fest, ausser: dran });
  daten.tag = { datum: heute, ids, alte, wieder, grund: ids.length, stelle: 0 }; zustand.clear(); speichern();
}
const zeigeHeute = () => { tagesausgabe(); oeffne({ art: 'heute', ids: daten.tag.ids, ix: Math.min(daten.tag.stelle, daten.tag.ids.length) }); };

const istWieder = id => ansicht.art === 'wieder' || ansicht.art === 'heute' && daten.tag.wieder.includes(id);
function zustandVon(id) {
  const w = istWieder(id), schluessel = w ? `w/${id}` : id;
  if (!zustand.has(schluessel)) {
    const a = daten.antworten[id]?.at(-1);
    zustand.set(schluessel, w ? wiederStand(id, daten.wiederholung[id]?.am === heute ? 'erledigt' : 'frage')
      : a?.tag === heute ? { zustand: 'ergebnis', wahl: a.wahl, frueher: fruehereAntwort(daten.antworten[id], heute, a.wahl) } : { zustand: 'text' });
  }
  return zustand.get(schluessel);
}
function wiederStand(id, z) {
  const w = daten.wiederholung[id] ?? anfang(heute), a = daten.antworten[id]?.at(-1), naechst = ABSTAENDE[w.stufe + 1];
  return { zustand: z, damals: a ? hol(id).wahl?.[a.wahl]?.antwort ?? '' : '', sass: naechst ? `${inTagen(naechst)} wieder` : 'kommt nicht mehr', weg: 'morgen wieder',
    wieder: w.faellig ? `${w.sass ? 'Saß.' : 'Nicht schlimm.'} Die Karte kommt ${inTagen(tageZwischen(heute, w.faellig))} wieder.` : 'Fünfmal gewusst. Die Karte sitzt und kommt nicht mehr von selbst.' };
}
const kennt = id => daten.gelesen[id]?.erst < heute;

const mitFoto = k => !!(fotoVon(k) || k.bild.datei);
function huelle(k, i, von) {
  const zahl = von > 1 ? `${i + 1} von ${von}` : '', w = istWieder(k.id);
  return `<article class="karte" data-pfad="${k.pfad}" role="group" aria-roledescription="Karte" aria-label="${zahl ? `Karte ${zahl}` : 'Karte'}">
    <div class="bild ${mitFoto(k) ? 'foto' : 'gezeichnet'}"><button type="button" class="bild-tipp" aria-label="Bild groß zeigen: ${h(k.bild.alt)}"></button><button type="button" class="bild-knopf rund"></button></div>
    <div class="textfeld"><header class="schildchen${k.titel.length > 30 ? ' lang' : ''}"><p class="typ"><span>${TYP[k.typ]}</span>${zahl ? ` <span>${zahl}</span>` : ''}${w ? ' <span>Wiederholung</span>' : kennt(k.id) && ansicht.art === 'heute' ? ' <span>kennst du schon</span>' : ''}</p><h1>${h(k.titel)}</h1></header>
      <div class="rollt"></div></div></article>`;
}
function schluss() {
  const t = daten.tag, grund = t.ids.slice(0, t.grund ?? t.ids.length).filter(id => karten.has(id)), id = grund[Math.floor(wuerfel(t.datum + '/frage')() * grund.length)], k = karten.get(id);
  const neu = t.ids.filter(x => karten.has(x) && !t.wieder.includes(x)).length - t.alte, uebrig = [...karten.keys()].filter(x => !t.ids.includes(x)).length;
  return ende({ frage: k?.frage, titel: k?.titel, id, alte: t.alte, neu, uebrig: Math.min(5, uebrig), gesamt: karten.size, denktage: daten.denktage.anzahl, warten: offene().length });
}
// Fällige Wiederholungen, die nicht schon in der heutigen Ausgabe stehen
const offene = () => faellige(daten, heute).filter(id => hol(id) && !daten.tag?.wieder.includes(id));

function oeffne(neu) {
  if (ansicht && LISTEN.has(ansicht.art)) ansicht.scroll = liste.scrollTop;
  halteAlles(); ansicht = neu; ix = -1;
  const istListe = LISTEN.has(neu.art); app.dataset.ansicht = istListe ? 'liste' : 'karten'; liste.hidden = !istListe; navigation();
  if (istListe) { document.body.dataset.pfad = 'ende'; farbeOben(); bahn.replaceChildren(); spalte.replaceChildren(); return zeigeListe(); }
  bahn.innerHTML = neu.ids.map((id, i) => huelle(hol(id), i, neu.ids.length)).join('') + (neu.art === 'heute' ? '<article class="karte ende" data-pfad="ende" role="group" aria-roledescription="Karte" aria-label="Ende der Tagesausgabe"></article>' : '');
  artikel = [...bahn.children]; neu.ids.forEach((_, i) => textfeld(i));
  springe(neu.ix ?? 0, false); zeige(neu.ix ?? 0);
}
const auffrischen = () => { if (ansicht.ids) merkeGelesen(); oeffne(ansicht); };
const BEREICH = { pfade: 'pfade', stapel: 'stapel', suche: 'suche' };
function navigation() {
  const jetzt = BEREICH[wurzel(ansicht).art] ?? 'heute';
  for (const b of document.querySelectorAll('[data-bereich]')) b.dataset.bereich === jetzt ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
}
// Die Farbe hinter der Uhrzeit. Ein eigenes Messfeld, weil der Hintergrund der Seite noch überblendet.
const messfeld = Object.assign(document.createElement('i'), { className: 'messfeld' }); document.body.append(messfeld);
const farbeOben = () => { $('meta[name=theme-color]').content = getComputedStyle(messfeld).backgroundColor; };

const textfeld = i => { const k = hol(ansicht.ids[i]); $('.rollt', artikel[i]).innerHTML = vorderseite(k, zustandVon(k.id)); };
const springe = (i, weich = true) => bahn.scrollTo({ left: i * bahn.clientWidth, behavior: weich && !ruhig.matches ? 'smooth' : 'instant' });

function zeige(i, ansagen = false) {
  if (i === ix || !artikel[i]) return;
  merkeGelesen(); ix = i; gesehen = Date.now();
  if (ansicht.art === 'heute' && daten.tag.stelle !== i) { daten.tag.stelle = i; speichern(); }
  ansicht.ix = i;
  if (artikel[i].matches('.ende')) artikel[i].innerHTML = schluss();
  document.body.dataset.pfad = artikel[i].dataset.pfad; farbeOben();
  artikel.forEach((a, n) => { a.inert = n !== i; Math.abs(n - i) <= 1 ? fuelle(n) : leere(n); });
  zeigeSpalte(); knoepfe(); bewegung();
  if (ansagen) { const k = karte(); sage(k ? `Karte ${i + 1} von ${ansicht.ids.length}: ${k.titel}` : 'Das war’s für heute.'); }
}
// Gelesen ist eine Karte, wenn sie mindestens drei Sekunden offen lag.
function merkeGelesen() {
  const k = karte(); if (!k || Date.now() - gesehen < 3000) return;
  if (karten.has(k.id)) daten.gelesen[k.id] = { erst: daten.gelesen[k.id]?.erst ?? heute, zuletzt: heute };
  if (daten.denktage.zuletzt !== heute) daten.denktage = { anzahl: daten.denktage.anzahl + 1, zuletzt: heute };
  speichern();
}

// ---------- Bild und Bewegung ----------
const ebene = (quelle, art, fokus) => { const d = document.createElement('div'), im = new Image(); d.className = `ebene ${art}`; im.alt = ''; im.decoding = 'async'; im.src = quelle; if (fokus) im.style.objectPosition = fokus; d.append(im); return d; };
/** Malt das Bild einer Karte. Liefert { szene, url }; ende() räumt auf. fertig() läuft, wenn ein eigenes Foto nachgeladen ist. */
function malBild(ziel, k, fertig = () => {}, eigenes = fotoVon(k)) {
  const b = k.bild, werk = { szene: null, url: null, weg: false, ende() { this.weg = true; this.szene?.halt(); if (this.url) URL.revokeObjectURL(this.url); ziel.replaceChildren(); } };
  const rahmen = () => { const e = document.createElement('div'); e.className = `ebenen ${b.bewegung ?? ''}`; return e; };
  if (eigenes) {
    const e = rahmen(); e.classList.replace('tiefe', 'fahrt'); ziel.replaceChildren(e);
    fotos.lade(eigenes).catch(() => null).then(blob => {
      if (werk.weg) return;
      if (blob) { werk.url = URL.createObjectURL(blob); e.append(ebene(werk.url, 'hinten')); }
      else { Object.assign(werk, { szene: malBild(ziel, k, fertig, null).szene }); ziel.parentElement?.classList.toggle('gezeichnet', !b.datei); }   // Foto weg: Standardbild
      fertig();
    });
  } else if (b.datei) {
    const e = rahmen(); e.append(ebene(`bilder/${b.datei}`, 'hinten', b.fokus)); if (b.vordergrund) e.append(ebene(`bilder/${b.vordergrund}`, 'vorne', b.fokus)); ziel.replaceChildren(e);
  } else werk.szene = spiele(ziel, SZENEN[k.id] ? k.id : 'zettel');
  return werk;
}
function fuelle(i) { const k = ansicht.ids[i] && hol(ansicht.ids[i]); if (k && !bilder.has(i)) { const werk = malBild($('.bild-tipp', artikel[i]), k, () => bewegung()); bilder.set(i, { werk, pause: false, lief: false }); } }
function leere(i) { bilder.get(i)?.werk.ende(); bilder.delete(i); }
const halteAlles = () => { for (const i of [...bilder.keys()]) leere(i); };
function bewegung() {
  const zu = !!$('dialog[open]') || document.hidden;
  bilder.forEach((b, i) => {
    const aktiv = i === ix && !zu, kn = $('.bild-knopf', artikel[i]), s = b.werk.szene;
    $('.bild', artikel[i]).classList.toggle('steht', !aktiv || b.pause);
    if (s) { if (!aktiv) s.halt(); else if (!b.lief) { b.lief = true; s.start(); } else s.weiter(); }
    kn.hidden = ruhig.matches || !!s && !s.dauer;
    kn.innerHTML = s ? ZEICHEN.nochmal : b.pause ? ZEICHEN.los : ZEICHEN.pause;
    kn.setAttribute('aria-label', s ? 'Zeichnung noch einmal abspielen' : b.pause ? 'Bewegung fortsetzen' : 'Bewegung anhalten');
  });
}
let gross = null;
function zeigeVoll(k, foto = fotoVon(k)) {
  const z = $('.voll-bild'), g = !foto && !k.bild.datei; for (const e of [z, voll]) { e.classList.toggle('gezeichnet', g); e.classList.toggle('ganz', !!foto); }
  voll.dataset.pfad = k.pfad; voll.setAttribute('aria-label', k.bild.alt); gross = malBild(z, k, () => gross?.szene?.start(), foto); voll.showModal(); bewegung(); gross.szene?.start();
}
$('.voll-bild').onclick = () => gross?.szene?.start();
voll.addEventListener('close', () => { gross?.ende(); gross = null; bewegung(); });

// ---------- Antworten und Wiederholung ----------
function antworte(n) {
  const k = karte(), alt = daten.antworten[k.id] ?? [], frueher = fruehereAntwort(alt, heute, n);
  daten.antworten[k.id] = [...alt.filter(a => a.tag !== heute), { tag: heute, wahl: n }]; speichern();
  setzeZustand({ zustand: 'ergebnis', wahl: n, frueher });
}
function setzeZustand(z) {
  const id = karte().id; zustand.set(istWieder(id) ? `w/${id}` : id, z); textfeld(ix); const feld = $('.rollt', artikel[ix]); feld.scrollTop = 0;
  (feld.querySelector('[tabindex="-1"]') ?? feld.querySelector('button'))?.focus({ preventScroll: true });
  knoepfe(); zeigeSpalte();
}
function werte(sass) {
  const id = karte().id; daten.wiederholung[id] = bewerte(daten.wiederholung[id] ?? anfang(heute), sass, heute); speichern();
  const z = wiederStand(id, 'erledigt'); setzeZustand(z); sage(z.wieder);
}
function merke(id, an) {
  const w = daten.wiederholung[id];
  if (an) { daten.gemerkt[id] = heute; if (w?.aus === heute) delete w.aus; else daten.wiederholung[id] = anfang(heute); behalte(); }
  else { delete daten.gemerkt[id]; if (w) w.aus = heute; }            // am selben Tag noch einmal getippt: der alte Stand gilt weiter
  speichern();
}
const verdeckt = k => !!k && istWieder(k.id) && zustandVon(k.id).zustand === 'frage';
const offen = k => k && (verdeckt(k) || k.wahl && !istWieder(k.id) && zustandVon(k.id).zustand !== 'ergebnis' && !zustandVon(k.id).verraten);

// ---------- Tiefer ----------
function oeffneBlatt(name, pfad) {
  blatt.setAttribute('aria-label', name); blatt.dataset.pfad = pfad; if (!blatt.open) blatt.showModal(); bewegung(); return $('.blatt-inhalt', blatt);
}
function fuelleTief(ziel) {
  const k = karte(); ziel.innerHTML = tief(k, karten, pfade.find(p => p.id === k.pfad), { stapel: daten.stapel, eigenesBild: !!daten.bildtausch[k.id], fotos: fotosGehen });
  const feld = $('#notiz', ziel); if (!feld) return;
  feld.value = daten.notizen[k.id] ?? '';
  let warte; const ab = () => { clearTimeout(warte); const v = feld.value.trim() ? feld.value : ''; if (v === (daten.notizen[k.id] ?? '')) return; if (v) { daten.notizen[k.id] = v; behalte(); } else delete daten.notizen[k.id]; speichern(); };
  feld.oninput = () => { clearTimeout(warte); warte = setTimeout(ab, 400); }; feld.onblur = ab;
}
function zeigeSpalte() {
  const k = karte(); spalte.scrollTop = 0;
  if (!breit.matches || !k || k.typ === 'foto') return spalte.replaceChildren();
  if (offen(k)) spalte.innerHTML = erstDu(k, verdeckt(k)); else fuelleTief(spalte);
}
async function klickTief(e) {
  const b = e.target.closest('button,input'); if (!b) return; const wo = e.currentTarget, k = karte();
  if (b.dataset.karte) { if (blatt.open) blatt.close(); merkeGelesen(); return oeffne({ art: 'karten', ids: [b.dataset.karte], ix: 0, davor: ansicht }); }
  if (b.dataset.stapel) { const s = daten.stapel.find(x => x.id === b.dataset.stapel); s.karten = b.checked ? [...new Set([...s.karten, k.id])] : s.karten.filter(id => id !== k.id); return speichern(); }
  if ('neuerStapel' in b.dataset) { if (await neuerStapel([k.id])) { const y = wo.scrollTop; fuelleTief(wo); wo.scrollTop = y; } return; }
  if (b.dataset.bearbeiten) return schreibeZettel(b.dataset.bearbeiten);
  if ('eigenesBild' in b.dataset) return zeigeBilder(id => { daten.bildtausch[k.id] = id; speichern(); neuesBild(wo); });
  if ('standardbild' in b.dataset) { delete daten.bildtausch[k.id]; speichern(); neuesBild(wo); }
}
function neuesBild(wo) {
  const k = karte(); leere(ix); $('.bild', artikel[ix]).className = `bild ${mitFoto(k) ? 'foto' : 'gezeichnet'}`; fuelle(ix); bewegung();
  if (wo.isConnected && wo.childElementCount) { const y = wo.scrollTop; fuelleTief(wo); wo.scrollTop = y; }
}
spalte.onclick = klickTief;
blatt.addEventListener('close', () => { document.activeElement?.blur?.(); const n = nachBlatt; nachBlatt = null; $('.blatt-inhalt', blatt).replaceChildren(); $('.blatt-inhalt', blatt).onclick = null; n?.(); bewegung(); });
let nachBlatt = null;
breit.addEventListener('change', () => { if (ix >= 0) { if (blatt.open) blatt.close(); zeigeSpalte(); knoepfe(); springe(ix, false); } });

// ---------- Knöpfe ----------
function knoepfe() {
  const k = karte(), t = $('#tiefer'); app.classList.toggle('am-ende', !k); app.classList.toggle('nur-teilen', k?.typ === 'foto');
  $('#zurueck').disabled = ix === 0 && !ansicht.davor; $('#zurueck').setAttribute('aria-label', ix === 0 && ansicht.davor ? 'Zurück' : 'Vorige Karte'); $('#weiter').disabled = ix >= artikel.length - 1;
  if (!k) return;
  $('#merken').setAttribute('aria-pressed', !!daten.gemerkt[k.id]);
  const wahl = zustandVon(k.id).zustand === 'wahl';
  t.textContent = verdeckt(k) ? 'Aufdecken' : !offen(k) ? 'Tiefer' : k.typ === 'zitatcheck' ? 'Auflösen' : wahl ? 'Tiefer' : k.typ === 'paradox' ? 'Rätseln' : 'Entscheiden';
  t.classList.toggle('immer', !!offen(k));
}
const weiter = d => { if (d < 0 && ix === 0 && ansicht.davor) { merkeGelesen(); return oeffne(ansicht.davor); } const z = ix + d; if (artikel[z]) { zeige(z, true); springe(z); } };   // sofort umschalten: „Weiter“ und gleich „Merken“ meint die neue Karte
$('#zurueck').onclick = () => weiter(-1); $('#weiter').onclick = () => weiter(1);
bahn.addEventListener('keydown', e => { if (e.target !== bahn) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); weiter(e.key === 'ArrowRight' ? 1 : -1); } });
$('#merken').onclick = () => { const id = karte().id, an = !daten.gemerkt[id]; merke(id, an); knoepfe(); sage(an ? 'Gemerkt. Die Karte kommt morgen als Frage zurück.' : 'Nicht mehr gemerkt'); };
$('#tiefer').onclick = () => {
  const k = karte(), z = zustandVon(k.id);
  if (verdeckt(k)) return setzeZustand(wiederStand(k.id, 'auf'));
  if (offen(k)) {
    if (k.typ === 'zitatcheck') return setzeZustand({ zustand: 'ergebnis', wahl: null });
    if (z.zustand === 'text') return setzeZustand({ zustand: 'wahl' });
    z.verraten = true; knoepfe(); zeigeSpalte();          // ohne Antwort weiterlesen ist erlaubt
  }
  if (breit.matches) return;
  const ziel = oeffneBlatt('Tiefer', ''); delete blatt.dataset.pfad; fuelleTief(ziel); ziel.scrollTop = 0; ziel.onclick = klickTief;
};
bahn.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.matches('.bild-tipp')) return zeigeVoll(karte());
  if (b.matches('.bild-knopf')) { const z = bilder.get(ix); if (z.werk.szene) z.werk.szene.start(); else { z.pause = !z.pause; bewegung(); } return; }
  if (b.dataset.wahl) return antworte(Number(b.dataset.wahl));
  if (b.dataset.sass) return werte(b.dataset.sass === '1');
  if ('zurueck' in b.dataset) return setzeZustand({ zustand: 'text' });
  if (b.dataset.hin) { const z = ansicht.ids.indexOf(b.dataset.hin); zeige(z, true); return springe(z); }
  if ('wiederholen' in b.dataset) return wiederhole();
  if ('nachschlag' in b.dataset) nachschlag();
});
function nachschlag() {
  const t = daten.tag, ab = t.ids.length, { ids, alte } = stelleZusammen({ karten: [...karten.values()], gelesen: daten.gelesen, schluessel: `${heute}/${ab}`, anzahl: 5, ausser: t.ids, davor: hol(t.ids.at(-1)).pfad });
  t.ids = [...t.ids, ...ids]; t.alte += alte; speichern(); oeffne({ art: 'heute', ids: t.ids, ix: ab });
}
function wiederhole() { heute = datumText(); const ids = offene(); if (ids.length) { if (ansicht.ids) merkeGelesen(); oeffne({ art: 'wieder', ids, ix: 0, davor: ansicht }); } }
const aktuell = () => Math.round(bahn.scrollLeft / bahn.clientWidth);
let ruhe; bahn.addEventListener('scroll', () => { clearTimeout(ruhe); ruhe = setTimeout(() => { if (ansicht.ids) zeige(aktuell(), true); }, 90); }, { passive: true });
let breite = 0; new ResizeObserver(() => { if (bahn.clientWidth !== breite) { breite = bahn.clientWidth; if (ix >= 0 && ansicht.ids) springe(ix, false); } }).observe(bahn);

for (const d of [blatt, bilderBlatt, voll]) {
  $('.zu', d).onclick = () => d.close();
  if (!('closedBy' in HTMLDialogElement.prototype)) d.addEventListener('click', e => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); });
}
/** Kleine Rückfrage. Liefert true, bei eingabe den Text, sonst null. */
function frage({ titel, text = '', ja, eingabe = null }) {
  const d = $('#frage'), feld = $('#frage-eingabe'); $('#frage-titel').textContent = titel; $('#frage-text').textContent = text; $('#frage-text').hidden = !text; $('#frage-ja').textContent = ja;
  feld.hidden = eingabe === null; feld.value = eingabe ?? ''; let antwort = null;
  return new Promise(fertig => {
    $('form', d).onsubmit = e => { e.preventDefault(); antwort = eingabe === null ? true : feld.value.trim() || null; if (antwort) d.close(); };
    $('#frage-nein').onclick = () => d.close(); d.onclose = () => { bewegung(); fertig(antwort); }; d.showModal(); bewegung(); if (eingabe !== null) feld.select();
  });
}

// ---------- Pfade, Stapel, Suche ----------
const such = { frage: '', typ: '', epoche: '', person: '' };
const wannWieder = id => { const w = daten.wiederholung[id]; return !w ? '' : !w.faellig ? 'sitzt' : w.faellig <= heute ? 'zur Wiederholung dran' : `kommt ${inTagen(tageZwischen(heute, w.faellig))} zurück`; };
const gemerkteIds = () => Object.entries(daten.gemerkt).filter(([id]) => hol(id)).sort((a, b) => b[1].localeCompare(a[1])).map(([id]) => id);
const zettelIds = () => Object.entries(daten.zettel).sort((a, b) => (b[1].erstellt ?? 0) - (a[1].erstellt ?? 0)).map(([id]) => id);
const haufen = () => daten.stapel.find(s => s.id === ansicht.id);
let gezeigt = [];                       // IDs in der Reihenfolge der Liste, zum Durchblättern
function zeigeListe() {
  heute = datumText(); const a = ansicht.art, mitNotiz = id => daten.notizen[id] ? 'mit Notiz' : '', dazu = (...t) => t.filter(Boolean).join(', ');
  if (a === 'pfade') liste.innerHTML = seite.pfadListe(pfade.filter(p => p.fertig).map(p => { const k = vomPfad(p.id); return { pfad: p, karten: k, gelesen: k.map(x => !!daten.gelesen[x.id]) }; }));
  if (a === 'stapel') { const n = naechste(daten, heute); liste.innerHTML = seite.stapelListe({ faellig: offene().length, inHeute: faellige(daten, heute).filter(id => daten.tag?.wieder.includes(id)).length, naechste: n && inTagen(tageZwischen(heute, n)), gemerkt: gemerkteIds().length, stapel: daten.stapel.map(s => ({ ...s, zahl: s.karten.filter(hol).length })), zettel: zettelIds().length, fotos: fotosGehen ? fotoListe.length : null }); }
  if (a === 'gemerkt') { gezeigt = gemerkteIds(); liste.innerHTML = seite.unterliste({ titel: 'Gemerkt', karten: gezeigt.map(hol), zusatz: k => dazu(wannWieder(k.id), mitNotiz(k.id)), leer: 'Noch leer. Das Lesezeichen unter jeder Karte legt sie hier ab.' }); }
  if (a === 'zettel') { gezeigt = zettelIds(); liste.innerHTML = seite.unterliste({ titel: 'Eigene Zettel', karten: gezeigt.map(hol), leer: 'Noch keiner. Schreib auf, was dir selbst durch den Kopf geht oder was du irgendwo gelesen hast.', taten: '<button type="button" class="haupt" data-zettel-neu>Zettel schreiben</button>' }); }
  if (a === 'haufen') { const s = haufen(); if (!s) return oeffne({ art: 'stapel' }); gezeigt = s.karten.filter(hol); liste.innerHTML = seite.unterliste({ titel: s.name, karten: gezeigt.map(hol), zusatz: k => mitNotiz(k.id), leer: 'Dieser Stapel ist leer. Karten legst du unter „Tiefer“ hinein.', taten: '<button type="button" class="neu" data-umbenennen>Umbenennen</button> <button type="button" class="neu" data-stapel-weg>Stapel löschen</button>' }); }
  if (a === 'suche') {
    const alle = alleKarten(), einmal = f => [...new Set(alle.flatMap(f))].filter(Boolean);
    liste.innerHTML = seite.suchSeite({ such, typen: Object.keys(TYP).filter(t => alle.some(k => k.typ === t)), epochen: ['antike', 'mittelalter', 'neuzeit', 'moderne', 'gegenwart'].filter(e => alle.some(k => k.epoche === e)), personen: einmal(k => leute(k).map(p => p.name)).sort((x, y) => x.localeCompare(y, 'de')) });
    const form = $('form', liste); form.onsubmit = e => { e.preventDefault(); $('input', form).blur(); }; form.oninput = () => { Object.assign(such, Object.fromEntries(new FormData(form))); zeigeTreffer(); }; zeigeTreffer();
  }
  liste.setAttribute('aria-label', $('h1', liste).textContent); liste.scrollTop = ansicht.scroll ?? 0;
}
const vomPfad = id => [...karten.values()].filter(k => k.pfad === id);
function zeigeTreffer() {
  const ziel = $('#treffer');
  if (!Object.values(such).some(v => v.trim())) {
    const n = {}; for (const k of karten.values()) for (const s of k.schlagworte) n[s] = (n[s] ?? 0) + 1;
    gezeigt = []; ziel.innerHTML = seite.stichworte(Object.entries(n).filter(([, z]) => z > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de')).slice(0, 14).map(([s]) => s)); return;
  }
  const funde = suche(alleKarten(), such.frage, such, daten.notizen); gezeigt = funde.map(f => f.karte.id); ziel.innerHTML = seite.treffer(funde);
}
async function neuerStapel(ids = []) {
  const name = await frage({ titel: 'Wie soll der Stapel heißen?', ja: 'Anlegen', eingabe: '' }); if (!name) return false;
  daten.stapel.push({ id: `s-${Date.now().toString(36)}`, name, karten: ids }); behalte(); speichern(); return true;
}
liste.onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.karte) return oeffne({ art: 'karten', ids: gezeigt, ix: gezeigt.indexOf(d.karte), davor: ansicht });
  if (d.oeffnePfad) { const ids = vomPfad(d.oeffnePfad).map(k => k.id); return oeffne({ art: 'karten', ids, ix: Math.max(0, ids.findIndex(id => !daten.gelesen[id])), davor: ansicht }); }
  if ('rueck' in d) return oeffne(ansicht.davor ?? { art: 'stapel' });
  if ('wiederholen' in d) return wiederhole();
  if (d.liste) return oeffne({ art: d.liste, davor: ansicht });
  if (d.haufen) return oeffne({ art: 'haufen', id: d.haufen, davor: ansicht });
  if ('bilder' in d) return zeigeBilder();
  if ('zettelNeu' in d) return schreibeZettel();
  if ('stapelAnlegen' in d) { if (await neuerStapel()) oeffne(ansicht); return; }
  if ('umbenennen' in d) { const s = haufen(), name = await frage({ titel: 'Stapel umbenennen', ja: 'Übernehmen', eingabe: s.name }); if (name) { s.name = name; speichern(); oeffne(ansicht); } return; }
  if ('stapelWeg' in d) { const s = haufen(); if (await frage({ titel: `Stapel „${s.name}“ löschen?`, text: 'Die Karten selbst bleiben erhalten, auch Lesezeichen und Notizen.', ja: 'Löschen' })) { daten.stapel = daten.stapel.filter(x => x !== s); speichern(); oeffne(ansicht.davor); } return; }
  if (d.stichwort) { such.frage = d.stichwort; oeffne(ansicht); }
};
for (const b of document.querySelectorAll('[data-bereich]')) b.onclick = () => { merkeGelesen(); b.dataset.bereich === 'heute' ? zeigeHeute() : oeffne({ art: b.dataset.bereich }); };

// ---------- Eigene Zettel ----------
function schreibeZettel(id = null) {
  const neu = !id; id ??= `zettel-${Date.now().toString(36)}`;
  const z = { titel: '', text: '', quelle: '', bild: null, erstellt: Date.now(), ...daten.zettel[id] }; let merken = neu || !!daten.gemerkt[id], weg = false;
  const ziel = oeffneBlatt(neu ? 'Zettel schreiben' : 'Zettel bearbeiten', 'zettel');
  const lesen = () => { const f = new FormData($('form', ziel)); for (const n of ['titel', 'text', 'quelle']) z[n] = f.get(n); merken = f.has('merken'); };
  // Wird laufend gesichert: Nichts geht verloren, wenn das Blatt zugeht oder die App verschwindet.
  const ab = () => { if (weg) return; if (z.titel.trim() || z.text.trim() || z.bild) { daten.zettel[id] = z; if (merken !== !!daten.gemerkt[id]) merke(id, merken); behalte(); } else entferneZettel(id); speichern(); };
  const male = () => {
    ziel.innerHTML = seite.zettelForm({ z, fotos: fotosGehen, gemerkt: merken, neu }); let warte; const form = $('form', ziel);
    form.oninput = () => { clearTimeout(warte); lesen(); warte = setTimeout(ab, 400); }; form.onsubmit = e => { e.preventDefault(); blatt.close(); };
  };
  ziel.onclick = async e => {
    const d = e.target.closest('button')?.dataset; if (!d) return;
    if ('zettelBild' in d) { lesen(); return zeigeBilder(foto => { z.bild = foto; ab(); male(); }); }
    if ('zettelOhne' in d) { lesen(); z.bild = null; ab(); return male(); }
    if ('zettelWeg' in d) { lesen(); if ((z.titel + z.text).trim() && !await frage({ titel: neu ? 'Zettel verwerfen?' : 'Zettel löschen?', text: 'Er lässt sich danach nicht zurückholen.', ja: neu ? 'Verwerfen' : 'Löschen' })) return; weg = true; entferneZettel(id); speichern(); blatt.close(); }
  };
  nachBlatt = () => { ab(); if (weg && ansicht.ids?.includes(id)) return ansicht.art === 'heute' ? zeigeHeute() : oeffne(ansicht.davor ?? { art: 'stapel' }); oeffne(ansicht); };
  male(); ziel.scrollTop = 0; if (neu) $('input', ziel).focus();
}
function entferneZettel(id) {
  for (const o of [daten.zettel, daten.gemerkt, daten.wiederholung]) delete o[id];
  for (const s of daten.stapel) s.karten = s.karten.filter(x => x !== id);
}

// ---------- Meine Bilder ----------
let vorschau = [];
const frei = () => { for (const f of vorschau) URL.revokeObjectURL(f.url); vorschau = []; };
async function ladeFotos() { try { fotoListe = await fotos.liste(); } catch { fotoListe = []; } }
let offenerLauf = null;
function zeigeBilder(waehlen = null) {
  const ziel = $('.blatt-inhalt', bilderBlatt), sag = t => { const p = $('#foto-stand'); if (p && offenerLauf === lauf) p.textContent = t; }; let stand = '';
  const lauf = offenerLauf = {};        // Übernehmen läuft weiter, auch wenn das Blatt zugeht oder neu aufgeht
  const male = async () => {
    await ladeFotos(); if (offenerLauf !== lauf) { if (stand) melde(stand); return LISTEN.has(ansicht.art) && !$('dialog[open]') && oeffne(ansicht); }
    frei(); vorschau = fotoListe.map(f => ({ id: f.id, url: URL.createObjectURL(f.klein) }));
    ziel.innerHTML = seite.bilderSeite({ fotos: vorschau, waehlen: !!waehlen }); sag(stand);
  };
  ziel.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.foto) { if (waehlen) { bilderBlatt.close(); return waehlen(b.dataset.foto); } return einFoto(b.dataset.foto); }
    if ('fotoNeu' in b.dataset) {
      let r; try { r = await fotos.auswaehlen((n, von) => { b.disabled = true; sag(`Foto ${n} von ${von} wird übernommen …`); }); } catch { r = { neu: [], unlesbar: 0, voll: false, gewaehlt: 0 }; stand = 'Der Fotospeicher ist gerade nicht erreichbar.'; }
      if (r.gewaehlt) { behalte(); const n = new Set(r.neu).size; stand = [n ? `${n === 1 ? 'Ein Foto' : `${n} Fotos`} übernommen.` : '', r.unlesbar ? `${r.unlesbar === 1 ? 'Ein Bild' : `${r.unlesbar} Bilder`} konnte ich nicht lesen.` : '', r.voll ? 'Der Speicher ist voll. Lösch ein paar Fotos oder schaff Platz auf dem Gerät.' : ''].filter(Boolean).join(' '); }
      return male();
    }
    if ('fotosWeg' in b.dataset && await frage({ titel: fotoListe.length === 1 ? 'Foto löschen?' : `Alle ${fotoListe.length} Fotos löschen?`, text: 'Sie verschwinden nur aus Denkzettel. Deine Originale bleiben.', ja: 'Löschen' })) { for (const f of fotoListe) await fotos.entferne(f.id).catch(() => {}); fotoWeg(fotoListe.map(f => f.id)); stand = 'Gelöscht.'; male(); }
  };
  const einFoto = async id => {
    const f = { id, typ: 'foto', pfad: 'ende', bild: { alt: 'dein Foto' } }; zeigeVoll(f, id);
    const l = Object.assign(document.createElement('button'), { type: 'button', className: 'haupt voll-tat', textContent: 'Foto löschen' }); voll.append(l); voll.addEventListener('close', () => l.remove(), { once: true });
    l.onclick = async () => { if (!await frage({ titel: 'Foto löschen?', text: 'Es verschwindet nur aus Denkzettel. Dein Original bleibt.', ja: 'Löschen' })) return; await fotos.entferne(id).catch(() => {}); fotoWeg([id]); voll.close(); stand = 'Gelöscht.'; male(); };
  };
  bilderBlatt.onclose = () => { offenerLauf = null; frei(); ziel.replaceChildren(); ziel.onclick = null; bewegung(); if (waehlen) return; if (blatt.open && $('.einst', blatt)) zeigeEinstellungen(); if (LISTEN.has(ansicht.art) || ansicht.ids.some(id => !hol(id))) (ansicht.art === 'heute' ? zeigeHeute : () => oeffne(ansicht))(); };
  ziel.replaceChildren(); bilderBlatt.showModal(); bewegung(); male();
}
// Gelöschte Fotos überall austragen, die Karten zeigen dann wieder ihr Standardbild.
function fotoWeg(ids) {
  for (const [k, f] of Object.entries(daten.bildtausch)) if (ids.includes(f)) delete daten.bildtausch[k];
  for (const z of Object.values(daten.zettel)) if (ids.includes(z.bild)) z.bild = null;
  if (daten.tag) { const vorher = daten.tag.ids.length; daten.tag.ids = daten.tag.ids.filter(id => !ids.some(f => id.startsWith(`foto/${f}/`))); daten.tag.grund = Math.min(daten.tag.grund, daten.tag.grund - vorher + daten.tag.ids.length); if (ansicht.art === 'heute') ansicht = { ...ansicht, ids: daten.tag.ids, ix: 0 }; }
  speichern();
}

// ---------- Einstellungen und Sicherung ----------
function wendeAn() {
  const { farbe, schrift } = daten.einstellungen; $('meta[name="color-scheme"]').content = farbe === 'hell' ? 'light' : farbe === 'dunkel' ? 'dark' : 'light dark'; document.documentElement.dataset.schrift = schrift;
  try { localStorage.setItem('denkzettel:ansicht', JSON.stringify({ farbe, schrift })); } catch { /* gilt dann nur bis zum Schließen */ }
  if (ansicht) farbeOben();
}
const offlineStand = () => { const p = $('#offline-stand'); if (p) p.textContent = seite.offlineText(offline.stand); };
function zeigeEinstellungen() {
  const ziel = oeffneBlatt('Einstellungen', 'ende'), y = ziel.scrollTop;
  ziel.innerHTML = seite.einstellungen({ e: daten.einstellungen, fotos: fotosGehen ? fotoListe.length : null, fotoGroesse: groesse(fotoListe.reduce((s, f) => s + f.groesse, 0) * 4 / 3), offline: '', lose: navigator.standalone === false });
  offlineStand(); ziel.scrollTop = y;
  ziel.onchange = e => { const { name, value, checked } = e.target; if (!(name in daten.einstellungen)) return; daten.einstellungen[name] = name === 'anzahl' ? Number(value) : name === 'fotokarte' ? checked : value; speichern(); wendeAn(); };
  ziel.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('bilder' in b.dataset) return zeigeBilder();
    if ('sichern' in b.dataset) return erstelleSicherung(b, $('[name=mitfotos]', ziel)?.checked);
    if ('einspielen' in b.dataset) return spieleEin();
    if ('allesWeg' in b.dataset) return allesWeg();
  };
}
$('#einstellungen').onclick = zeigeEinstellungen;
let sicherungsUrl = null;
async function erstelleSicherung(knopf, mitFotos) {
  const sag = t => { const p = $('#sicher-stand'); if (p) p.textContent = t; }; knopf.disabled = true; sag('Einen Moment …');
  try {
    merkeGelesen(); const alle = []; let fehlt = 0;
    if (mitFotos) for (const f of fotoListe) { const blob = await fotos.lade(f.id).catch(() => null); blob ? alle.push({ id: f.id, erstellt: f.erstellt, blob }) : fehlt++; }
    const blob = await packe(daten, alle), name = `denkzettel-${datumText()}.json`, datei = new File([blob], name, { type: 'application/json' });
    // Zweiter Tipp nötig: Das Teilen-Menü öffnet sich nur direkt aus einem Tipp heraus, nicht nach dem Packen.
    const los = Object.assign(document.createElement('a'), { className: 'haupt', textContent: `${name} sichern`, download: name, href: '#' });
    URL.revokeObjectURL(sicherungsUrl); los.href = sicherungsUrl = URL.createObjectURL(datei);
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [datei] })) los.onclick = e => { e.preventDefault(); navigator.share({ files: [datei] }).catch(f => { if (f.name !== 'AbortError') melde('Das Sichern hat nicht geklappt.'); }); };
    const p = $('#sicher-stand'); if (!p) return;
    p.textContent = `Fertig, ${groesse(blob.size)}: ${zaehle(daten, alle.length)}.${fehlt ? ` ${fehlt} Fotos waren nicht lesbar und fehlen.` : ''}`; p.append(document.createElement('br'), los); los.focus();
  } catch { sag('Die Sicherung ließ sich nicht erstellen.'); } finally { knopf.disabled = false; }
}
const waehleDatei = () => new Promise(ja => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json', hidden: true }); i.onchange = () => { i.remove(); ja(i.files[0]); }; i.oncancel = () => { i.remove(); ja(null); }; document.body.append(i); i.click(); });
async function spieleEin() {
  const datei = await waehleDatei(); if (!datei) return;
  let s; try { s = lies(await datei.text()); } catch (f) { return melde(f.message); }
  const wann = s.erstellt ? ` vom ${s.erstellt.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
  if (!await frage({ titel: `Sicherung${wann} einspielen?`, text: `In der Sicherung: ${zaehle(s.daten, s.fotos.length)}. Auf diesem Gerät: ${zaehle(daten, fotoListe.length)}. Der Stand auf diesem Gerät wird ersetzt, Fotos kommen nur dazu.${s.kaputt ? ` ${s.kaputt} Fotos in der Datei sind beschädigt.` : ''}`, ja: 'Ersetzen' })) return;
  let fehlt = s.kaputt; for (const f of s.fotos) try { await fotos.aufnehmen(f.blob, f); } catch { fehlt++; }
  daten = s.daten; gesperrt = false; behalte(); await neuerStand();
  melde(`Sicherung eingespielt: ${zaehle(daten, s.fotos.length)}.${fehlt ? ` ${fehlt} Fotos fehlen, dort zeigt die App das Standardbild.` : ''}`);
}
async function neuerStand() { zustand.clear(); await ladeFotos(); speichern(); wendeAn(); ix = -1; ansicht = null; halteAlles(); if (blatt.open) { nachBlatt = null; blatt.close(); } zeigeHeute(); }
async function allesWeg() {
  if (!await frage({ titel: 'Wirklich alles löschen?', text: `Weg sind dann: ${zaehle(daten, fotoListe.length)}. Ohne Sicherung kommt nichts davon zurück.`, ja: 'Alles löschen' })) return;
  for (const f of fotoListe) await fotos.entferne(f.id).catch(() => {});
  try { loesche(localStorage); } catch { /* gesperrter Speicher ist schon leer */ }
  daten = leer(); gesperrt = false; Object.assign(such, { frage: '', typ: '', epoche: '', person: '' }); await neuerStand(); melde('Alles gelöscht. Die App fängt neu an.');
}

// ---------- Teilen: immer nur Text, nie ein Foto ----------
$('#teilen').onclick = async () => {
  const k = karte(), q = k.quelle, text = [k.titel, k.text, k.typ === 'zitatcheck' ? k.aufloesung : '', q?.werk ? `Quelle: ${q.werk}${q.stelle ? `, ${q.stelle}` : ''}` : ''].filter(Boolean).join('\n\n');
  try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); melde('Text kopiert.'); } }
  catch (f) { if (f.name !== 'AbortError') melde('Teilen hat nicht geklappt.'); }
};

// ---------- Start ----------
document.addEventListener('visibilitychange', () => {
  if (!ansicht) return;
  if (document.hidden) merkeGelesen();
  else { gesehen = Date.now(); if (datumText() !== heute && !$('dialog[open]')) { zustand.clear(); if (ansicht.art === 'heute') return zeigeHeute(); if (LISTEN.has(ansicht.art)) return oeffne(ansicht); } }
  if (ansicht.ids) bewegung();
});
addEventListener('pagehide', () => { if (ansicht) merkeGelesen(); });
ruhig.addEventListener('change', () => { if (ansicht?.ids) bewegung(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (ansicht) farbeOben(); });
// Zweites Fenster derselben App: dessen Stand übernehmen, statt ihn zu überschreiben.
addEventListener('storage', e => { if (e.key === 'denkzettel:daten' && daten) daten = lade(localStorage).daten; });

async function start() {
  try {
    [pfade, fragen] = await Promise.all([hole('pfade.json'), hole('fotofragen.json')]);
    karten = new Map((await Promise.all(pfade.map(p => hole(p.datei)))).flat().map(k => [k.id, k]));
  } catch { bahn.innerHTML = '<div class="fehler"><h1>Keine Karten</h1><p>Die Inhalte ließen sich nicht laden. Prüf die Verbindung und versuch es noch einmal.</p><button type="button" class="haupt">Noch einmal</button></div>'; $('.fehler button').onclick = () => location.reload(); return; }
  for (const k of karten.values()) if (!k.bild.datei && !SZENEN[k.id]) console.warn(`Kein Bild für ${k.id}`);
  const stand = lade(localStorageSicher()); daten = stand.daten; gesperrt = !!stand.gesperrt; if (stand.meldung) melde(stand.meldung);
  wendeAn();
  if (fotosGehen) await Promise.race([ladeFotos(), new Promise(ja => setTimeout(ja, 1500))]);   // iOS lässt den Fotospeicher beim Kaltstart manchmal warten
  const einzeln = new URLSearchParams(location.search).get('karte');   // z. B. ?karte=stoa-08, praktisch zum Durchsehen
  if (karten.has(einzeln)) { tagesausgabe(); oeffne({ art: 'karten', ids: [einzeln], ix: 0, davor: { art: 'heute', ids: daten.tag.ids, ix: Math.min(daten.tag.stelle, daten.tag.ids.length) } }); } else zeigeHeute();
  offline.starte({
    geaendert() {
      offlineStand(); if (!offline.stand.bereit) return;
      try { if (!localStorage.getItem('denkzettel:offline')) { localStorage.setItem('denkzettel:offline', '1'); if ($('#meldung').hidden) melde('Offline bereit. Ab jetzt geht die App auch ohne Netz.'); } } catch { /* dann eben ohne Hinweis */ }
    },
    neueAusgabe: laden => melde('Neue Ausgabe verfügbar.', 'Jetzt laden', laden),
  });
}
start();
