// Prüft alle Karten. Aufruf: node tools/pruefe.mjs   (Rückgabewert 1 bei Fehlern)
import { readFile, stat } from 'node:fs/promises';
import { SZENEN } from '../js/zeichnungen.js';

const wurzel = new URL('../', import.meta.url);
const lies = async p => JSON.parse(await readFile(new URL(p, wurzel), 'utf8'));
const worte = t => (t.match(/[\p{L}\p{N}][\p{L}\p{N}’'.,:-]*/gu) ?? []).length;
const TYPEN = ['gedanke', 'experiment', 'paradox', 'zitatcheck', 'zoff', 'wort', 'uebung'];
const PFLICHT = ['id', 'typ', 'pfad', 'titel', 'text', 'epoche', 'tiefer', 'einwand', 'frage', 'quelle', 'pruefstatus', 'schlagworte', 'verwandt', 'bild'];
const KALENDER = [/in einer welt, in der/i, /es geht nicht (nur )?(um|darum)[^.]*sondern/i, /!/, /\bachtsamkeit\b/i, /\bkomfortzone\b/i, /beste version/i];

export async function pruefe() {
  const fehler = [], hinweise = [], alle = [], zahl = { offen: 0, platzhalter: 0 };
  for (const p of await lies('content/pfade.json')) for (const k of await lies('content/' + p.datei)) alle.push({ ...k, _pfad: p.id });
  const ids = new Set();
  for (const k of alle) {
    const f = m => fehler.push(`${k.id ?? '(ohne ID)'}: ${m}`), h = m => hinweise.push(`${k.id}: ${m}`);
    if (ids.has(k.id)) f('ID doppelt'); ids.add(k.id);
    const leer = PFLICHT.filter(x => k[x] == null || k[x] === '' || (Array.isArray(k[x]) && !k[x].length));
    if (leer.length) { f('fehlt: ' + leer.join(', ')); continue; }
    if (!k.person && !k.personen?.length) f('person oder personen fehlt');
    if (!TYPEN.includes(k.typ)) f(`unbekannter Typ „${k.typ}“`);
    if (k.pfad !== k._pfad) f(`steht in der Datei von „${k._pfad}“, gehört aber zu „${k.pfad}“`);
    const laenge = (n, w, von, bis) => { if (w < von || w > bis) f(`${n} hat ${w} Wörter, erlaubt ${von}–${bis}`); };
    k.typ === 'zitatcheck' ? laenge('Vorderseite', worte(k.text), 10, 40) : laenge('Vorderseite', worte(k.text), 45, 90);
    if (k.typ !== 'zitatcheck') laenge('Titel', worte(k.titel), 1, 6);
    laenge('Tiefer', worte([].concat(k.tiefer).join(' ')), 120, 220);
    if (['experiment', 'zitatcheck'].includes(k.typ) && !(k.wahl?.length >= 2 && k.wahl.every(w => w.antwort && w.haken))) f('Auswahl unvollständig');
    if (k.typ === 'zitatcheck' && (k.wahl?.filter(w => w.richtig === true).length !== 1 || !k.aufloesung)) f('genau eine richtige Antwort und eine Auflösung nötig');
    if (!k.quelle.werk || !k.quelle.stelle) f('Quelle braucht Werk und Stelle');
    if (!['geprueft', 'offen'].includes(k.pruefstatus)) f(`Prüfstatus „${k.pruefstatus}“ unbekannt`);
    if (k.pruefstatus === 'geprueft' && !/^https:\/\//.test(k.pruefquelle ?? '')) f('„geprueft“ ohne Link in pruefquelle');
    if (k.pruefstatus === 'offen') { zahl.offen++; h('Quelle noch offen'); }
    const alles = [k.titel, k.text, ...[].concat(k.tiefer), k.einwand, k.frage, k.aufloesung ?? '', ...(k.wahl ?? []).map(w => w.haken)].join('\n');
    for (const r of KALENDER) if (r.test(alles)) h(`Ton prüfen: „${alles.match(r)[0]}“`);
    const b = k.bild;
    for (const x of ['alt', 'herkunft', 'lizenz']) if (!b[x]) f(`Bild ohne ${x}`);
    if (b.art === 'fundstueck' && !/^https:\/\//.test(b.link ?? '')) f('Fundstück ohne Link zum Museum');
    if (!b.datei) { if (!SZENEN[k.id]) f('weder Bild noch Zeichnung'); if (b.art === 'gemaelde') { zahl.platzhalter++; h('Gemälde fehlt, Ersatzzeichnung läuft'); } }
    for (const d of [b.datei, b.vordergrund].filter(Boolean)) {
      const s = await stat(new URL(d.startsWith('bilder/') ? d : 'bilder/' + d, wurzel)).catch(() => null);
      if (!s) f(`Bilddatei fehlt: ${d}`); else if (s.size > 180 * 1024) f(`${d} ist ${Math.round(s.size / 1024)} KB groß, erlaubt 180`);
    }
  }
  for (const k of alle) for (const v of k.verwandt ?? []) { if (!ids.has(v)) fehler.push(`${k.id}: verwandt mit „${v}“, die gibt es nicht`); if (v === k.id) fehler.push(`${k.id}: mit sich selbst verwandt`); }
  return { karten: alle.length, fehler, hinweise, ...zahl };
}

if (process.argv[1]?.endsWith('pruefe.mjs')) {
  const e = await pruefe();
  if (e.fehler.length) console.log('Fehler\n  ' + e.fehler.join('\n  '));
  if (e.hinweise.length) console.log('Hinweise\n  ' + e.hinweise.join('\n  '));
  console.log(`\n${e.karten} Karten, ${e.fehler.length} Fehler, ${e.offen} Quellen offen, ${e.platzhalter} Gemälde fehlen`);
  process.exitCode = e.fehler.length ? 1 : 0;
}
