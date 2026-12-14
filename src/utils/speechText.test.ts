import test from 'node:test';
import assert from 'node:assert/strict';
import { clampSpeechText, cleanMathSpeech, hashSpeechKey, normalizeSpeechForKey } from './speechText';
import { getAllNarrationEntries } from '../data/narrationCatalog';

test('cleanMathSpeech converts LaTeX fractions, subscripts, and coordinates into natural speech', () => {
  const out = cleanMathSpeech('Find gradient of $A(-3, 5)$ with $m = \\frac{2}{3}$ and $m_{\\perp}$');
  assert.match(out, /point A at negative 3, 5/i);
  assert.match(out, /m equals two thirds/i);
  assert.match(out, /perpendicular gradient m/i);
  assert.equal(out.includes('\\'), false);
  assert.equal(out.includes('$'), false);
});

test('cleanMathSpeech converts equations, square roots, and powers smoothly', () => {
  const out = cleanMathSpeech('$y = mx + c$ and $d = \\sqrt{(x_2 - x_1)^2}$');
  assert.match(out, /y equals m x plus c/i);
  assert.match(out, /the square root of/i);
  assert.match(out, /x 2/i);
  assert.match(out, /squared/i);
});

test('clampSpeechText trims whitespace and enforces max length', () => {
  assert.equal(clampSpeechText('  hello   world  '), 'hello world');
  assert.equal(clampSpeechText('a'.repeat(2000), 1500).length, 1500);
});

test('hashSpeechKey is deterministic and matches between raw and stripped math text', () => {
  const a = normalizeSpeechForKey('Find $(a)$ for $A(-3, 5)$');
  const b = normalizeSpeechForKey('Find (a) for A(-3, 5)');
  assert.equal(a, b);
  assert.equal(hashSpeechKey(a), hashSpeechKey(b));
  assert.match(hashSpeechKey(a), /^[0-9a-f]{16}$/);
});

test('narrationCatalog collects unique entries for all worked examples and derivations', () => {
  const entries = getAllNarrationEntries();
  assert.ok(entries.length >= 45, `Expected >= 45 entries, got ${entries.length}`);
  const ids = new Set(entries.map((e) => e.id));
  assert.equal(ids.size, entries.length);
});
