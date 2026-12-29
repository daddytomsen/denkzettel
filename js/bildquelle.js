// Eigene Fotos. Die App kennt nur diese Schnittstelle: verfuegbar, auswaehlen, liste, lade, entferne
// (dazu aufnehmen, das die Sicherung zum Zurückspielen braucht). Eine native Hülle könnte sie später ersetzen.
// Die Fotos liegen verkleinert in IndexedDB auf diesem Gerät. Nichts davon wird je hochgeladen.
const LAGER = 'denkzettel-fotos', KANTE = 1600, KLEIN = 360;

let db = null;
const oeffne = () => db ??= new Promise((ja, nein) => {
  const r = indexedDB.open(LAGER, 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('bilder', { keyPath: 'id' }); r.result.createObjectStore('angaben', { keyPath: 'id' }); };
  r.onsuccess = () => { r.result.onclose = () => { db = null; }; r.result.onversionchange = () => { r.result.close(); db = null; }; ja(r.result); };
  r.onerror = () => { db = null; nein(r.error); };
});
// iOS trennt die Verbindung gelegentlich, wenn die App im Hintergrund war. Dann einmal neu öffnen.
async function mit(modus, tue, nochmal = true) {
  try {
    const d = await oeffne();
    return await new Promise((ja, nein) => {
      const t = d.transaction(['bilder', 'angaben'], modus); let anfrage;
      t.oncomplete = () => ja(anfrage?.result); t.onerror = t.onabort = () => nein(t.error ?? new Error('Speicher abgebrochen'));
      anfrage = tue(t.objectStore('bilder'), t.objectStore('angaben'));
    });
  } catch (f) { if (nochmal && ['InvalidStateError', 'UnknownError'].includes(f?.name)) { db = null; return mit(modus, tue, false); } throw f; }
}

export const verfuegbar = () => typeof indexedDB !== 'undefined' && !!globalThis.crypto?.subtle;

const gemalt = (bild, kante, guete) => new Promise((ja, nein) => {
  const f = Math.min(1, kante / Math.max(bild.naturalWidth, bild.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bild.naturalWidth * f)); c.height = Math.max(1, Math.round(bild.naturalHeight * f));
  c.getContext('2d').drawImage(bild, 0, 0, c.width, c.height);
  c.toBlob(b => { c.width = c.height = 0; b ? ja(b) : nein(new Error('Bild nicht lesbar')); }, 'image/jpeg', guete);
});
async function geladen(blob) {
  const url = URL.createObjectURL(blob), bild = new Image();
  try { bild.src = url; await bild.decode(); return bild; } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); }
}
const kennung = async puffer => 'foto-' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', puffer))].slice(0, 10).map(b => b.toString(16).padStart(2, '0')).join('');

/** Legt ein Bild verkleinert ab. Das Neuzeichnen entfernt Ort und Aufnahmedaten. Dasselbe Foto landet nur einmal im Speicher. */
export async function aufnehmen(blob, { id = null, erstellt = Date.now() } = {}) {
  const bild = await geladen(blob), fertig = id ? blob : await gemalt(bild, KANTE, .84), klein = await gemalt(bild, KLEIN, .78);
  const daten = await fertig.arrayBuffer(), nr = id ?? await kennung(daten);
  const angabe = { id: nr, erstellt, groesse: daten.byteLength, klein: await klein.arrayBuffer() };
  await mit('readwrite', (b, a) => { b.put({ id: nr, typ: fertig.type, daten }); a.put(angabe); });
  return nr;
}

const waehle = () => new Promise(ja => {
  const i = Object.assign(document.createElement('input'), { type: 'file', multiple: true, accept: 'image/*', hidden: true });
  const ende = dateien => { i.remove(); ja(dateien); };
  i.onchange = () => ende([...i.files]); i.oncancel = () => ende([]); document.body.append(i); i.click();
});
/** Öffnet die Fotoauswahl des Geräts. Muss direkt aus einem Tipp heraus aufgerufen werden. Neue Fotos kommen dazu, alte bleiben. */
export async function auswaehlen(fortschritt = () => {}) {
  const dateien = await waehle(), neu = []; let unlesbar = 0, voll = false;
  for (const [n, d] of dateien.entries()) {
    fortschritt(n + 1, dateien.length);
    try { neu.push(await aufnehmen(d)); } catch (f) { if (f?.name === 'QuotaExceededError') { voll = true; break; } unlesbar++; }
  }
  return { neu, unlesbar, voll, gewaehlt: dateien.length };
}
/** Alle Fotos mit kleiner Vorschau, neueste zuerst: [{ id, erstellt, groesse, klein }] */
export const liste = async () => ((await mit('readonly', (b, a) => a.getAll())) ?? []).map(a => ({ ...a, klein: new Blob([a.klein], { type: 'image/jpeg' }) })).sort((a, b) => b.erstellt - a.erstellt);
/** Das Foto als Blob oder null, wenn es nicht mehr da ist. */
export async function lade(id) { const f = await mit('readonly', b => b.get(id)); return f ? new Blob([f.daten], { type: f.typ }) : null; }
export const entferne = id => mit('readwrite', (b, a) => { b.delete(id); a.delete(id); });
