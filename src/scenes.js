// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered per
// key by index.js. Fields arrive resolved; the handlers return the declared
// scalar outputs; throwing fails this action only.
//
// Never fire a scene event as a consequence of an action received here: a
// scene bound to that event would loop through the integration.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import * as client from './dominus/client.js';
import { boiler } from './devices/boiler.js';
import { isConfigured } from './config.js';

const logger = createLogger({ name: 'scenes' });

function assertConfigured(config) {
  if (!isConfigured(config)) {
    throw new Error('The Dominus module is not configured');
  }
}

export const SCENE_ACTIONS = {
  async set_mode(gladys, { fields, config }) {
    assertConfigured(config);
    logger.info(`Scene action set_mode <- ${fields.mode}`);
    await client.setMode(config, fields.mode);
    return { mode: fields.mode };
  },

  async set_dhw_target(gladys, { fields, config }) {
    assertConfigured(config);
    const target = Number(fields.temperature);
    logger.info(`Scene action set_dhw_target <- ${target}`);
    await client.setDhwTarget(config, target);
    return { temperature: target };
  },

  // Read the boiler right now and publish it, instead of waiting for the poll.
  async refresh(gladys, { config }) {
    assertConfigured(config);
    const status = await boiler.onPoll(gladys, config);
    return { fault_code: status.faultCode ?? 0, mode: status.mode ?? 'unknown' };
  },
};
