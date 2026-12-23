# Portfolio Duna

Portfolio de Jose Centeno en Astro, con un enjambre de partículas (Three.js), GSAP y Lenis. Español (`/`) e inglés (`/en/`).

```bash
npm install
npm run dev
npm run build
```

## Cambiar cosas

| Qué | Dónde |
|---|---|
| Paleta de colores | bloque `palette` de `src/styles/tokens.css` (página, carga y enjambre salen de ahí) |
| Textos y datos | `src/i18n/content.ts` |
| CV | En Google Drive: subir la nueva versión con "Gestionar versiones". Los enlaces están en `src/i18n/content.ts` |
| Figuras del enjambre | `src/scripts/swarm/shapes.ts`; cada sección elige la suya con `data-shape` |
| Scroll (un paso por gesto) | `src/scripts/stepper.ts` |
| Sincronía de la transformación con el scroll | `src/scripts/swarm/pace.ts` |
| Vuelo de búsqueda de «Ver proyectos», «Hablemos», «Contactar», «Arriba» y el menú (`data-fly`; con `data-fly="direct"` no hay flecha) | `src/scripts/flight.ts` (tiempos) y `searchTarget` en `swarm.ts` (recorrido) |
| Cursor | `src/scripts/cursor.ts` y `.cursor` en `global.css` |
| Movimiento del enjambre y del ratón | `src/scripts/swarm/swarm.ts` |
| Pantalla de carga | `playLoader` en `src/scripts/main.ts` |

El favicon (`public/favicon.svg`) tiene sus colores escritos aparte.
