// -----------------------------------------------------------------------------
// Device: the Immergas boiler behind a Dominus Wi-Fi module.
//
// The external id is built from the MAC address of the module: it is printed
// on the module and never changes, unlike its IP address or a label.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import * as client from '../dominus/client.js';
import { DHW_TARGET_RANGE, HEATING_TARGET_RANGE } from '../dominus/registers.js';
import { isConfigured } from '../config.js';
import { t } from '../i18n.js';

const DEVICE_TYPE = 'boiler';
const logger = createLogger({ name: DEVICE_TYPE });

// Feature keys, kept in one place so discovery, polling and commands agree.
export const FEATURE = {
  ROOM_TEMPERATURE: 'room-temperature',
  HEATING_TARGET: 'heating-target',
  DHW_TEMPERATURE: 'dhw-temperature',
  DHW_TARGET: 'dhw-target',
  OUTDOOR_TEMPERATURE: 'outdoor-temperature',
  FAULT_CODE: 'fault-code',
};

// Scene trigger keys, as declared in the manifest `scene_triggers` field.
export const FAULT_TRIGGER = 'boiler_fault';
export const FAULT_CLEARED_TRIGGER = 'boiler_fault_cleared';
export const MODE_CHANGED_TRIGGER = 'mode_changed';

// Last status read, to detect changes (events) and feed the widget.
let lastStatus = null;

export const getLastStatus = () => lastStatus;
/** Show a mode we just wrote without waiting for the next read. */
export const rememberMode = (mode) => {
  if (lastStatus) {
    lastStatus = { ...lastStatus, mode };
  }
};
export const resetLastStatus = () => {
  lastStatus = null;
};

/** Platform id: the MAC address of the module, lowercase, hex digits only. */
export function platformId(config) {
  return config.mac.toLowerCase().replace(/[^0-9a-f]/g, '');
}

const idsOf = (gladys, config) => gladys.externalIds(DEVICE_TYPE, platformId(config));

const temperature = (ids, key, name, extra = {}) => ({
  name,
  external_id: ids.feature(key),
  category: DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
  type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
  unit: DEVICE_FEATURE_UNITS.CELSIUS,
  min: -40,
  max: 100,
  read_only: true,
  has_feedback: false,
  keep_history: true,
  ...extra,
});

