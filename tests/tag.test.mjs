import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stelleZusammen, istRaetsel, fruehereAntwort, datumText, fotoDesTages } from '../js/tag.js';

const lies = n => JSON.parse(readFileSync(new URL(`../content/${n}`, import.meta.url)));
const karten = lies('pfade.json').flatMap(p => lies(p.datei));
const nach = Object.fromEntries(karten.map(k => [k.id, k]));
const tag = i => datumText(new Date(2027, 0, 1 + i));

test('dasselbe Datum ergibt dieselbe Ausgabe, ein anderes eine andere', () => {
  const a = s => stelleZusammen({ karten, schluessel: s }).ids;
  assert.deepEqual(a('2027-01-01'), a('2027-01-01'));
  assert.notDeepEqual(a('2027-01-01'), a('2027-01-02'));
});

for (const anzahl of [3, 5, 7, 10]) test(`100 Tage mit ${anzahl} Karten: Regeln halten`, () => {
  const gelesen = {}; let davorFertig = false;
  for (let i = 0; i < 100; i++) {
    const { ids, alte } = stelleZusammen({ karten, gelesen, schluessel: tag(i), anzahl });
    assert.equal(ids.length, anzahl); assert.equal(new Set(ids).size, anzahl);
    ids.forEach((id, n) => n && assert.notEqual(nach[id].pfad, nach[ids[n - 1]].pfad, `${tag(i)}: ${ids}`));
    assert.ok(ids.some(id => istRaetsel(nach[id])));
    if (i < 2) assert.equal(ids.filter(id => istRaetsel(nach[id])).length, 1);
    const fertig = Object.keys(gelesen).length === karten.length;
    if (fertig) assert.equal(alte, anzahl);
    davorFertig ||= fertig;
    for (const id of ids) gelesen[id] = { zuletzt: tag(i) };
  }
  assert.ok(davorFertig, 'nach 100 Tagen muss jede Karte dran gewesen sein');
});

test('fünfmal Nachschlag am selben Tag zeigt alle 24 Karten, ohne Doppelte', () => {
  let ids = [], pfad = null;
  for (let i = 0; ids.length < karten.length; i++) {
    const neu = stelleZusammen({ karten, schluessel: `2027-01-01/${i}`, ausser: ids, davor: pfad }).ids;
    assert.ok(neu.length > 0); ids = [...ids, ...neu]; pfad = nach[ids.at(-1)].pfad;
  }
  assert.equal(new Set(ids).size, karten.length);
});

test('nach der letzten Karte liefert der Nachschlag nichts mehr', () => {
  assert.deepEqual(stelleZusammen({ karten, schluessel: 'x', ausser: karten.map(k => k.id) }), { ids: [], alte: 0 });
});

test('ältere Karten kommen in der Reihenfolge ihres letzten Lesens zurück', () => {
  const gelesen = Object.fromEntries(karten.map(k => [k.id, { zuletzt: '2027-03-01' }]));
  gelesen['stoa-04'] = { zuletzt: '2027-01-01' };
  assert.ok(stelleZusammen({ karten, gelesen, schluessel: 'x' }).ids.includes('stoa-04'));
});

test('frühere Antwort wird mit Monat genannt', () => {
  const v = [{ tag: '2027-01-04', wahl: 0 }];
  assert.equal(fruehereAntwort(v, '2027-03-02', 1), 'Im Januar hast du anders entschieden.');
  assert.equal(fruehereAntwort(v, '2027-03-02', 0), 'Im Januar hast du genauso entschieden.');
  assert.equal(fruehereAntwort(v, '2027-01-20', 1), 'Am 4. Januar hast du anders entschieden.');
  assert.equal(fruehereAntwort(v, '2028-03-02', 1), 'Im Januar 2027 hast du anders entschieden.');
  assert.equal(fruehereAntwort([{ tag: '2026-12-30', wahl: 0 }], '2027-01-05', 1), 'Im Dezember hast du anders entschieden.');
  assert.equal(fruehereAntwort(v, '2027-01-04', 1), '');
});

test('feste Karten zählen mit, stehen nie doppelt und nicht neben ihrem eigenen Pfad', () => {
  const fest = [nach['stoa-01'], nach['stoa-02'], { id: 'foto/x/1', typ: 'foto', pfad: 'foto' }];
  for (let i = 0; i < 60; i++) for (const anzahl of [5, 7, 10]) {
    const { ids } = stelleZusammen({ karten, schluessel: tag(i), anzahl, fest }), pfad = id => nach[id]?.pfad ?? 'foto';
    assert.equal(ids.length, anzahl); assert.equal(new Set(ids).size, anzahl); for (const k of fest) assert.ok(ids.includes(k.id));
    assert.ok(ids.some(id => nach[id] && istRaetsel(nach[id]))); ids.forEach((id, n) => n && assert.notEqual(pfad(id), pfad(ids[n - 1]), ids.join()));
  }
});

test('Foto-Karte: 30 Tage lang keine Frage doppelt, jedes Foto kommt dran', () => {
  const t = Array.from({ length: 30 }, (_, i) => fotoDesTages(['a', 'b', 'c'], 30, tag(i)));
  assert.equal(new Set(t.map(x => x.frage)).size, 30); assert.equal(new Set(t.slice(0, 3).map(x => x.foto)).size, 3); assert.equal(fotoDesTages([], 30, tag(0)), null);
});
