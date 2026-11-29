# Estándares de Visualización (`viz`) y Manual Técnico — OpenHIOS

Última actualización: 2026-11-29.

## 1. Librería interna de visualización (`lib/viz/` + `components/viz/`)

Todo gráfico interactivo, osciloscopio, simulador GPU o diagrama esquemático nuevo debe apoyarse en estas primitivas compartidas en lugar de inventar loops de `requestAnimationFrame` o helpers WebGL ad-hoc:

- **`lib/viz/stageLifecycle.ts`**:
  - `syncCanvasBuffer(canvas, maxDpr = 2)`: sincroniza `width` **y** `height` con `devicePixelRatio` acotado.
  - `useStageActive(ref, pauseOnBlur = true)`: pausa automáticamente al salir del viewport (`IntersectionObserver`), cambiar de pestaña (`visibilitychange`) o perder foco de ventana (`window.blur`).
  - `useStageLoop(active, onFrame)`: loop `rAF` con `dt` acotado a `100 ms` que se detiene por completo cuando `!active` (0 % CPU/GPU en reposo).
  - `useCanvasResize(ref, onResize)`: `ResizeObserver` por contenedor (no `window.resize`).
- **`lib/viz/glContext.ts`**:
  - `createGlTracker(gl, canvas)`: registra y elimina explícitamente programas, shaders, buffers, texturas, FBOs y VAOs antes de liberar el contexto (`WEBGL_lose_context`), y escucha `webglcontextlost`.
  - `createUniformCache(gl, program)`: evita llamadas repetidas sin caché a `gl.getUniformLocation()` dentro de loops de animación.
- **`lib/viz/plot2d.ts`**:
  - `drawScopeReticle`, `drawPhosphorPolyline`, `drawHorizontalMarker`: pantallas calibradas de instrumento con brillo phosphor en doble pasada (sin `ctx.shadowBlur` lento).
- **`components/viz/`**:
  - `VizInstrument` / `VizReadouts`: carcasa de instrumento coherente con los 6 skins de OpenHIOS.
  - `BenchDisplays` (`OscilloscopeCanvas`, `NanoVnaCanvas`, `SwrBarMeter`): pantallas calibradas para `/medicion`.
  - `VizSchematic`: visor con zoom explícito y soporte para filtrado por bus/función en Pinouts y esquemáticos.
  - `AudioScopeCanvas`: osciloscopio calibrado del bus maestro de audio (0 % CPU en reposo/offscreen/blur).
- **`lib/audio/runtime.ts`**:
  - `getAudioContext()` / `ensureAudioRunning()`: singleton Web Audio con suspensión automática al ocultar la pestaña (`visibilitychange`).
  - `createMasterChain(ctx, volume, withAnalyser)`: ganancia maestra + limitador suave + analizador FFT/onda compartido.

### Consolidación de Audio y `/composer`
- **`/workbench/beatmaker`** redirige estáticamente a **`/composer`** (patrón gemelo de `/workbench/chiptune`), evitando dos secuenciadores paralelos y presets artificiales.
- **`/composer`** concentra transporte con osciloscopio maestro en vivo, barra horizontal de pistas en móvil, grilla de batería ampliada, piano roll con controles secundarios plegables y `TouchKeyboard` (teclado táctil de 1 octava + 8 pads de percusión).
- Los instrumentos de micrófono (`SpectrumAnalyzerTool`, `LevelMeterTool`, `SignalScope`) comparten ciclo de vida `useStageActive`/`useStageLoop` y trazado phosphor en `lib/viz/plot2d.ts`.

### Reglas de rendimiento para `/espectro` y simuladores