export const boiler = {
  key: DEVICE_TYPE,
  sceneTriggers: [FAULT_TRIGGER, FAULT_CLEARED_TRIGGER, MODE_CHANGED_TRIGGER],

  /** External id of the device, `undefined` while the module is not configured. */
  deviceExternalId(gladys, config) {
    return isConfigured(config) ? idsOf(gladys, config).device : undefined;
  },

  /** Discovery payload, `null` while the module is not configured. */
  buildDevice(gladys, config) {
    if (!isConfigured(config)) {
      return null;
    }
    const ids = idsOf(gladys, config);
    return {
      name: 'Immergas boiler',
      external_id: ids.device,
      // Polled once a minute at most; the user's interval is applied by
      // createPoller (src/devices/index.js).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        temperature(ids, FEATURE.ROOM_TEMPERATURE, 'Room temperature'),
        {
          ...temperature(ids, FEATURE.HEATING_TARGET, 'Heating target'),
          category: DEVICE_FEATURE_CATEGORIES.THERMOSTAT,
          type: DEVICE_FEATURE_TYPES.THERMOSTAT.TARGET_TEMPERATURE,
          min: HEATING_TARGET_RANGE.min,
          max: HEATING_TARGET_RANGE.max,
          read_only: false,
          has_feedback: true,
        },
        temperature(ids, FEATURE.DHW_TEMPERATURE, 'Hot water temperature'),
        {
          ...temperature(ids, FEATURE.DHW_TARGET, 'Hot water target'),
          category: DEVICE_FEATURE_CATEGORIES.WATER_HEATER,
          type: DEVICE_FEATURE_TYPES.WATER_HEATER.TARGET_TEMPERATURE,
          min: DHW_TARGET_RANGE.min,
          max: DHW_TARGET_RANGE.max,
          read_only: false,
          has_feedback: true,
        },
        temperature(ids, FEATURE.OUTDOOR_TEMPERATURE, 'Outdoor temperature'),
        {
          name: 'Fault code (0 = none)',
          external_id: ids.feature(FEATURE.FAULT_CODE),
          category: DEVICE_FEATURE_CATEGORIES.RISK,
          type: DEVICE_FEATURE_TYPES.RISK.INTEGER,
          min: 0,
          max: 9999,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  // Manifest action of the Configuration screen.
  actions: {
    async test_connection(gladys, { config }) {
      if (!isConfigured(config)) {
        return t(
          'Fill in the module address and MAC first.',
          "Renseignez d'abord l'adresse et la MAC du module.",
          'Tragen Sie zuerst Adresse und MAC des Moduls ein.',
          'Rellene primero la dirección y la MAC del módulo.',
        );
      }
      const status = await client.readStatus(config);
      const fault = status.faultCode ? ` (fault ${status.faultCode})` : '';
      return t(
        `Boiler reached, mode: ${status.mode ?? '?'}${fault}.`,
        `Chaudière jointe, mode : ${status.mode ?? '?'}${fault}.`,
        `Heizkessel erreicht, Modus: ${status.mode ?? '?'}${fault}.`,
        `Caldera alcanzada, modo: ${status.mode ?? '?'}${fault}.`,
      );
    },
  },

  /** Read the boiler, publish the states and fire the scene events. */
  async onPoll(gladys, config) {
    if (!isConfigured(config)) {
      return null;
    }
    let status;
    try {
      status = await client.readStatus(config);
    } catch (err) {
      await gladys
        .setConnectionStatus(
          false,
          t(
            'The boiler does not answer, check the module address, MAC and password.',
            'La chaudière ne répond pas, vérifiez adresse, MAC et mot de passe du module.',
            'Der Heizkessel antwortet nicht, prüfen Sie Adresse, MAC und Passwort des Moduls.',
            'La caldera no responde, compruebe la dirección, la MAC y la contraseña del módulo.',
          ),
        )
        .catch(() => {});
      throw err;
    }
    await gladys.setConnectionStatus(true);
    const ids = idsOf(gladys, config);
    const values = {
      [FEATURE.ROOM_TEMPERATURE]: status.roomTemperature,
      [FEATURE.HEATING_TARGET]: status.heatingTarget,
      [FEATURE.DHW_TEMPERATURE]: status.dhwTemperature,
      [FEATURE.DHW_TARGET]: status.dhwTarget,
      [FEATURE.OUTDOOR_TEMPERATURE]: status.outdoorTemperature,
      [FEATURE.FAULT_CODE]: status.faultCode,
    };
    const states = Object.entries(values)
      .filter(([, state]) => state !== null)
      .map(([key, state]) => ({ device_feature_external_id: ids.feature(key), state }));
    if (states.length > 0) {
      await gladys.publishStates(states);
    }
    await publishEvents(gladys, ids.device, lastStatus, status);
    lastStatus = status;
    return status;
  },

  /** A user command on a writable feature. */
  async onSetValue(gladys, { feature, value, config }) {
    const ids = idsOf(gladys, config);
    if (feature.external_id === ids.feature(FEATURE.HEATING_TARGET)) {
      await client.setHeatingTarget(config, Number(value));
    } else if (feature.external_id === ids.feature(FEATURE.DHW_TARGET)) {
      await client.setDhwTarget(config, Number(value));
    } else {
      throw new Error(`Feature ${feature.external_id} is read-only`);
    }
  },
};

// Events on TRANSITIONS only (never one per poll), and none on the very first
// read: there is nothing to compare with.
async function publishEvents(gladys, device, before, after) {
  if (!before) {
    return;
  }
  const hadFault = Boolean(before.faultCode);
  const hasFault = Boolean(after.faultCode);
  if (!hadFault && hasFault) {
    logger.info(`Fault ${after.faultCode}`);
    await gladys.publishSceneEvent(FAULT_TRIGGER, { device, fault_code: after.faultCode });
  } else if (hadFault && !hasFault) {
    await gladys.publishSceneEvent(FAULT_CLEARED_TRIGGER, { device });
  }
  if (before.mode !== after.mode && after.mode !== null) {
    await gladys.publishSceneEvent(MODE_CHANGED_TRIGGER, {
      device,
      mode: after.mode,
      previous_mode: before.mode ?? 'unknown',
    });
  }
}
