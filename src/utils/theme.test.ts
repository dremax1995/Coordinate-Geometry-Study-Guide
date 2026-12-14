import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DISPLAY_PREFS,
  isValidThemeId,
  parseDisplayPrefs,
  THEME_OPTIONS,
} from './theme';

test('THEME_OPTIONS includes 4 distinct palettes', () => {
  assert.equal(THEME_OPTIONS.length, 4);
  const ids = new Set(THEME_OPTIONS.map((t) => t.id));
  assert.equal(ids.size, 4);
});

test('isValidThemeId validates supported themes only', () => {
  assert.equal(isValidThemeId('indigo'), true);
  assert.equal(isValidThemeId('emerald'), true);
  assert.equal(isValidThemeId('ocean'), true);
  assert.equal(isValidThemeId('crimson'), true);
  assert.equal(isValidThemeId('neon'), false);
  assert.equal(isValidThemeId(null), false);
});

test('parseDisplayPrefs parses valid JSON and falls back cleanly on invalid input', () => {
  assert.deepEqual(parseDisplayPrefs(null), DEFAULT_DISPLAY_PREFS);
  assert.deepEqual(parseDisplayPrefs('not-json'), DEFAULT_DISPLAY_PREFS);
  assert.deepEqual(
    parseDisplayPrefs(JSON.stringify({ theme: 'emerald', darkMode: true })),
    { theme: 'emerald', darkMode: true }
  );
  assert.deepEqual(
    parseDisplayPrefs(JSON.stringify({ theme: 'invalid', darkMode: true })),
    { theme: 'indigo', darkMode: true }
  );
});
