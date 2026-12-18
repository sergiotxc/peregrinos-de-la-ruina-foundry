# Peregrinos de la Ruina para Foundry VTT v14 (no oficial, en español)

Sistema no oficial para jugar a *Peregrinos de la Ruina* (Panic Engine) en Foundry VTT v14, con todos los textos en español e incluyendo la expansión *Chain Censer #1* traducida. Tiradas d100 con críticos, pifias, Pesar y desesperación; fichas de personaje, empleado y criatura; creación de personaje guiada; y una Mesa del Maestresala con todo lo que necesita quien dirige la partida.

> **Se recomienda tener el reglamento.** *Peregrinos de la Ruina* es un juego de Psychoda Press (edición en castellano de Outremer Ediciones). Este sistema es una herramienta para Foundry y no sustituye al libro. Los compendios contienen contenido de juego del libro y de *Chain Censer #1*: es contenido de sus titulares y no está cubierto por la licencia de este proyecto (ver [Créditos y licencias](#créditos-y-licencias)).

Es un proyecto de aficionados, gratuito y sin ánimo de lucro. No está afiliado a Psychoda Press, a Outremer Ediciones ni a los autores, ni cuenta con su aval.

## Instalación

**Desde Foundry (recomendado)**

1. En Foundry, ve a **Sistemas de juego → Instalar sistema**.
2. Pega esta URL en **URL del manifiesto** y pulsa **Instalar**:

   ```
   https://raw.githubusercontent.com/sergiotxc/peregrinos-de-la-ruina-foundry/v14/system.json
   ```

3. Crea un mundo con el sistema **Peregrinos de la Ruina (no oficial, en español)**.

Foundry avisará cuando haya versiones nuevas.

**A mano**: descarga `peregrinos-ruina.zip` de la [release v2.0.0](https://github.com/sergiotxc/peregrinos-de-la-ruina-foundry/releases/tag/v2.0.0), crea la carpeta `Data/systems/peregrinos-ruina/` y descomprime el ZIP dentro. Debe quedar `Data/systems/peregrinos-ruina/system.json`.

Requiere Foundry VTT v14. Para los dados 3D se recomienda el módulo *Dice So Nice*.

**¿Sigues en Foundry v13?** Usa la versión 1.0.x (rama `main`), con este manifiesto:

```
https://raw.githubusercontent.com/sergiotxc/peregrinos-de-la-ruina-foundry/main/system.json
```

## Capturas

| Ficha de personaje | Mesa del Maestresala |
| :---: | :---: |
| ![Ficha de personaje](docs/img/ficha.webp) | ![Mesa del Maestresala](docs/img/mesa.webp) |

| Tarjetas de tirada en el chat | Ataque y daño |
| :---: | :---: |
| ![Tarjetas de tirada: éxito, crítico, fallo y pifia](docs/img/tirada.webp) | ![Tarjetas de ataque y de daño](docs/img/ataque.webp) |

| Exorcismo |
| :---: |
| ![Ventana de exorcismo](docs/img/exorcismo.webp) |

## Qué incluye

- **Tiradas**: d100 bajo atributo o salvación, críticos y pifias con dobles, Pesar, tirada de desesperación, ventaja y desventaja, tabla de Heridas y tirada de muerte.
- **Fichas**: personaje (con pestañas Principal, Combate, Equipo, Estado e Historia), empleado y criatura, con objetos de once tipos.
- **Creación de personaje** guiada, con las tablas del libro y de *Chain Censer #1*, y subida de nivel con puntos de mejora.
- **Efectos y automatización**: modificadores de tirada, bonos pasivos y duraciones. Un ajuste de nivel de automatización (completa, equilibrada o mínima) decide cuánto hace solo el sistema.
- **Combate**: iniciativa de grupo, tarjetas de ataque y daño, armadura y desgaste, sangrado, estados en el token y resumen al terminar el combate.
- **Mesa del Maestresala**: grupo, combate, camino (calendario de la Iglesia, viajes y encuentros, plaga), generadores de adversarios, descanso y panel de sonidos.
- **Descanso por periodos**, exorcismos, invocación de ángeles y generadores (gente armada, Soberano Olvidado, demonios por nivel, bocas del Infierno, botín…).
- **Sonidos**: 9 ambientes y 15 efectos propios, sintetizados para este proyecto.
- **Dados 3D** para *Dice So Nice* con el estilo del sistema.
- **15 compendios**: reglas, *Chain Censer #1*, clases, habilidades, armas, armaduras, equipo, plegarias, tatuajes, reliquias, aflicciones, poderes demoníacos, bestiario, tablas y macros.

## Uso

- Al entrar por primera vez en un mundo, el Maestresala puede **importar los compendios** de golpe (también desde el directorio de compendios o con la macro «Importar compendios»).
- **Crear personaje** abre el asistente desde la ficha. Pulsa el nombre de un atributo o una salvación para tirar.
- La **Mesa del Maestresala** se abre desde el directorio de actores o con `Mayús+V`.
- El compendio **Reglas de Peregrinos de la Ruina → Guía del sistema en Foundry** explica cómo funciona todo. Además, el archivo [`MANUAL.html`](MANUAL.html) trae un manual de uso ilustrado; con el sistema instalado se abre en `/systems/peregrinos-ruina/MANUAL.html`.

## Desarrollo

Requiere Node 18 o superior.

```
npm install
npm run validate       # comprueba el manifiesto, las rutas citadas y los compendios
npm run build:packs    # compila packs-src/ a packs/ (cierra Foundry antes)
```

Los datos de los compendios están en `packs-src/` (JSON); `packs/` se genera y no se versiona. `_fuentes/` guarda los scripts de Python con los datos originales de los que salen los compendios y `module/data/tablas.mjs`. Al publicar una release en GitHub (Releases → Draft a new release, con una etiqueta `vX.Y.Z` nueva), GitHub Actions compila los compendios y le adjunta `system.json` y `peregrinos-ruina.zip`. Antes, añade la sección de esa versión a `CHANGELOG.md`.

## Créditos y licencias

- Código y material propio (plantillas, estilos, imágenes de los dados, sonidos): [GNU AGPL-3.0](LICENSE.txt).
- *Peregrinos de la Ruina* © Donn Stroud y Adam B. Forman (Psychoda Press); edición en castellano de Outremer Ediciones. *Chain Censer #1* © sus autores. El contenido de juego de esos libros incluido en los compendios es de sus titulares y no está cubierto por la AGPL. Aviso completo en [THIRD-PARTY-LICENSE.txt](THIRD-PARTY-LICENSE.txt).
- Fuentes tipográficas (Uncial Antiqua, Alegreya, Grenze Gotisch, UnifrakturMaguntia, IM Fell English) bajo la SIL Open Font License.
- Este proyecto no admite donaciones ni contenido de pago.
