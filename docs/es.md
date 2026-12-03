# Immergas Dominus

Supervise y controle su caldera Immergas con el módulo Wi-Fi Dominus.

## Instalación

1. En Gladys, abra **Integraciones** y después la tienda de integraciones externas.
2. Busque **Immergas Dominus** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

1. Abra la pestaña **Configuración** e indique: la **dirección del módulo** (IP o nombre de host), el **puerto** (2000 por defecto), la **dirección MAC** impresa en el módulo y su **contraseña**.
2. Haga clic en **Probar la conexión** y guarde.
3. En **Dispositivos**, lance una búsqueda y añada la caldera.

## Uso

El dispositivo expone la temperatura de la habitación, la consigna de calefacción (modificable), la temperatura y la consigna de agua caliente (modificable), la temperatura exterior (si hay sonda) y el código de avería (0 = ninguno). Los valores se leen cada minuto por defecto; el intervalo se ajusta en la configuración.

**Importante:** el módulo acepta una sola conexión a la vez. Gladys abre una conexión corta en cada lectura y la cierra, pero la app de Immergas puede ser rechazada en ese momento.

## Escenas y paneles

- **Disparadores:** avería de la caldera, avería resuelta, modo cambiado (espera, verano, refrigeración, invierno).
- **Acciones:** cambiar el modo de la caldera, fijar la consigna de agua caliente (30 a 65 °C), leer la caldera ahora.
- **Widget:** _Caldera_, con temperaturas de habitación y agua caliente, modo, avería y botones de modo.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-immergas-dominus/issues).
