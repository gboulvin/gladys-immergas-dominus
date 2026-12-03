// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// the manifest (`gladys.getConfig()` / `gladys.onConfigUpdated()`).
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  host: '',
  port: 2000, // port of the Dominus Wi-Fi module
  mac: '',
  password: '',
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults, forcing the types (a form may send
 * numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const number = (value, fallback) => {
    const parsed = Number(value ?? fallback);
    return Number.isFinite(parsed) ? parsed : fallback;
  };
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    host: String(raw.host ?? DEFAULT_CONFIG.host).trim(),
    port: number(raw.port, DEFAULT_CONFIG.port),
    mac: String(raw.mac ?? DEFAULT_CONFIG.mac).trim(),
    password: String(raw.password ?? DEFAULT_CONFIG.password),
    poll_frequency: number(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}

/** The module is reachable only once host and MAC are known. */
export function isConfigured(config) {
  return config.host !== '' && config.mac !== '';
}