1. **Cero trabajo en reposo:** vistas estáticas o pausadas (`SpectrumExplorer` por defecto, `WaveScene` en pausa, `FiberLab`, `BlackbodyLab`) no corren `rAF`; redibujan bajo demanda cuando cambia un parámetro, el tamaño o la cámara.
2. **Sin bloqueos síncronos en el hilo principal:** los pre-calentamientos físicos (como `RippleTank`) se ejecutan en lotes distribuidos entre frames.
3. **Sin alocaciones por frame:** preasignar `Float32Array` y actualizar texturas dinámicas con `texSubImage2D` en vez de recrear texturas/buffers a 60 fps.
4. **Frecuencia compartida:** `/espectro/explorador` y `/espectro/onda` persisten `logF` en `sessionStorage` (`hios.spectrum.logF`) salvo que un `?f=` explícito lo sobreescriba.

## 2. Estándar editorial del Manual de Radioafición y Electrónica (`TeachLayers`)

Usar `components/learning/TeachLayers.tsx` para nuevos temas y migraciones progresivas de capítulos. Cada concepto se redacta en **español claro, humano y directo** (sin latiguillos de IA) con tres capas visibles y filtrables:

1. **01 / FÍSICA — Qué ocurre en realidad:** principio físico exacto, sin simplificaciones falsas.
2. **02 / INGENIERÍA — Ecuaciones y taller:** fórmulas con unidades, órdenes de magnitud reales (`50 Ω`, `13,8 V`, `5 W`, `-73 dBm`) y errores típicos de banco.
3. **03 / INTUICIÓN — Analogías y su límite:** 1 o 2 analogías concretas para lectores sin background técnico previo, siempre cerrando con **«Dónde deja de valer»** para evitar mitos conceptuales.

### Estado de progreso y próximos pasos
- **Completado (2026-11-29):**
  - Bloque 2 de Audio y `/composer`: runtime compartido `lib/audio/runtime.ts`, `AudioScopeCanvas` y migración de `SpectrumAnalyzerTool`/`LevelMeterTool`/`SignalScope` a `lib/viz/`, retiro de `BeatmakerTool` con redirect estático a `/composer`, consola en 4 pestañas mobile-first con `TouchKeyboard` (teclado + drum pads) y eliminación de emojis en `SongGenerator` y grilla de batería.
- **Completado (2026-11-28):**
  - `lib/viz/` (`stageLifecycle.ts`, `glContext.ts`, `plot2d.ts`, `wave3d.ts`) y `components/viz/` (`VizInstrument`, `BenchDisplays`, `VizSchematic`).
  - Reemplazo de Three.js (~600 KB) en `/espectro/onda` por `lib/viz/wave3d.ts` (rotación 3D interactiva con mouse/touch, pausa 0 % CPU y carga instantánea).
  - Rescate de `/espectro` (pausa por foco/blur/visibility/viewport, caché de uniforms y `texSubImage2D` en Chladni, pre-calentamiento por lotes en Cubeta, disposición real de recursos GPU, frecuencia compartida en sesión).
  - Mejora visual de `QpskSimulator` (pausa automática + trazos phosphor sin `shadowBlur`), `/medicion` (DSO calibrado con trigger y free-run, NanoVNA con barrido S11 + Carta de Smith, medidor de barras ROE/FWD/REF sin emojis) y Pinouts (`VizSchematic` con zoom + filtro por bus).
  - Sistema editorial `TeachLayers` (3 capas: Física → Ingeniería → Analogías + límite) aplicado a las **9 lecciones conceptuales** (`voltage`, `current`, `resistance`, `power`, `ohm`, `series`, `parallel`, `waves`, `propagation`, `morse` → 10 temas) y validador automático `node scripts/editorial-tone-check.mjs`.
- **Pendiente para iteraciones siguientes:**
  1. Extender `TeachLayers` a los capítulos `A`–`D` del temario ENACOM (`ChapterA`–`ChapterD`).
  2. Sumar nuevos laboratorios en `/espectro` sobre `lib/viz/`: Phased Array (lóbulos de antena 2D), Doppler (satélites LEO / luz), Ionosfera día/noche y Polarización / Ley de Malus.
  3. Unificar los osciloscopios de `/calculators` (`components/instruments/`) sobre `lib/viz/plot2d.ts`.
