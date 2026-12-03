// -----------------------------------------------------------------------------
// Dashboard widget: the boiler at a glance. Live tiles follow the published
// states; the status rows and the mode buttons come from the last read.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import * as client from './dominus/client.js';
import { FEATURE, boiler, getLastStatus, platformId, rememberMode } from './devices/boiler.js';
import { MODE_KEYS } from './dominus/registers.js';
import { isConfigured } from './config.js';
import { t } from './i18n.js';

const logger = createLogger({ name: 'widgets' });

export const BOILER_STATUS_WIDGET = 'boiler_status';

// One button action per mode: action keys must be unique within a content.
const MODE_ACTION_PREFIX = 'mode_';

const MODE_LABELS = {
  standby: t('Standby', 'Veille', 'Standby', 'En espera'),
  summer: t('Summer', 'Été', 'Sommer', 'Verano'),
  cooling: t('Cooling', 'Refroidissement', 'Kühlen', 'Refrigeración'),
  winter: t('Winter', 'Hiver', 'Winter', 'Invierno'),
};

const featureId = (gladys, config, key) =>
  gladys.externalIds(boiler.key, platformId(config)).feature(key);

export const WIDGETS = {
  [BOILER_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${BOILER_STATUS_WIDGET}`);
      if (!isConfigured(config)) {
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'text',
              text: t(
                'Configure the Dominus module to see the boiler.',
                'Configurez le module Dominus pour voir la chaudière.',
                'Konfigurieren Sie das Dominus-Modul, um den Heizkessel zu sehen.',
                'Configure el módulo Dominus para ver la caldera.',
              ),
            },
          ],
        };
      }
      const status = getLastStatus();
      const hasFault = Boolean(status?.faultCode);
      return {
        ttl_seconds: 60,
        components: [
          {
            type: 'value',
            label: t('Room', 'Pièce', 'Raum', 'Habitación'),
            icon: 'thermometer',
            device_feature: featureId(gladys, config, FEATURE.ROOM_TEMPERATURE),
          },
          {
            type: 'value',
            label: t('Hot water', 'Eau chaude', 'Warmwasser', 'Agua caliente'),
            icon: 'droplet',
            device_feature: featureId(gladys, config, FEATURE.DHW_TEMPERATURE),
          },
          {
            type: 'status',
            items: [
              {
                label: t('Mode', 'Mode', 'Modus', 'Modo'),
                icon: 'sliders',
                value: status?.mode
                  ? MODE_LABELS[status.mode]
                  : t('Unknown', 'Inconnu', 'Unbekannt', 'Desconocido'),
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: t('Fault', 'Défaut', 'Störung', 'Avería'),
                icon: 'alert-triangle',
                value: hasFault ? String(status.faultCode) : t('None', 'Aucun', 'Keine', 'Ninguna'),
                color: hasFault ? WIDGET_COLORS.DANGER : WIDGET_COLORS.SUCCESS,
              },
            ],
          },
          // `params` are declared here and sent back as-is: the handler never
          // receives user input.
          ...['winter', 'summer', 'standby'].map((mode) => ({
            type: 'button',
            label: MODE_LABELS[mode],
            style: status?.mode === mode ? 'primary' : 'secondary',
            action: { key: `${MODE_ACTION_PREFIX}${mode}` },
          })),
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${BOILER_STATUS_WIDGET}.${actionKey}`);
      const mode = actionKey.startsWith(MODE_ACTION_PREFIX)
        ? actionKey.slice(MODE_ACTION_PREFIX.length)
        : undefined;
      if (MODE_KEYS.includes(mode)) {
        if (!isConfigured(config)) {
          throw new Error('The Dominus module is not configured');
        }
        await client.setMode(config, mode);
        rememberMode(mode);
        return t('Mode changed.', 'Mode modifié.', 'Modus geändert.', 'Modo cambiado.');
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
