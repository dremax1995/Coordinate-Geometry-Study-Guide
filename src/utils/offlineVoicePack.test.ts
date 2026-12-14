import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVoiceClipUrl, formatSizeMb } from './offlineVoicePack';
import { normalizeSpeechForKey } from './speechText';

test('formatSizeMb formats kilobytes and megabytes clearly', () => {
  assert.equal(formatSizeMb(45 * 1024), '45 KB');
  assert.equal(formatSizeMb(1.8 * 1024 * 1024), '1.8 MB');
  assert.equal(formatSizeMb(2_750_000), '2.6 MB');
});

test('buildVoiceClipUrl generates deterministic mp3 paths per gender and text', () => {
  const clean = normalizeSpeechForKey('Find $y = mx + c$');
  const femaleUrl = buildVoiceClipUrl('female', clean);
  const maleUrl = buildVoiceClipUrl('male', clean);
  assert.match(femaleUrl, /^\/voices\/female\/[0-9a-f]{16}\.mp3$/);
  assert.match(maleUrl, /^\/voices\/male\/[0-9a-f]{16}\.mp3$/);
  assert.equal(femaleUrl.replace('/female/', '/male/'), maleUrl);
});
