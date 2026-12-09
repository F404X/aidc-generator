import test from 'node:test';
import assert from 'node:assert/strict';
import {thumbnailSamples} from '../src/thumbnails.mjs';

test('valid AIDC examples are shown before fallback inputs', () => {
  const samples = thumbnailSamples({id:'code128', kind:'linear', example:'ABC-123'});
  assert.equal(samples[0], 'ABC-123');
  assert.ok(samples.includes('123456'));
});
test('specialized formats use their dedicated fixture, never the placeholder text', () => {
  const swiss = thumbnailSamples({id:'swissqrcode', kind:'matrix', example:'Swiss payment fields separated by newlines'});
  assert.ok(swiss[0].startsWith('SPC'));
  assert.ok(!swiss.some(sample => sample.startsWith('Swiss payment')));
  const raw = thumbnailSamples({id:'raw', kind:'linear', example:'BWIPP raw patterns (advanced)'});
  assert.equal(raw[0], '101010101010');
  assert.ok(!raw.some(sample => sample.startsWith('BWIPP raw')));
});
test('matrix formats get compact, unique fallback examples', () => {
  const samples = thumbnailSamples({kind:'matrix',example:'HELLO'});
  assert.equal(samples[0], 'HELLO');
  assert.equal(new Set(samples).size, samples.length);
  assert.ok(samples.includes('123'));
});
