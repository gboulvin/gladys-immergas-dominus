// -----------------------------------------------------------------------------
// Client of the boiler. It speaks in registers to a TRANSPORT, an object with:
//   - readRegisters(addresses): Promise<Record<address, number>>
//   - writeRegister(address, value): Promise<void>
//   - close(): Promise<void>
//
// The module accepts ONE connection at a time (the official app shares that
// slot): the client opens a transport per operation and always closes it.
//
// The wire protocol (handshake with the module MAC and password, framing) is
// NOT implemented yet: `tcpTransportFactory` fails with a clear message until
// it is, and tests inject a fake with `setTransportFactory`.
// -----------------------------------------------------------------------------

import {
  DHW_TARGET_RANGE,
  HEATING_TARGET_RANGE,
  MODES,
  REGISTERS,
  decodeStatus,
  encodeTemperature,
} from './registers.js';

export class ProtocolNotImplementedError extends Error {
  constructor() {
    super('The Dominus module wire protocol is not implemented yet');
    this.name = 'ProtocolNotImplementedError';
  }
}

function tcpTransportFactory() {
  throw new ProtocolNotImplementedError();
}

let transportFactory = tcpTransportFactory;

/** Replace the transport factory (tests); no argument restores the default. */
export function setTransportFactory(factory = tcpTransportFactory) {
  transportFactory = factory;
}

async function withTransport(config, operation) {
  const transport = await transportFactory({
    host: config.host,
    port: config.port,
    mac: config.mac,
    password: config.password,
  });
  try {
    return await operation(transport);
  } finally {
    await transport.close();
  }
}

function assertInRange(value, { min, max }, what) {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new Error(`${what} must be between ${min} and ${max}`);
  }
}

export function readStatus(config) {
  return withTransport(config, async (transport) =>
    decodeStatus(await transport.readRegisters(Object.values(REGISTERS))),
  );
}

export async function setMode(config, mode) {
  if (!(mode in MODES)) {
    throw new Error(`Unknown mode "${mode}"`);
  }
  return withTransport(config, (transport) => transport.writeRegister(REGISTERS.MODE, MODES[mode]));
}

export async function setDhwTarget(config, celsius) {
  assertInRange(celsius, DHW_TARGET_RANGE, 'The hot water target');
  return withTransport(config, (transport) =>
    transport.writeRegister(REGISTERS.DHW_TARGET, encodeTemperature(celsius)),
  );
}

export async function setHeatingTarget(config, celsius) {
  assertInRange(celsius, HEATING_TARGET_RANGE, 'The heating target');
  return withTransport(config, (transport) =>
    transport.writeRegister(REGISTERS.HEATING_TARGET, encodeTemperature(celsius)),
  );
}
