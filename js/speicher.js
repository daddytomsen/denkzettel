// Persönliche Daten. Liegen nur auf diesem Gerät und sind strikt von den Inhalten getrennt.
export const VERSION = 1;
const ORT = 'denkzettel:daten', SICHERUNG = 'denkzettel:sicherung', DEFEKT = 'denkzettel:defekt';
export const leer = () => ({ version: VERSION, tag: null, gelesen: {}, gemerkt: {}, antworten: {}, notizen: {} });

const istObjekt = x => !!x && typeof x === 'object' && !Array.isArray(x);
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const nur = (o, passt) => Object.fromEntries(Object.entries(istObjekt(o) ? o : {}).filter(([, v]) => passt(v)));
const texte = a => Array.isArray(a) && a.every(x => typeof x === 'string');

/** Behält alles Lesbare und lässt nur kaputte Einzelteile weg. Wirft, wenn es gar keine Denkzettel-Daten sind. */
export function pruefe(roh) {
  if (!istObjekt(roh) || !Number.isInteger(roh.version)) throw new Error('Keine Denkzettel-Daten');
  if (roh.version > VERSION) throw new Error('Daten stammen aus einer neueren App-Version');
  const t = roh.tag, tagGut = istObjekt(t) && TAG.test(t.datum) && texte(t.ids) && t.ids.length > 0;
  return {
    ...roh, version: VERSION,
    tag: tagGut ? { ...t, stelle: Number.isInteger(t.stelle) && t.stelle >= 0 ? t.stelle : 0, alte: Number(t.alte) || 0 } : null,
    gelesen: nur(roh.gelesen, v => istObjekt(v) && TAG.test(v.zuletzt)),
    gemerkt: nur(roh.gemerkt, v => TAG.test(v)),
    antworten: nur(roh.antworten, v => Array.isArray(v) && v.every(a => istObjekt(a) && TAG.test(a.tag) && Number.isInteger(a.wahl))),
    notizen: nur(roh.notizen, v => typeof v === 'string'),
  };
}

/** Lädt die Daten. Sind sie beschädigt, bleiben sie unter eigenem Namen liegen und die letzte Sicherung springt ein. */
export function lade(lager) {
  let roh;
  try { roh = lager.getItem(ORT); } catch { return { daten: leer(), meldung: 'Dieses Gerät erlaubt der App keinen Speicher. Gemerktes und Notizen gehen beim Schließen verloren.' }; }
  if (roh === null) return { daten: leer(), meldung: '' };
  try { return { daten: pruefe(JSON.parse(roh)), meldung: '' }; } catch { /* weiter unten retten */ }
  try { lager.setItem(DEFEKT, roh); } catch { /* voll: dann bleibt wenigstens die Sicherung */ }
  try { return { daten: pruefe(JSON.parse(lager.getItem(SICHERUNG))), meldung: 'Deine Daten waren beschädigt. Ich habe die letzte Sicherung geladen.' }; }
  catch { return { daten: leer(), meldung: 'Deine Daten waren beschädigt und ließen sich nicht retten. Die App fängt neu an, der alte Stand liegt noch auf dem Gerät.' }; }
}

/** Schreibt die Daten. Einmal am Tag wandert der vorige gute Stand in die Sicherung. */
export function sichere(lager, daten, heute) {
  try {
    const alt = lager.getItem(ORT);
    if (alt && lager.getItem(SICHERUNG + ':tag') !== heute) {
      let gut = true; try { pruefe(JSON.parse(alt)); } catch { gut = false; }
      if (gut) { lager.setItem(SICHERUNG, alt); lager.setItem(SICHERUNG + ':tag', heute); }
    }
    lager.setItem(ORT, JSON.stringify(daten));
    return true;
  } catch { return false; }
}
