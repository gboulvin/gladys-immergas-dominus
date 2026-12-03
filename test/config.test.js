import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, isConfigured, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and coerces form strings', () => {
  const config = normalizeConfig({ host: ' 192.168.1.50 ', port: '2001', poll_frequency: '120' });
  assert.equal(config.host, '192.168.1.50');
  assert.equal(config.port, 2001);
  assert.equal(config.poll_frequency, 120);
});

test('normalizeConfig falls back to the default for a non-numeric value', () => {
  assert.equal(normalizeConfig({ port: 'abc' }).port, DEFAULT_CONFIG.port);
});

test('the module is configured once host and MAC are filled in', () => {
  assert.equal(isConfigured(normalizeConfig()), false);
  assert.equal(isConfigured(normalizeConfig({ host: '10.0.0.2' })), false);
  assert.equal(isConfigured(normalizeConfig({ host: '10.0.0.2', mac: 'AA:BB:CC:DD:EE:FF' })), true);
});
