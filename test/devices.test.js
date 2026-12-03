import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  FAULT_CLEARED_TRIGGER,
  FAULT_TRIGGER,
  FEATURE,
  MODE_CHANGED_TRIGGER,
  boiler,
} from '../src/devices/boiler.js';
import { ProtocolNotImplementedError, readStatus, setDhwTarget } from '../src/dominus/client.js';
import { decodeStatus, REGISTERS } from '../src/dominus/registers.js';
import { normalizeConfig } from '../src/config.js';
import { config, installFakeModule, resetModule } from './helpers.js';

afterEach(resetModule);

test('no device is published until the module is configured', () => {
  const gladys = createFakeGladys();
  assert.deepEqual(buildDiscoveredDevices(gladys, normalizeConfig()), []);
});

test('Gladys accepts the discovery payload, every feature carries its columns', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  for (const feature of devices[0].features) {
    assert.ok(feature.name && Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.ok(feature.min <= feature.max);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the external id derives from the MAC, whatever its notation', () => {
  const gladys = createFakeGladys();
  const a = boiler.deviceExternalId(gladys, config);
  const b = boiler.deviceExternalId(gladys, { ...config, mac: 'aa-bb-cc-dd-ee-ff', host: 'x' });
  assert.equal(a, b);
  assert.ok(findBlueprintByDevice(gladys, { external_id: a }, config));
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }, config), undefined);
});

test('decodeStatus handles the missing outdoor probe and unanswered registers', () => {
  const status = decodeStatus({ [REGISTERS.OUTDOOR_TEMPERATURE]: 0xff });
  assert.equal(status.outdoorTemperature, null);
  assert.equal(status.mode, null);
  assert.equal(status.faultCode, null);
});

test('onPoll publishes the states, skipping what the boiler did not report', async () => {
  installFakeModule();
  const gladys = createFakeGladys();
  await boiler.onPoll(gladys, config);
  const ids = gladys.externalIds('boiler', 'aabbccddeeff');
  const published = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id, s.state]),
  );
  assert.equal(published[ids.feature(FEATURE.ROOM_TEMPERATURE)], 20.5);
  assert.equal(published[ids.feature(FEATURE.DHW_TARGET)], 50);
  assert.equal(published[ids.feature(FEATURE.FAULT_CODE)], 0);
  assert.ok(!(ids.feature(FEATURE.OUTDOOR_TEMPERATURE) in published), 'no probe, no state');
  assert.equal(gladys.fake.connectionStatus.connected, true);
});

test('the transport is closed after every operation, even a failing one', async () => {
  const module = installFakeModule();
  await readStatus(config);
  await assert.rejects(setDhwTarget(config, 99), /between 30 and 65/);
  assert.equal(module.opened, module.closed);
});

test('scene events fire on transitions only, none on the first read', async () => {
  const module = installFakeModule();
  const gladys = createFakeGladys();
  await boiler.onPoll(gladys, config);
  await boiler.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);

  module.registers[REGISTERS.FAULT_CODE] = 133;
  await boiler.onPoll(gladys, config);
  await boiler.onPoll(gladys, config);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [FAULT_TRIGGER],
  );
  assert.equal(gladys.fake.sceneEvents[0].data.fault_code, 133);

  module.registers[REGISTERS.FAULT_CODE] = 0;
  module.registers[REGISTERS.MODE] = 1; // summer
  await boiler.onPoll(gladys, config);
  assert.deepEqual(
    gladys.fake.sceneEvents.slice(1).map((e) => e.key),
    [FAULT_CLEARED_TRIGGER, MODE_CHANGED_TRIGGER],
  );
  assert.equal(gladys.fake.sceneEvents[2].data.mode, 'summer');
  assert.equal(gladys.fake.sceneEvents[2].data.previous_mode, 'winter');
});

test('a failing read reports the disconnection and rethrows', async () => {
  resetModule(); // default transport: protocol not implemented
  const gladys = createFakeGladys();
  await assert.rejects(boiler.onPoll(gladys, config), ProtocolNotImplementedError);
  assert.equal(gladys.fake.connectionStatus.connected, false);
});

test('onSetValue writes the targets and refuses read-only features', async () => {
  const module = installFakeModule();
  const gladys = createFakeGladys();
  const ids = gladys.externalIds('boiler', 'aabbccddeeff');
  await boiler.onSetValue(gladys, {
    feature: { external_id: ids.feature(FEATURE.DHW_TARGET) },
    value: 55,
    config,
  });
  await boiler.onSetValue(gladys, {
    feature: { external_id: ids.feature(FEATURE.HEATING_TARGET) },
    value: 21.5,
    config,
  });
  assert.deepEqual(module.writes, [
    { address: REGISTERS.DHW_TARGET, value: 550 },
    { address: REGISTERS.HEATING_TARGET, value: 215 },
  ]);
  await assert.rejects(
    boiler.onSetValue(gladys, {
      feature: { external_id: ids.feature(FEATURE.ROOM_TEMPERATURE) },
      value: 1,
      config,
    }),
    /read-only/,
  );
});

test('the test_connection action answers in four languages', async () => {
  installFakeModule();
  const message = await boiler.actions.test_connection(createFakeGladys(), { config });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
});

test('the poller applies the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  installFakeModule();
  const gladys = createFakeGladys();
  const device = { external_id: boiler.deviceExternalId(gladys, config) };
  const cfg = { ...config, poll_frequency: 300 };
  const poll = createPoller();
  assert.equal(await poll(gladys, device, cfg), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, cfg), false);
  t.mock.timers.tick(240_000);
  assert.equal(await poll(gladys, device, cfg), true);
});
