# Immergas Dominus

Monitor and control your Immergas boiler through its Dominus Wi-Fi module.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Immergas Dominus** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

1. Open the **Configuration** tab and fill in: the **module address** (IP or host name), the **port** (2000 by default), the **MAC address** printed on the module and its **password**.
2. Click **Test the connection**, then save.
3. In **Devices**, run a scan and add the boiler.

## Usage

The boiler device exposes the room temperature, the heating target (writable), the hot water temperature and target (writable), the outdoor temperature (when a probe is wired) and the fault code (0 = none). Values are read every minute by default; change the interval in the configuration.

**Important:** the module accepts one connection at a time. Gladys opens a short connection for each read and closes it, but the Immergas app can be refused during that moment.

## Scenes and dashboards

- **Triggers:** boiler fault, fault cleared, mode changed (standby, summer, cooling, winter).
- **Actions:** set the boiler mode, set the hot water target (30 to 65 °C), read the boiler now.
- **Widget:** _Boiler_, with room and hot water temperatures, mode, fault and mode buttons.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-immergas-dominus/issues).
