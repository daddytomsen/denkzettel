import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { suche } from '../js/suche.js';
const lies = n => JSON.parse(readFileSync(new URL(`../content/${n}`, import.meta.url))), karten = lies('pfade.json').flatMap(p => lies(p.datei));
const ids = (...a) => suche(karten, ...a).map(f => f.karte.id);

test('Groß- und Kleinschreibung und Umlaute sind egal', () => {
  const a = ids('nervensägen'); assert.ok(a.includes('stoa-04'));
  for (const s of ['NERVENSÄGEN', 'nervensagen', 'Nervensaegen', ' nervensäg ']) assert.deepEqual(ids(s), a, s);
});
test('jeder Anfang eines Wortes findet, was das ganze Wort findet', () => {
  for (const wort of ['Quelle', 'Aurel', 'Gerechtigkeit', 'neue', 'Zuschauer']) { const k = [{ id: 'x', typ: 'zettel', titel: `Die ${wort} hier`, text: '' }]; for (let i = 1; i <= wort.length; i++) assert.equal(suche(k, wort.slice(0, i)).length, 1, wort.slice(0, i)); }
});
test('alle Wörter müssen vorkommen, Treffer im Titel stehen vorn', () => { assert.deepEqual(ids('mary xylophon'), []); assert.equal(ids('mary')[0], 'kopf-07'); assert.ok(ids('seneca zeit').includes('stoa-06')); });
test('Notizen werden durchsucht und gekennzeichnet', () => { const f = suche(karten, 'zahnarzt', {}, { 'stoa-08': 'Wie beim Zahnarzt' }); assert.equal(f.length, 1); assert.ok(f[0].notiz); });
test('Filter wirken zusammen und auch ohne Suchwort', () => {
  assert.equal(ids('', { typ: 'experiment' }).length, 8); assert.deepEqual(ids('', { typ: 'zitatcheck', person: 'Marc Aurel' }), ['zitat-03']); assert.ok(ids('', { epoche: 'antike' }).length > 10);
});
