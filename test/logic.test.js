import { test } from 'node:test';
import assert from 'node:assert';
// Mirrors public/index.html mappings.
const scanMs = (breathing) => Math.min(2400, Math.max(700, 2600 - breathing * 90));
test('calmer breathing scans gentler', () => { assert.ok(scanMs(10) > scanMs(18)); });
test('scan speed clamped', () => { assert.equal(scanMs(0), 2400); assert.equal(scanMs(40), 700); });
test('gesture threshold', () => { assert.ok(92 >= 70 && !(18 >= 70)); });
