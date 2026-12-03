// -----------------------------------------------------------------------------
// Register map of the boiler, as exposed by the Dominus Wi-Fi module for the
// Modbus-based boilers (Magis Combo / Pro). Addresses follow the public
// description of the Home Assistant "Immergas Dominus" integration.
//
// ASSUMPTIONS TO CHECK ON REAL HARDWARE: the numeric value of each operation
// mode and the scaling of the temperature registers are not documented in
// public: they are isolated here (MODES, TEMPERATURE_SCALE) so that fixing
// them touches nothing else.
// -----------------------------------------------------------------------------

export const REGISTERS = {
  MODE: 2000,
  HEATING_ROOM_TEMPERATURE: 2011,
  HEATING_TARGET: 2015,
  DHW_TARGET: 2095,
  FAULT_CODE: 2100,
  OUTDOOR_TEMPERATURE: 3002,
  DHW_TEMPERATURE: 3016,
};

// Operation modes, in the order the boiler lists them.
export const MODES = { standby: 0, summer: 1, cooling: 2, winter: 3 };
export const MODE_KEYS = Object.keys(MODES);

// Raw register value -> °C (assumed: tenths of a degree).
export const TEMPERATURE_SCALE = 10;

// The outdoor register reads 0xFF when no outdoor probe is wired.
const NO_PROBE = 0xff;

export const DHW_TARGET_RANGE = { min: 30, max: 65 };
export const HEATING_TARGET_RANGE = { min: 5, max: 35 };

const toCelsius = (raw) => (raw === undefined ? null : raw / TEMPERATURE_SCALE);

/**
 * Decode the raw registers (address -> integer) into a status object. A value
 * the boiler did not answer is `null`.
 */
export function decodeStatus(raw) {
  const modeKey = MODE_KEYS.find((key) => MODES[key] === raw[REGISTERS.MODE]);
  return {
    mode: modeKey ?? null,
    outdoorTemperature:
      raw[REGISTERS.OUTDOOR_TEMPERATURE] === NO_PROBE
        ? null
        : toCelsius(raw[REGISTERS.OUTDOOR_TEMPERATURE]),
    dhwTemperature: toCelsius(raw[REGISTERS.DHW_TEMPERATURE]),
    roomTemperature: toCelsius(raw[REGISTERS.HEATING_ROOM_TEMPERATURE]),
    heatingTarget: toCelsius(raw[REGISTERS.HEATING_TARGET]),
    dhwTarget: toCelsius(raw[REGISTERS.DHW_TARGET]),
    faultCode: raw[REGISTERS.FAULT_CODE] ?? null,
  };
}

export const encodeTemperature = (celsius) => Math.round(celsius * TEMPERATURE_SCALE);
