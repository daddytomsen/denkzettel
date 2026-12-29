// Persönliche Daten. Liegen nur auf diesem Gerät und sind strikt von den Inhalten getrennt.
import { anfang } from './wiederholung.js';
export const VERSION = 2;               // 2: Wiederholung, Stapel, eigene Zettel, eigene Bilder, Einstellungen
const ORT = 'denkzettel:daten', SICHERUNG = 'denkzettel:sicherung', DEFEKT = 'denkzettel:defekt';
export const STANDARD = { farbe: 'auto', schrift: 'normal', anzahl: 5, fotokarte: true };
const ERLAUBT = { farbe: ['auto', 'hell', 'dunkel'], schrift: ['normal', 'gross', 'riesig'], anzahl: [3, 5, 7, 10], fotokarte: [true, false] };
export const leer = () => ({ version: VERSION, tag: null, gelesen: {}, gemerkt: {}, antworten: {}, notizen: {}, wiederholung: {}, stapel: [], zettel: {}, bildtausch: {}, denktage: { anzahl: 0, zuletzt: '' }, einstellungen: { ...STANDARD } });

const istObjekt = x => !!x && typeof x === 'object' && !Array.isArray(x);
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const nur = (o, passt) => Object.fromEntries(Object.entries(istObjekt(o) ? o : {}).filter(([, v]) => passt(v)));
const texte = a => Array.isArray(a) && a.every(x => typeof x === 'string');

/** Behält alles Lesbare und lässt nur kaputte Einzelteile weg. Wirft, wenn es gar keine Denkzettel-Daten sind. */
export function pruefe(roh) {
  if (!istObjekt(roh) || !Number.isInteger(roh.version)) throw new Error('Keine Denkzettel-Daten');
  if (roh.version > VERSION) throw new Error('Daten stammen aus einer neueren App-Version');
  const gelesen = nur(roh.gelesen, v => istObjekt(v) && TAG.test(v.zuletzt)), gemerkt = nur(roh.gemerkt, v => TAG.test(v));
  const wiederholung = nur(roh.wiederholung, v => istObjekt(v) && Number.isInteger(v.stufe) && v.stufe >= 0 && (v.faellig === null || TAG.test(v.faellig)));
  for (const [id, tag] of Object.entries(gemerkt)) wiederholung[id] ??= anfang(tag);     // Gemerktes aus Version 1
  const lesetage = new Set(Object.values(gelesen).flatMap(v => [v.erst, v.zuletzt]).filter(x => TAG.test(x)));
  const e = istObjekt(roh.einstellungen) ? roh.einstellungen : {};
  const t = roh.tag, tagGut = istObjekt(t) && TAG.test(t.datum) && texte(t.ids) && t.ids.length > 0;
  return {
    ...roh, version: VERSION,
    tag: tagGut ? { ...t, stelle: Number.isInteger(t.stelle) && t.stelle >= 0 ? t.stelle : 0, alte: Number(t.alte) || 0, wieder: texte(t.wieder) ? t.wieder : [] } : null,
    gelesen, gemerkt, wiederholung,
    antworten: nur(roh.antworten, v => Array.isArray(v) && v.every(a => istObjekt(a) && TAG.test(a.tag) && Number.isInteger(a.wahl))),
    notizen: nur(roh.notizen, v => typeof v === 'string'),
    stapel: (Array.isArray(roh.stapel) ? roh.stapel : []).filter(s => istObjekt(s) && typeof s.id === 'string' && typeof s.name === 'string' && texte(s.karten)),
    zettel: nur(roh.zettel, v => istObjekt(v) && typeof v.titel === 'string' && typeof v.text === 'string'),
    bildtausch: nur(roh.bildtausch, v => typeof v === 'string'),
    denktage: Number.isInteger(roh.denktage?.anzahl) && roh.denktage.anzahl >= 0 ? { anzahl: roh.denktage.anzahl, zuletzt: TAG.test(roh.denktage.zuletzt) ? roh.denktage.zuletzt : '' } : { anzahl: lesetage.size, zuletzt: [...lesetage].sort().at(-1) ?? '' },
    einstellungen: Object.fromEntries(Object.entries(STANDARD).map(([k, v]) => [k, ERLAUBT[k].includes(e[k]) ? e[k] : v])),
  };
}

/** Lädt die Daten. Sind sie beschädigt, bleiben sie unter eigenem Namen liegen und die letzte Sicherung springt ein. */
export function lade(lager) {
  let roh;
  try { roh = lager.getItem(ORT); } catch { return { daten: leer(), meldung: 'Dieses Gerät erlaubt der App keinen Speicher. Gemerktes und Notizen gehen beim Schließen verloren.' }; }
  if (roh === null) return { daten: leer(), meldung: '' };
  try { return { daten: pruefe(JSON.parse(roh)), meldung: '' }; }
  catch (f) { if (/neueren/.test(f.message)) return { daten: leer(), gesperrt: true, meldung: 'Dein Stand stammt aus einer neueren Ausgabe der App. Ich fasse ihn nicht an. Lade die Seite neu, sobald du Netz hast.' }; }
  try { lager.setItem(DEFEKT, roh); } catch { /* voll: dann bleibt wenigstens die Sicherung */ }
  try { return { daten: pruefe(JSON.parse(lager.getItem(SICHERUNG))), meldung: 'Deine Daten waren beschädigt. Ich habe die letzte Sicherung geladen.' }; }
  catch { return { daten: leer(), meldung: 'Deine Daten waren beschädigt und ließen sich nicht retten. Die App fängt neu an, der alte Stand liegt noch auf dem Gerät.' }; }
}

/** Löscht alles, was die App im kleinen Speicher abgelegt hat. */
export function loesche(lager) { for (const k of [ORT, SICHERUNG, SICHERUNG + ':tag', DEFEKT, 'denkzettel:ansicht', 'denkzettel:offline']) lager.removeItem(k); }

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
