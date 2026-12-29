// Suche: reine Funktionen. Umlaute, Akzente und Groß-/Kleinschreibung sind egal.
const schlicht = t => t.toLowerCase().replaceAll('ß', 'ss').normalize('NFD').replace(/\p{M}/gu, '');
const kurz = t => schlicht(t).replace(/([aou])e/g, '$1');         // „ueber“ findet „über“
/** Beide Schreibweisen eines Textes, damit „Quelle“ und „elle“ genauso gefunden werden wie „ueber“. */
const formen = t => [schlicht(t), kurz(t)];
const trifft = (feld, wort) => feld[0].includes(wort[0]) || feld[1].includes(wort[1]);

export const leute = k => k.personen ?? (k.person ? [k.person] : []);

/**
 * karten: Liste, notizen: { id: Text }, filter: { typ, epoche, person } (leer = alle).
 * Alle Wörter müssen vorkommen. Ergebnis: [{ karte, notiz }], Treffer im Titel zuerst; notiz = nur die Notiz passt.
 */
export function suche(karten, frage = '', { typ = '', epoche = '', person = '' } = {}, notizen = {}) {
  const worte = frage.trim().split(/\s+/).filter(Boolean).map(formen), aus = [];
  for (const k of karten) {
    if (typ && k.typ !== typ || epoche && k.epoche !== epoche || person && !leute(k).some(p => p.name === person)) continue;
    const felder = [k.titel, [...leute(k).map(p => p.name), ...(k.schlagworte ?? [])].join(' · '), k.text, notizen[k.id] ?? ''].map(formen);
    const rang = worte.map(w => felder.findIndex(f => trifft(f, w)));
    if (rang.includes(-1)) continue;
    aus.push({ karte: k, notiz: rang.some(r => r === 3), rang: rang.length ? Math.max(...rang) : 0 });
  }
  return aus.sort((a, b) => a.rang - b.rang).map(({ karte, notiz }) => ({ karte, notiz }));
}
