// Wiederholung gemerkter Karten: reine Funktionen, ohne Bildschirm und Speicher.
export const ABSTAENDE = [1, 3, 7, 21, 60];
export const AM_TAG = 2;                // höchstens so viele stehen in „Heute“, der Rest wartet unter „Stapel“

export function plusTage(tag, n) {
  const [j, m, t] = tag.split('-').map(Number), d = new Date(Date.UTC(j, m - 1, t + n));
  return d.toISOString().slice(0, 10);
}
export const tageZwischen = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/** Neu gemerkt: Die Karte kommt morgen zum ersten Mal zurück. */
export const anfang = heute => ({ stufe: 0, faellig: plusTage(heute, ABSTAENDE[0]) });

/** „Saß“ hebt eine Stufe an, „Weg“ geht zurück auf die erste. Nach der letzten Stufe ist die Karte fertig (faellig: null). */
export function bewerte(stand, sass, heute) {
  const stufe = sass ? stand.stufe + 1 : 0;
  return { stufe, faellig: stufe < ABSTAENDE.length ? plusTage(heute, ABSTAENDE[stufe]) : null, am: heute, sass };
}

/** IDs der fälligen Karten, die am längsten wartende zuerst. */
export function faellige({ gemerkt, wiederholung }, heute) {
  return Object.keys(gemerkt).filter(id => wiederholung[id]?.faellig && wiederholung[id].faellig <= heute)
    .sort((a, b) => wiederholung[a].faellig.localeCompare(wiederholung[b].faellig) || a.localeCompare(b));
}
/** Tag der nächsten Wiederholung nach heute, oder null. */
export const naechste = ({ gemerkt, wiederholung }, heute) =>
  Object.keys(gemerkt).map(id => wiederholung[id]?.faellig).filter(f => f && f > heute).sort()[0] ?? null;

export const inTagen = n => n <= 0 ? 'heute' : n === 1 ? 'morgen' : `in ${n} Tagen`;
