import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { block } from '../tools/ausgabe.mjs';
const lies = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('sw.js kennt den aktuellen Stand aller Dateien (sonst: node tools/ausgabe.mjs)', async () => assert.ok(lies('sw.js').includes(await block()), 'node tools/ausgabe.mjs aufrufen'));
test('alles, was index.html lädt, liegt im Offline-Paket', () => {
  const sw = lies('sw.js'); for (const [, p] of lies('index.html').matchAll(/(?:src|href)="([^"#]+)"/g)) { assert.ok(existsSync(new URL(`../${p}`, import.meta.url)), p); assert.ok(sw.includes(`"${p}"`), p); }
});
test('30 Fragen für Foto-Karten, alle verschieden und ohne Ausrufezeichen', () => {
  const f = JSON.parse(lies('content/fotofragen.json')); assert.equal(f.length, 30); assert.equal(new Set(f.map(x => x.frage)).size, 30); assert.equal(new Set(f.map(x => x.titel)).size, 30);
  for (const x of f) { assert.ok(!/!/.test(x.titel + x.frage)); assert.ok(x.titel.split(' ').length <= 6, x.titel); }
});
