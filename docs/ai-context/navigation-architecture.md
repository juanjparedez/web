# Arquitectura de Navegación e Información — OpenHIOS

Última actualización: 2026-11-28 (aprobada por Juanjo).

Esta guía es la **fuente de verdad** para cualquier agente o colaborador que agregue secciones, herramientas, simuladores o guías a OpenHIOS. Reemplaza las restricciones históricas del sidebar aislado de radio y unifica todo el sitio bajo un solo modelo conceptual.

## 1. Los 4 Pilares Globales (`components/layout/navConfig.ts`)

Header (escritorio), Drawer (móvil), Footer (4 columnas) y `Cmd+K` comparten exactamente los mismos **4 pilares**:

1. **01 / HARDWARE (`Hardware`)** — Lo que construimos:
   - Proyectos ESP32 (`/projects`)
   - Pinouts y guías de cableado (`/pinouts`, `/pinouts/[pad|btdac|speaker]`)
   - Piezas 3D / Visor STL (`/prints`)
   - Stack de software recomendado (`/tools`)
2. **02 / WORKBENCH (`Herramientas`)** — Apps web diarias y calculadoras:
   - Workbench completo (`/workbench` — 56 herramientas por disciplina)
   - Calculadoras (`/calculators` — divididas con `Segmented` entre **Electrónica e Ingeniería** y **Cotidianas · Obra · Clima**)
   - Compositor Chiptune (`/composer`)
   - Mis Espacios (`/workbench/spaces`) y Explorador transversal (`/explore`)
3. **03 / LAB (`Laboratorio`)** — Simuladores interactivos, física e instrumentos (`/laboratorio`):
   - **Física y Espectro EM (GPU):** 6 labs WebGL (`/espectro/[lab]`)
   - **Instrumentos de banco:** 4 entrenadores (`/medicion/instrumentos/[multimetro|osciloscopio|roe|nanovna]`)
   - **Circuitos, RF y señales:** Lab DC, 9 simuladores RF, QPSK (`I/Q`), Monitor Serial WebUSB
   - **Consola Morse (CW):** 6 entrenadores (`/radio/morse/[trainer]`)
   - **Estudio de audio y síntesis:** Chiptune, Beatmaker 808, Jam Station, FFT, Afinador
4. **04 / GUÍAS (`Guías`)** — Cursos, examen ENACOM, devlog y referencias (`/guias`):
   - Fundamentos de Electricidad y Radio (`/radio`) + Multímetro (`/medicion/multimetro`)
   - Programa ENACOM Novicio (`/radio/programa`, bloques `A`–`D`, simulacro `/radio/practica`, imprimir `/radio/imprimir`)
   - Tutoriales y operación práctica (`/radio/tutoriales` Baofeng UV-5R + CHIRP, tabla de instrumentos, cableado)
   - Devlog (`/blog`), Glosario, Bandas y Fuentes PDF
   - Bloque secundario de sistema HIOS: Estadísticas (`/stats`), Libro de visitas (`/guestbook`), Acerca de HIOS (`/colophon`)

## 2. Reglas de integración (para no volver a fragmentar el sitio)

- **Ninguna sección debe sentirse como "otro sitio adentro de OpenHIOS":**
  - Usar layout de columna única (`max-width: 1180–1280px`), `PageIntro` estándar y cintas contextuales superiores (estilo `SpectrumNav`, `ElectronicsSubNav`, `SectionNav` en modo ribbon) — **no crear sidebars fijos propios ni paletas arcoíris separadas**.
- **Separar *simular/practicar* de *leer/estudiar*:**
  - Todo simulador o entrenador nuevo debe registrarse en `config/lab-catalog.ts` para aparecer automáticamente en `/laboratorio`, `/explore` y `Cmd+K` (`lib/workbench/commandEntries.ts`).
  - Toda guía o curso nuevo debe registrarse en `config/guides-catalog.ts` para aparecer en `/guias`, `/explore` y `Cmd+K`.
- **Calculadoras cotidianas y de obra:**
  - Mantenerlas en su propia sección dentro de `/calculators` (selector `Segmented`) para mejorarlas y hacerlas crecer sin mezclarlas con RCL/I2S/ADC.
- **Compatibilidad de URLs:**
  - Todas las URLs históricas (`/radio/...`, `/medicion/...`, `/espectro/...`, `/calculators`, `/composer`, `/workbench/...`) permanecen activas o con redirección limpia.
  - Toda ruta pública nueva debe añadirse a `app/sitemap.ts` y quedar alcanzable por enlaces desde `/[locale]`.
- **Consistencia de Skins, Tokens y Movimiento (`datasheet`, `terminal`, `blueprint`, `neon`, `pastel`, `win98` × `light`/`dark`):**
  - Nunca hardcodear fondos/textos (`#0e141f`, `#334155`, `#cbd5e1`) ni radios fijos en superficies/controles: usar siempre `--hios-bg`, `--hios-bg-secondary`, `--hios-bg-elevated`, `--hios-border`, `--hios-shadow-popover`, `--surface-radius`, `--control-radius`, `--control-radius-sm` y `--panel-bevel`.
  - Mantener `color-scheme` sincronizado en `:root`/`[data-theme='dark']` y `<meta name="color-scheme">` para chrome nativo y scrollbars.
  - Optar a animaciones de movimiento (escalado de apertura, lift en hover, `:active` táctil, rotación de chevrones) exclusivamente dentro de `@media (prefers-reduced-motion: no-preference)` y acotar hover-lifts a `@media (hover: hover)`.

## 3. Roadmap sustentable para próximas iteraciones

- **Hecho (Fase 1 + Fase 2 base):**
  - Pilares unificados en Header, Drawer y Footer (`navConfig.ts`, `SectionNavigation.tsx`, `Footer.tsx`).
  - Hubs `/laboratorio` (`config/lab-catalog.ts`) y `/guias` (`config/guides-catalog.ts`).
  - `Cmd+K` (`CommandPalette.tsx` + `lib/workbench/commandEntries.ts`) indexando herramientas, labs GPU, instrumentos, simuladores RF, Morse y guías.
  - Reemplazo del sidebar aislado `SectionNav` por cinta contextual superior integrada al sistema de diseño OpenHIOS.
  - Separación en `/calculators` entre Electrónica/Ingeniería y Cotidianas/Obra/Clima.
- **Próximos pasos opcionales (cuando quieras seguir iterando):**
  1. **Páginas standalone para los 9 simuladores RF** (hoy viven como anclas `#alterna`, `#antenas`, `#roe`, etc. dentro de `/radio/a-c`): extraer cada simulador a su propia ruta ligera enlazada desde `/laboratorio` y embebida en el capítulo correspondiente.
  2. **Consolidación de calculadoras duplicadas:** decidir si `/workbench/ohms-law` y `/workbench/resistor-color-code` muestran un aviso/enlace directo a `/calculators` o se consolidan en una sola implementación compartida.
  3. **Expansión de Calculadoras Cotidianas / Obra:** agregar nuevas utilidades prácticas dentro de la pestaña dedicada de `/calculators` sin recargar el catálogo de electrónica.
  4. **Localización completa de strings internos de `lab-catalog.ts` y `guides-catalog.ts`** a `en/de/it` (hoy el copy técnico está en español, consistente con `/espectro`, `/medicion` y `/radio`).
