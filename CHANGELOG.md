# Registro de cambios

## [2.0.0]

Versión para Foundry VTT v14 (preparada para la 14.371). Para Foundry v13 sigue disponible la 1.0.x, en la rama `main`.

### Cambiado

- Compatibilidad: Foundry v14. El manifiesto declara el tipo de paquete («system») y cada línea (v13 en `main`, v14 en `v14`) tiene su propio manifiesto.
- Las tarjetas de tirada, daño y desesperación aplican el modo de visibilidad del chat de v14 (`ChatMessage.applyMode`) en lugar del antiguo modo de tirada; el ataque «a ciegas» del fanfarrón usa el modo «blind».
- Los efectos temporales usan la duración y la caducidad de v14 (valor y unidad, y marca de caducado): el sistema ya no cuenta asaltos ni tiempo por su cuenta, solo retira los efectos caducados y avisa al Maestresala.
- El estado «Derribado» se localiza por su identificador en el nuevo registro de estados de v14.
- El importador de compendios reemplaza lo ya importado con `createOrReplaceDocuments`, como pide v14.
- Los compendios se generan con las estadísticas de documento que pide v14 (fechas de creación y modificación).

### Corregido

- El importador ya no intenta conservar el identificador de un documento del mundo que no procede de la importación anterior.

## [1.0.0]

Primera versión pública.

- Sistema para Foundry VTT v13 con todos los textos en español, incluida la expansión *Chain Censer #1* traducida.
- Tiradas d100 con críticos, pifias, Pesar y desesperación; ventaja y desventaja; tabla de Heridas y tirada de muerte.
- Fichas de personaje, empleado y criatura; asistente de creación de personaje con las tablas del libro.
- Motor de efectos: modificadores de tirada, bonos pasivos, duraciones y objetos con automatización.
- Combate: iniciativa de grupo, ataques y poderes con tarjeta de daño, sangrado automático, estados en el token y fin de combate con resumen.
- Mesa del Maestresala: grupo, combate, camino (calendario de la Iglesia, viajes y encuentros, plaga), generadores, descanso y sonidos.
- Descanso por periodos, puntos de mejora, exorcismos, invocación de ángeles y generadores de adversarios.
- Panel de sonidos con 9 ambientes y 15 efectos propios.
- Dados 3D para Dice So Nice.
- 15 compendios: reglas, Chain Censer #1, clases, habilidades, armas, armaduras, equipo, plegarias, tatuajes, reliquias, aflicciones, poderes demoníacos, bestiario, tablas y macros.
- Nivel de automatización (completa, equilibrada o mínima).
