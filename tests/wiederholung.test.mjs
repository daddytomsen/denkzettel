import test from 'node:test';
import assert from 'node:assert/strict';
import { anfang, bewerte, faellige, naechste, plusTage, tageZwischen } from '../js/wiederholung.js';

test('immer gewusst: Rückkehr nach 1, 3, 7, 21 und 60 Tagen, dann Ruhe', () => {
  let tag = '2027-01-31', w = anfang(tag); const abstand = [];
  while (w.faellig) { abstand.push(tageZwischen(tag, w.faellig)); tag = w.faellig; w = bewerte(w, true, tag); }
  assert.deepEqual(abstand, [1, 3, 7, 21, 60]); assert.equal(w.stufe, 5);
});
test('„Weg“ führt von jeder Stufe auf morgen zurück', () => assert.deepEqual(bewerte({ stufe: 3 }, false, '2027-02-28'), { stufe: 0, faellig: '2027-03-01', am: '2027-02-28', sass: false }));
test('eine heute gemerkte Karte ist morgen fällig, heute noch nicht', () => {
  const d = { gemerkt: { x: '2027-01-01' }, wiederholung: { x: anfang('2027-01-01') } };
  assert.deepEqual(faellige(d, '2027-01-01'), []); assert.deepEqual(faellige(d, '2027-01-02'), ['x']); assert.deepEqual(faellige(d, '2027-05-02'), ['x']);
  assert.equal(naechste(d, '2027-01-01'), '2027-01-02'); assert.equal(naechste(d, '2027-01-02'), null);
});
test('die am längsten wartende zuerst, nicht mehr Gemerktes gar nicht', () => {
  const w = f => ({ stufe: 0, faellig: f });
  assert.deepEqual(faellige({ gemerkt: { a: '', b: '' }, wiederholung: { a: w('2027-01-05'), b: w('2027-01-02'), c: w('2027-01-01') } }, '2027-01-09'), ['b', 'a']);
});
test('Zeitumstellung und Schaltjahr verschieben nichts', () => { assert.equal(plusTage('2027-03-27', 1), '2027-03-28'); assert.equal(plusTage('2027-03-28', 1), '2027-03-29'); assert.equal(plusTage('2028-02-28', 1), '2028-02-29'); });
