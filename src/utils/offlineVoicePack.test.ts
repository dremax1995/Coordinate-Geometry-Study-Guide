import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVoiceClipUrl, formatSizeMb, resolveAppAssetPath } from './offlineVoicePack';
import { normalizeSpeechForKey } from './speechText';
import { VOICE_PACK_MANIFEST } from '../data/voicePackManifest';
import { getAllNarrationEntries } from '../data/narrationCatalog';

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

test('resolveAppAssetPath supports GitHub Pages project subpaths without double-prefixing', () => {
  assert.equal(resolveAppAssetPath('/voices/manifest.json', '/'), '/voices/manifest.json');
  assert.equal(
    resolveAppAssetPath('/voices/manifest.json', '/csec-coord-geom'),
    '/csec-coord-geom/voices/manifest.json'
  );
  assert.equal(
    resolveAppAssetPath('/csec-coord-geom/voices/female/abc.mp3', '/csec-coord-geom/'),
    '/csec-coord-geom/voices/female/abc.mp3'
  );
  const clean = normalizeSpeechForKey('Find $y = mx + c$');
  assert.match(
    buildVoiceClipUrl('female', clean, '/csec-coord-geom/'),
    /^\/csec-coord-geom\/voices\/female\/[0-9a-f]{16}\.mp3$/
  );
});

test('VOICE_PACK_MANIFEST covers all narration catalog entries with valid contiguous byte offsets', () => {
  const entries = getAllNarrationEntries();
  assert.equal(VOICE_PACK_MANIFEST.clipCount, entries.length);
  for (const gender of ['female', 'male'] as const) {
    const info = VOICE_PACK_MANIFEST.voices[gender];
    assert.equal(info.clips.length, entries.length);
    let expectedOffset = 0;
    for (const clip of info.clips) {
      assert.equal(clip.offset, expectedOffset);
      assert.ok(clip.bytes > 1000);
      expectedOffset += clip.bytes;
    }
    assert.equal(expectedOffset, info.totalBytes);
  }
});
