import { setTransportFactory } from '../src/dominus/client.js';
import { MODES, REGISTERS } from '../src/dominus/registers.js';
import { normalizeConfig } from '../src/config.js';
import { resetLastStatus } from '../src/devices/boiler.js';

export const config = normalizeConfig({
  host: '192.168.1.50',
  mac: 'AA:BB:CC:DD:EE:FF',
  password: 'secret',
});

/** Install a fake module; `registers` is mutable by the test, `writes` records. */
export function installFakeModule(overrides = {}) {
  const module = {
    registers: {
      [REGISTERS.MODE]: MODES.winter,
      [REGISTERS.HEATING_ROOM_TEMPERATURE]: 205,
      [REGISTERS.HEATING_TARGET]: 210,
      [REGISTERS.DHW_TARGET]: 500,
      [REGISTERS.FAULT_CODE]: 0,
      [REGISTERS.OUTDOOR_TEMPERATURE]: 0xff,
      [REGISTERS.DHW_TEMPERATURE]: 480,
      ...overrides,
    },
    writes: [],
    opened: 0,
    closed: 0,
  };
  setTransportFactory(async () => {
    module.opened += 1;
    return {
      readRegisters: async () => ({ ...module.registers }),
      writeRegister: async (address, value) => {
        module.writes.push({ address, value });
        module.registers[address] = value;
      },
      close: async () => {
        module.closed += 1;
      },
    };
  });
  resetLastStatus();
  return module;
}

export const resetModule = () => {
  setTransportFactory();
  resetLastStatus();
};
