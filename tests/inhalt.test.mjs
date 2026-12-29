import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefe } from '../tools/pruefe.mjs';
test('alle Karten bestehen die Inhaltsprüfung', async () => { assert.deepEqual((await pruefe()).fehler, []); });
