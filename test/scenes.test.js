import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { REGISTERS } from '../src/dominus/registers.js';
import { config, installFakeModule, resetModule } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const outputKeys = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

afterEach(resetModule);

test('set_mode writes the mode and returns the declared output', async () => {
  const module = installFakeModule();
  const outputs = await SCENE_ACTIONS.set_mode(createFakeGladys(), {
    fields: { mode: 'summer' },
    config,
  });
  assert.deepEqual(outputs, { mode: 'summer' });
  assert.deepEqual(module.writes, [{ address: REGISTERS.MODE, value: 1 }]);
});

test('set_mode refuses an unknown mode', async () => {
  installFakeModule();
  await assert.rejects(
    SCENE_ACTIONS.set_mode(createFakeGladys(), { fields: { mode: 'turbo' }, config }),
    /Unknown mode/,
  );
});

test('set_dhw_target writes the target, and refuses a value out of range', async () => {
  const module = installFakeModule();
  const gladys = createFakeGladys();
  assert.deepEqual(
    await SCENE_ACTIONS.set_dhw_target(gladys, { fields: { temperature: 55 }, config }),
    { temperature: 55 },
  );
  assert.equal(module.writes[0].value, 550);
  await assert.rejects(
    SCENE_ACTIONS.set_dhw_target(gladys, { fields: { temperature: 90 }, config }),
    /between/,
  );
});

test('refresh reads and publishes, returning the declared outputs only', async () => {
  installFakeModule();
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { fault_code: 0, mode: 'winter' });
  assert.ok(gladys.fake.states.length > 0);
  for (const key of Object.keys(outputs)) assert.ok(outputKeys('refresh').includes(key));
});

test('every scene action fails while the module is not configured', async () => {
  for (const handler of Object.values(SCENE_ACTIONS)) {
    await assert.rejects(
      handler(createFakeGladys(), {
        fields: { mode: 'winter', temperature: 50 },
        config: normalizeConfig(),
      }),
      /not configured/,
    );
  }
});
