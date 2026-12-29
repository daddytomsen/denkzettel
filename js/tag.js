// Tagesausgabe: reine Funktionen ohne Bildschirm und Speicher, damit sie sich testen lassen.
const RAETSEL = new Set(['experiment', 'paradox']);
export const istRaetsel = k => RAETSEL.has(k.typ);

export function datumText(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

// Zufall mit Startwert: dasselbe Datum ergibt dieselbe Reihenfolge.
export function wuerfel(text) {
  let h = 1779033703;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 3432918353), h = h << 13 | h >>> 19;
  return () => {
    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const mische = (liste, zufall) => {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Reiht so, dass nie zwei Karten desselben Pfads aufeinander folgen (solange das möglich ist).
function reihe(karten, davor) {
  const rest = [...karten], aus = [];
  let letzter = davor;
  while (rest.length) {
    const menge = {}; for (const k of rest) menge[k.pfad] = (menge[k.pfad] || 0) + 1;
    const erlaubt = rest.filter(k => k.pfad !== letzter);
    const wahl = (erlaubt.length ? erlaubt : rest).reduce((a, b) => menge[b.pfad] > menge[a.pfad] ? b : a);
    aus.push(wahl); rest.splice(rest.indexOf(wahl), 1); letzter = wahl.pfad;
  }
  return aus;
}

/**
 * Stellt eine Ausgabe zusammen: ein Experiment oder Paradox, der Rest gemischt, Ungelesenes zuerst.
 * gelesen: { [id]: { zuletzt: 'JJJJ-MM-TT' } }, ausser: IDs, die nicht vorkommen dürfen,
 * davor: Pfad der Karte, die direkt vor dieser Ausgabe steht, fest: Karten, die auf jeden Fall dabei sind
 * (fällige Wiederholungen, Foto-Karte) und in der Anzahl mitzählen.
 * Ergebnis: { ids, alte } – alte = Anzahl bereits gelesener Karten, ohne die festen.
 */
export function stelleZusammen({ karten, gelesen = {}, schluessel, anzahl = 5, ausser = [], davor = null, fest = [] }) {
  const zufall = wuerfel(schluessel), weg = new Set([...ausser, ...fest.map(k => k.id)]);
  const pool = mische(karten.filter(k => !weg.has(k.id)), zufall);
  const alt = k => gelesen[k.id] ? 1 : 0;
  // Ungelesene vorn, danach die Karten, die am längsten zurückliegen.
  pool.sort((a, b) => alt(a) - alt(b) || (alt(a) ? gelesen[a.id].zuletzt.localeCompare(gelesen[b.id].zuletzt) : 0));

  const n = Math.min(anzahl, pool.length + fest.length), aus = [], jePfad = {};
  const nimm = k => { aus.push(k); jePfad[k.pfad] = (jePfad[k.pfad] || 0) + 1; };
  fest.slice(0, n).forEach(nimm);
  const hoechstens = Math.ceil(n / 2);
  const raetsel = pool.find(istRaetsel);
  if (raetsel && aus.length < n) nimm(raetsel);
  while (aus.length < n) {
    const offen = pool.filter(k => !aus.includes(k)), ruhig = offen.filter(k => !istRaetsel(k));
    const passt = ruhig.filter(k => (jePfad[k.pfad] || 0) < hoechstens);
    const neue = passt.filter(k => !alt(k)), feld = neue.length ? neue : passt;
    // Aus dem bisher seltensten Pfad ziehen, damit die Ausgabe gemischt bleibt.
    const k = feld.length ? feld.reduce((a, b) => (jePfad[b.pfad] || 0) < (jePfad[a.pfad] || 0) ? b : a)
      : offen.find(x => (jePfad[x.pfad] || 0) < hoechstens) ?? ruhig[0] ?? offen[0];
    nimm(k);
  }
  return { ids: reihe(aus, davor).map(k => k.id), alte: aus.filter(k => !fest.includes(k) && alt(k)).length };
}

/** Foto-Karte des Tages: Fotos und Fragen laufen reihum, damit sich nichts schnell wiederholt. */
export function fotoDesTages(fotos, fragen, heute) {
  if (!fotos.length || !fragen) return null;
  const tag = Math.round(Date.parse(heute) / 864e5), reihum = (liste, name) => mische(liste, wuerfel(name))[tag % liste.length];
  return { foto: reihum([...fotos].sort(), 'foto'), frage: reihum(Array.from({ length: fragen }, (_, i) => i), 'frage') };
}

const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
/** Satz zur früheren Antwort, oder '' wenn es keine von einem anderen Tag gibt. */
export function fruehereAntwort(verlauf = [], heute, wahl) {
  const vorher = verlauf.filter(a => a.tag < heute).at(-1);
  if (!vorher) return '';
  const [j, m, t] = vorher.tag.split('-').map(Number), [hj, hm] = heute.split('-').map(Number);
  const wann = j === hj && m === hm ? `Am ${t}. ${MONATE[m - 1]}` : j === hj || (hj - j === 1 && m > hm) ? `Im ${MONATE[m - 1]}` : `Im ${MONATE[m - 1]} ${j}`;
  return vorher.wahl === wahl ? `${wann} hast du genauso entschieden.` : `${wann} hast du anders entschieden.`;
}
