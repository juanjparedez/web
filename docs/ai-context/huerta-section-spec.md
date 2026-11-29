# Especificación de Sección: Huerta OpenHIOS (`/huerta`)

Fecha de especificación: 2026-11-29  
Estado: En carpeta / Aprobado en arquitectura general (pendiente de implementación por fases)

---

## 1. Visión e integración en OpenHIOS

La sección `/huerta` reúne en un solo espacio **referencia agronómica abierta** y **cuaderno de campo compartido** para llevar seguimiento real de siembra, suelo, fertilizantes, fotos de evolución, cosechas y cata de sabor.

- **Capa pública (abierta en navegación):**
  - Calendario de siembra filtrable por región climática (con fechas orientativas de última/primera helada y modalidad almácigo vs. siembra directa).
  - Fichas técnicas por cultivo redactadas con el estándar humano de 3 capas (`TeachLayers` adaptado a huerta: **Biología y suelo → Práctica de huerta → Señales visuales y diagnóstico**).
  - Matriz de asociaciones benéficas / alelopatías negativas (por ejemplo, rabanito junto a lechuga o perejil) y reglas de rotación de cultivos (hoja, raíz, fruto, leguminosa).
  - Prueba local-first inmediata en el navegador (IndexedDB / localStorage) para quien visite la herramienta sin iniciar sesión.
- **Capa privada compartida (al iniciar sesión):**
  - Espacio de huerta propio y compartible por enlace/token de invitación (pensado en primer lugar para el uso colaborativo diario de **Juan y Flor** desde distintos teléfonos).
  - Persistencia centralizada en Cloudflare D1 + fotos WebP optimizadas en Cloudflare R2 (con respaldo automático local-first si R2 no está configurado).

---

## 2. Arquitectura técnica y control estricto de costos

Toda la arquitectura respeta la regla de **factura \$0 y cero peticiones implícitas a terceros** (`AGENTS.md`):

1. **Procesamiento 100 % local en cliente antes de subir nada:**
   - Las fotografías sacadas con la cámara del celular se redimensionan y recomprimen en el navegador (Canvas / `OffscreenCanvas`) a **WebP**, lado mayor máximo `1200 px`, calidad `0.78` (~80–150 KB por foto), eliminando metadatos EXIF/GPS antes de guardar.
2. **Almacenamiento híbrido de imágenes (R2 free tier / IndexedDB):**
   - **Opción primaria en producción:** Cloudflare **R2** (capa gratuita: `10 GB/mes` de almacenamiento y `\$0` de egreso) con validación server-side de MIME (`image/webp`), tamaño máximo (`300 KB`) y límite duro de cuota por huerta para impedir consumo fuera de cuota gratuita.
   - **Fallback automático:** si el entorno no tiene binding `R2` habilitado, el cliente guarda el blob comprimido en **IndexedDB** local y permite exportar/importar paquetes `.json` o `.zip`.
3. **Consultas D1 livianas y cacheadas:**
   - Lectura inicial compacta de la huerta activa (sin polling periódico).
   - Validación de sesión mediante cookie `HttpOnly` existente y rate-limit por endpoint usando los bindings `RATE_LIMIT_*` ya presentes en `wrangler.jsonc`.

---

## 3. Modelo de datos (futura migración `migrations/0011_garden.sql`)

```sql
gardens (id, name, region_code, created_by, created_at)
garden_members (garden_id, user_id, role, invited_by, joined_at)
garden_beds (id, garden_id, name, width_cm, length_cm, sun_hours, soil_notes, layout_json, sort_order)
crop_batches (id, garden_id, bed_id, crop_slug, variety, seed_id, sown_at, transplanted_at, stage, quantity, notes)
batch_events (id, batch_id, kind, title, product_name, dose, withholding_days, notes, occurred_at, author_id)
harvest_logs (id, batch_id, harvested_at, weight_g, units, flavor_score, texture_score, notes, author_id)
seed_bank (id, garden_id, crop_slug, variety, origin, harvested_year, quantity_note, germination_pct, own_saved, notes)
photo_entries (id, garden_id, batch_id, bed_id, r2_key, stage, caption, taken_at, author_id)
```

