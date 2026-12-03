import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { boiler } from '../src/devices/boiler.js';
import { BOILER_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { REGISTERS } from '../src/dominus/registers.js';
import { config, installFakeModule, resetModule } from './helpers.js';

afterEach(resetModule);

const widget = WIDGETS[BOILER_STATUS_WIDGET];
const getContent = (gladys, cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

test('the content is valid before any read, after a read, and with a fault', async () => {
  const module = installFakeModule();
  const gladys = createFakeGladys();
  assert.deepEqual(validateWidgetContent(await getContent(gladys)), []);
  await boiler.onPoll(gladys, config);
  assert.deepEqual(validateWidgetContent(await getContent(gladys)), []);
  module.registers[REGISTERS.FAULT_CODE] = 133;
  await boiler.onPoll(gladys, config);
  const content = await getContent(gladys);
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.ok(status.items.some((item) => item.color === 'danger'));
});

test('the content asks to configure the module while it is not', async () => {
  const content = await getContent(createFakeGladys(), normalizeConfig());
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('the live tiles reference features the integration publishes', async () => {
  const gladys = createFakeGladys();
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent(gladys)).components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));
});

test('every button changes the mode and answers a short toast', async () => {
  const module = installFakeModule();
  const gladys = createFakeGladys();
  const buttons = (await getContent(gladys)).components.filter((c) => c.type === 'button');
  assert.equal(buttons.length, 3);
  for (const { action } of buttons) {
    const message = await widget.action(gladys, {
      actionKey: action.key,
      params: action.params ?? {},
      settings: {},
      config,
    });
    assert.ok(message.en && message.en.length <= 200);
  }
  assert.equal(module.writes.length, 3);
});

test('an unknown action or mode fails, so the user sees the error', async () => {
  installFakeModule();
  const gladys = createFakeGladys();
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
  await assert.rejects(
    widget.action(gladys, { actionKey: 'mode_x', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
