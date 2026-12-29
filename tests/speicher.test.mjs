import test from 'node:test';
import assert from 'node:assert/strict';
import { lade, sichere, pruefe, leer } from '../js/speicher.js';

const lager = (start = {}) => { const m = new Map(Object.entries(start)); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m }; };
const mitNotiz = () => ({ ...leer(), notizen: { 'stoa-08': 'Donnerstag!' }, gemerkt: { 'stoa-08': '2027-01-01' }, wiederholung: { 'stoa-08': { stufe: 0, faellig: '2027-01-02' } } });

test('leeres Gerät startet leer und ohne Meldung', () => assert.deepEqual(lade(lager()), { daten: leer(), meldung: '' }));

test('Schreiben und Lesen ergibt dasselbe', () => {
  const l = lager(); assert.ok(sichere(l, mitNotiz(), '2027-01-01')); assert.deepEqual(lade(l).daten, mitNotiz());
});

test('beschädigte Daten: Sicherung springt ein, das Kaputte bleibt liegen', () => {
  const l = lager(); sichere(l, mitNotiz(), '2027-01-01'); sichere(l, mitNotiz(), '2027-01-02');
  l.m.set('denkzettel:daten', '{"version":1,"noti');
  const { daten, meldung } = lade(l);
  assert.equal(daten.notizen['stoa-08'], 'Donnerstag!'); assert.match(meldung, /Sicherung/);
  assert.equal(l.m.get('denkzettel:defekt'), '{"version":1,"noti');
});

test('kaputte Daten überschreiben nie die gute Sicherung', () => {
  const l = lager(); sichere(l, mitNotiz(), '2027-01-01'); sichere(l, mitNotiz(), '2027-01-02');
  l.m.set('denkzettel:daten', 'Müll'); sichere(l, leer(), '2027-01-03');
  assert.equal(JSON.parse(l.m.get('denkzettel:sicherung')).notizen['stoa-08'], 'Donnerstag!');
});

test('kaputte Einzelteile fallen weg, der Rest bleibt', () => {
  const d = pruefe({ ...mitNotiz(), gelesen: { a: { zuletzt: '2027-01-01' }, b: 7 }, antworten: { c: 'x' }, tag: { datum: 'gestern' } });
  assert.deepEqual(Object.keys(d.gelesen), ['a']); assert.deepEqual(d.antworten, {}); assert.equal(d.tag, null);
  assert.equal(d.notizen['stoa-08'], 'Donnerstag!');
});

test('Notizen zu Karten, die es nicht mehr gibt, bleiben erhalten', () =>
  assert.equal(pruefe({ ...leer(), notizen: { 'weg-99': 'bleibt' } }).notizen['weg-99'], 'bleibt'));

test('Daten aus einer neueren Version werden nicht angefasst', () => assert.throws(() => pruefe({ version: 99 }), /neueren/));

test('gesperrter Speicher führt zu einer Meldung statt zum Absturz', () => {
  const l = { getItem() { throw new Error('gesperrt'); }, setItem() { throw new Error('gesperrt'); } };
  assert.match(lade(l).meldung, /Speicher/); assert.equal(sichere(l, leer(), '2027-01-01'), false);
});

test('Stand aus Version 1: alles bleibt, Gemerktes bekommt einen Termin, Denktage werden gezählt', () => {
  const d = pruefe({ version: 1, tag: { datum: '2027-01-03', ids: ['stoa-01'], stelle: 0, alte: 0 }, gemerkt: { 'stoa-08': '2027-01-01' }, notizen: { 'stoa-08': 'Notiz' }, antworten: {}, gelesen: { a: { erst: '2027-01-01', zuletzt: '2027-01-02' }, b: { erst: '2027-01-02', zuletzt: '2027-01-02' } } });
  assert.equal(d.version, 2); assert.equal(d.notizen['stoa-08'], 'Notiz'); assert.deepEqual(d.wiederholung['stoa-08'], { stufe: 0, faellig: '2027-01-02' });
  assert.deepEqual(d.denktage, { anzahl: 2, zuletzt: '2027-01-02' }); assert.deepEqual(d.tag.wieder, []); assert.equal(d.einstellungen.anzahl, 5);
});

test('unsinnige Einstellungen fallen auf den Standard zurück', () => {
  const e = pruefe({ ...leer(), einstellungen: { farbe: 'lila', anzahl: 7, fotokarte: 'ja' } }).einstellungen;
  assert.deepEqual(e, { farbe: 'auto', schrift: 'normal', anzahl: 7, fotokarte: true });
});

test('ein neuerer Stand wird gesperrt statt überschrieben', () => {
  const l = lager({ 'denkzettel:daten': '{"version":99}' }), s = lade(l);
  assert.ok(s.gesperrt); assert.equal(l.m.get('denkzettel:daten'), '{"version":99}');
});
