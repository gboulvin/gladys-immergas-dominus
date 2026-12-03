# Immergas Dominus

Immergas-Heizkessel über das Dominus-WLAN-Modul überwachen und steuern.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Immergas Dominus** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

1. Öffnen Sie den Tab **Konfiguration** und tragen Sie ein: die **Adresse des Moduls** (IP oder Hostname), den **Port** (standardmäßig 2000), die auf dem Modul aufgedruckte **MAC-Adresse** und sein **Passwort**.
2. Klicken Sie auf **Verbindung testen** und speichern Sie.
3. Starten Sie unter **Geräte** eine Suche und fügen Sie den Heizkessel hinzu.

## Nutzung

Das Gerät liefert Raumtemperatur, Heizungs-Sollwert (änderbar), Warmwassertemperatur und -Sollwert (änderbar), Außentemperatur (bei angeschlossenem Fühler) und Störungscode (0 = keine). Die Werte werden standardmäßig jede Minute gelesen; das Intervall ist in der Konfiguration einstellbar.

**Wichtig:** Das Modul akzeptiert nur eine Verbindung gleichzeitig. Gladys öffnet für jede Abfrage kurz eine Verbindung und schließt sie wieder, die Immergas-App kann in diesem Moment abgelehnt werden.

## Szenen und Dashboards

- **Auslöser:** Heizkesselstörung, Störung behoben, Modus geändert (Standby, Sommer, Kühlen, Winter).
- **Aktionen:** Heizkesselmodus ändern, Warmwasser-Sollwert setzen (30 bis 65 °C), Heizkessel jetzt lesen.
- **Widget:** _Heizkessel_ mit Raum- und Warmwassertemperatur, Modus, Störung und Modus-Tasten.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-immergas-dominus/issues).
