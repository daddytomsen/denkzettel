// Sicherung als Datei: schreiben, lesen, prüfen. Ohne Bildschirm, damit es sich testen lässt.
import { pruefe } from './speicher.js';

const inText = async blob => { const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
const ausText = (text, typ) => new Blob([Uint8Array.from(atob(text), c => c.charCodeAt(0))], { type: typ });

/** Baut die Datei. fotos: [{ id, erstellt, blob }]. Stückweise, damit viele Fotos nicht als ein Riesentext im Speicher liegen. */
export async function packe(daten, fotos, jetzt = new Date()) {
  const teile = [JSON.stringify({ app: 'denkzettel', erstellt: jetzt.toISOString(), daten }).slice(0, -1), ',"fotos":['];
  let n = 0;
  for (const f of fotos) teile.push(new Blob([(n++ ? ',' : '') + JSON.stringify({ id: f.id, erstellt: f.erstellt, typ: f.blob.type, daten: await inText(f.blob) })]));
  return new Blob([...teile, ']}'], { type: 'application/json' });
}

/** Liest eine Sicherung. Wirft eine verständliche Meldung, wenn es keine ist. Verändert nichts. */
export function lies(text) {
  let roh; try { roh = JSON.parse(text); } catch { throw new Error('Diese Datei ist keine Sicherung oder unvollständig.'); }
  if (roh?.app !== 'denkzettel') throw new Error('Diese Datei stammt nicht von Denkzettel.');
  let daten; try { daten = pruefe(roh.daten); } catch (f) { throw new Error(/neueren/.test(f.message) ? 'Diese Sicherung stammt aus einer neueren Ausgabe der App. Lade zuerst die neue Ausgabe.' : 'In dieser Datei steckt kein lesbarer Stand.'); }
  const fotos = []; let kaputt = 0;
  for (const f of Array.isArray(roh.fotos) ? roh.fotos : []) {
    try { if (!/^[\w-]+$/.test(f.id) || !/^image\/(jpeg|png|webp)$/.test(f.typ)) throw 0; fotos.push({ id: f.id, erstellt: Number(f.erstellt) || 0, blob: ausText(f.daten, f.typ) }); } catch { kaputt++; }
  }
  return { daten, fotos, kaputt, erstellt: Number.isNaN(Date.parse(roh.erstellt)) ? null : new Date(roh.erstellt) };
}

const menge = (n, eins, viele) => n ? `${n} ${n === 1 ? eins : viele}` : '';
/** „12 gemerkte Karten, 4 Notizen, …“ */
export function zaehle(daten, fotos = 0) {
  const z = o => Object.keys(o).length;
  return [menge(z(daten.gelesen), 'gelesene Karte', 'gelesene Karten'), menge(z(daten.gemerkt), 'gemerkte Karte', 'gemerkte Karten'), menge(z(daten.notizen), 'Notiz', 'Notizen'), menge(z(daten.antworten), 'Antwort', 'Antworten'),
    menge(daten.stapel.length, 'Stapel', 'Stapel'), menge(z(daten.zettel), 'eigener Zettel', 'eigene Zettel'), menge(fotos, 'Foto', 'Fotos')].filter(Boolean).join(', ') || 'noch nichts';
}
export const groesse = b => b < 1e6 ? `${Math.max(1, Math.round(b / 1000))} KB` : `${(b / 1e6).toFixed(1).replace('.', ',')} MB`;