- **Etapas de lote (`stage`):** `seed` → `germination` → `seedling` → `growing` → `harvest` → `done`.
- **Tipos de evento (`batch_events.kind`):** `water` (riego), `fertilizer` (fertilizante/enmienda con `product_name`, `dose` y `withholding_days` de carencia antes de cosechar), `thin` (raleo), `prune` (poda/desbrote), `pest` (plaga/observación), `note`.
- **Cata y rendimiento (`harvest_logs`):** cruza gramos o unidades cosechadas contra los `m²` del cantero + puntaje de sabor/textura y observaciones de quien probó la tanda.

---

## 4. Funcionalidad núcleo prevista

### A. Mapa de canteros y asociaciones
- Vista visual basada en `components/viz/VizSchematic.tsx` (zoom táctil + filtro por estado/familia botánica) para dibujar la huerta real en centímetros y orientación solar.
- Alerta visual cuando dos cultivos cercanos compiten o se benefician, e historial de qué familia ocupó cada cantero la temporada anterior (rotación raíz → hoja → fruto → leguminosa).

### B. Seguimiento de tandas («Perejil», «Rabanito», etc.)
- Tarjeta de cada tanda activa con barra de progreso estimada hasta cosecha según días promedio de la especie (`rabanito`: 25–35 días; `perejil`: 70–90 días desde siembra, 14–21 días de germinación lenta).
- Flujo de registro rápido en celular (**«manos con tierra»**): botones grandes (`>= 48 px`), acceso directo desde botón flotante `+ Registrar` (foto, riego, abono, cosecha o nota en 2 toques) y captura directa desde cámara trasera (`capture="environment"`).

### C. Fertilizantes, enmiendas y carencias
- Registro estructurado de enmiendas (compost maduro, humus de lombriz, harina de hueso, ceniza, té de compost, purín de ortiga o fertilizantes foliares/NPK).
- Aviso automático de días de carencia cuando corresponde antes de volver a cosechar hojas o frutos.

### D. Banco de semillas
- Inventario por variedad, proveedor o cosecha propia, año de envase/recolección y vida útil orientativa (por ejemplo: cebolla/perejil pierden poder germinativo en 1–2 años; rabanito/tomate duran 4–5 años en lugar seco y fresco).
- Descuento o marcado rápido al sembrar una nueva tanda y opción de generar sobres propios cuando se dejan plantas semillar.

### E. Calendario regional de siembra
- Regiones iniciales (enfocadas en Argentina + hemisferio sur, extensibles por hemisferio/latitud):
  - **Pampa húmeda / AMBA** (última helada media fines de agosto)
  - **Cuyo / Valle árido**
  - **Patagonia / Zona fría**
  - **NOA / NEA subtropical**
- Vista dual: *«Qué puedo sembrar este mes»* vs. *fichero anual completo* con distinción entre almácigo protegido y siembra directa a tierra.
- Especies iniciales de arranque rápido: rabanito, perejil, rúcula, lechuga, acelga, espinaca, albahaca, tomate, pimiento, zanahoria, remolacha, ajo, cebolla de verdeo, caléndula y copetes (control biológico de bordes).

### F. Rendimiento visual y futuro puente con Hardware HIOS
- Gráficos livianos de producción por cultivo/temporada y línea temporal sobre `lib/viz/plot2d.ts` (respetando 0 % CPU en reposo).
- Compatibilidad futura con módulos ESP32 de la línea hardware de OpenHIOS: lectura local (WebUSB o endpoint HTTP local en LAN) de sensores capacitivos de humedad de suelo y temperatura de sustrato/aire asociados a cada `bed_id`.

---

## 5. Roadmap sugerido en 4 fases entregables

1. **Fase 1 — Referencia pública + Calendario regional + Banco de semillas local:** rutas `/huerta`, `/huerta/calendario`, `/huerta/semillas`, fichas en 3 capas para cultivos iniciales y persistencia local-first completa sin necesidad de cuenta.
2. **Fase 2 — Croquis de canteros + Tandas de cultivo + Fertilizantes/Enmiendas:** vista esquemática sobre `VizSchematic`, alta de tandas (perejil, rabanito, etc.), línea de eventos, recordatorios visuales y matriz de asociaciones.
3. **Fase 3 — Huerta compartida D1 (Juan + Flor) + Cosecha y cata de sabor:** migración `0011_garden.sql`, API endpoints protegidos con invitación compartida, tablero de rendimiento y notas de sabor por autor.
4. **Fase 4 — Bitácora fotográfica WebP (R2 / IndexedDB) + Puente ESP32:** compresión en navegador sin EXIF, comparador visual de etapas y lectura opcional de sensores de humedad locales.
