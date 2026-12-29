import test from 'node:test';
import assert from 'node:assert/strict';
import { packe, lies, zaehle } from '../js/sicherung.js';
import { leer } from '../js/speicher.js';

const voll = () => ({ ...leer(), gelesen: { 'stoa-01': { erst: '2027-01-01', zuletzt: '2027-01-02' } }, gemerkt: { 'stoa-08': '2027-01-01' }, wiederholung: { 'stoa-08': { stufe: 2, faellig: '2027-01-09', am: '2027-01-02', sass: true } }, antworten: { 'kopf-02': [{ tag: '2027-01-01', wahl: 1 }] }, notizen: { 'stoa-08': 'Ü "Anführung" <b> 🙂\nZeile' },
  stapel: [{ id: 's-1', name: 'Fürs Abendessen', karten: ['stoa-08'] }], zettel: { 'zettel-1': { titel: 'Eigener', text: 'Text', quelle: '', bild: 'foto-ab', erstellt: 1 } }, bildtausch: { 'stoa-01': 'foto-ab' }, denktage: { anzahl: 2, zuletzt: '2027-01-02' }, einstellungen: { farbe: 'dunkel', schrift: 'gross', anzahl: 7, fotokarte: false } });
const bytes = Uint8Array.from({ length: 100000 }, (_, i) => i * 7 % 256), foto = { id: 'foto-ab', erstellt: 5, blob: new Blob([bytes], { type: 'image/jpeg' }) };

test('Export und Import ergeben exakt denselben Stand samt Fotos', async () => {
  const s = lies(await (await packe(voll(), [foto, { ...foto, id: 'foto-cd' }])).text());
  assert.deepEqual(s.daten, voll()); assert.equal(s.fotos.length, 2); assert.equal(s.kaputt, 0);
  assert.deepEqual(new Uint8Array(await s.fotos[0].blob.arrayBuffer()), bytes); assert.equal(s.fotos[0].erstellt, 5); assert.ok(s.erstellt instanceof Date);
});
test('ohne Fotos geht es auch', async () => assert.deepEqual(lies(await (await packe(voll(), [])).text()).fotos, []));
test('fremde, kaputte und neuere Dateien werden verständlich abgelehnt', () => {
  assert.throws(() => lies('kein json'), /keine Sicherung/); assert.throws(() => lies('{"a":1}'), /nicht von Denkzettel/); assert.throws(() => lies('null'), /nicht von Denkzettel/);
  assert.throws(() => lies('{"app":"denkzettel","daten":{"version":99}}'), /neueren/); assert.throws(() => lies('{"app":"denkzettel"}'), /kein lesbarer/);
});
test('ein beschädigtes Foto kippt nicht die ganze Sicherung, gefährliche Typen bleiben draußen', () => {
  const s = lies(JSON.stringify({ app: 'denkzettel', daten: voll(), fotos: [{ id: 'foto-1', typ: 'image/jpeg', daten: '%%%' }, { id: 'foto-2', typ: 'image/svg+xml', daten: 'AAAA' }, { id: 'foto-3', typ: 'image/jpeg', daten: 'AAAA' }] }));
  assert.equal(s.kaputt, 2); assert.deepEqual(s.fotos.map(f => f.id), ['foto-3']);
});
test('Zählung liest sich wie ein Satz', () => { assert.equal(zaehle(leer()), 'noch nichts'); assert.match(zaehle(voll(), 1), /^1 gelesene Karte, 1 gemerkte Karte, 1 Notiz, 1 Antwort, 1 Stapel, 1 eigener Zettel, 1 Foto$/); });
