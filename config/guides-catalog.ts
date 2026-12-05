export type GuideCategoryId = 'fundamentals' | 'enacom' | 'hardware' | 'reference';

export interface GuideEntry {
  id: string;
  category: GuideCategoryId;
  href: string;
  badge: string;
  title: string;
  summary: string;
  keywords: string;
}

export const GUIDE_CATEGORIES: readonly { id: GuideCategoryId; code: string; label: string; summary: string }[] = [
  { id: 'fundamentals', code: '01', label: 'Fundamentos de electricidad y medición', summary: 'Rutas paso a paso desde tensión, corriente y Ohm hasta propagación y uso seguro del multímetro.' },
  { id: 'enacom', code: '02', label: 'Radioaficionado · Programa ENACOM Novicio', summary: 'Temario oficial completo por bloques, simulacro de examen y versión imprimible.' },
  { id: 'hardware', code: '03', label: 'Equipos, cableado y práctica', summary: 'Guías prácticas de configuración de handies, tablas de instrumentos y cableado de placas HIOS.' },
  { id: 'reference', code: '04', label: 'Devlog y referencia rápida', summary: 'Artículos de ingeniería, glosario unificado, fuentes descargables y tablas de consulta diaria.' },
];

export const GUIDE_ENTRIES: readonly GuideEntry[] = [
  // 01 Fundamentals
  { id: 'guide-radio-course', category: 'fundamentals', href: '/radio', badge: 'NOVICIO', title: 'Guía de radioaficionado Novicio', summary: 'El temario en cuatro bloques con ejemplos resueltos, simuladores y las preguntas del examen con su respuesta.', keywords: 'curso electricidad radio tension corriente ohm ondas novicio examen' },
  { id: 'guide-multimeter', category: 'fundamentals', href: '/medicion/multimetro', badge: 'DMM', title: 'Medir con un multímetro', summary: 'Cómo conectar tensión en paralelo, corriente en serie y medir resistencia sin dañar el equipo.', keywords: 'multimetro medir tension corriente resistencia seguridad' },
  { id: 'guide-spectrum', category: 'fundamentals', href: '/espectro', badge: 'EM', title: 'Guía visual del espectro electromagnético', summary: 'De 1 Hz a rayos gamma: relaciones físicas fundamentales y laboratorios de ondas, óptica y radiación.', keywords: 'espectro electromagnetico ondas luz frecuencia fisica' },

  // 02 ENACOM Exam
  { id: 'guide-enacom-program', category: 'enacom', href: '/radio/programa', badge: 'LU', title: 'Programa ENACOM Novicio', summary: 'Las cuatro categorías en Argentina, estructura del temario oficial y cómo rendir la licencia.', keywords: 'enacom novicio licencia radioaficionado argentina programa' },
  { id: 'guide-enacom-a', category: 'enacom', href: '/radio/a-electricidad', badge: 'BLOQUE A', title: 'A · Electricidad, reactancia y RF', summary: 'Ohm, alterna, bobinas, capacitores, resonancia LC, filtros, semiconductores y PLL.', keywords: 'bloque a electricidad reactancia resonancia filtros enacom' },
  { id: 'guide-enacom-b', category: 'enacom', href: '/radio/b-modulacion-equipos', badge: 'BLOQUE B', title: 'B · Modulación, SDR y equipos', summary: 'CW, AM, FM, BLU, modos digitales, arquitectura del receptor/transmisor y mediciones.', keywords: 'bloque b modulacion sdr receptor transmisor enacom' },
  { id: 'guide-enacom-c', category: 'enacom', href: '/radio/c-antenas-propagacion', badge: 'BLOQUE C', title: 'C · Líneas, antenas y propagación', summary: 'Coaxil, ROE, baluns, dipolos, ionosfera HF, enlaces VHF/UHF, seguridad y EMC.', keywords: 'bloque c antenas roe propagacion coaxil enacom' },
  { id: 'guide-enacom-d', category: 'enacom', href: '/radio/d-reglamento', badge: 'BLOQUE D', title: 'D · Reglamentación y operación', summary: 'Organismos, señales distintivas, plan de bandas, código Q, alfabeto fonético y ética.', keywords: 'bloque d reglamento codigo q bandas licencia enacom' },
  { id: 'guide-enacom-exam', category: 'enacom', href: '/radio/practica', badge: 'SIMULACRO', title: 'Simulacro de examen y tarjetas', summary: 'Banco oficial de preguntas por bloque con corrección inmediata y fichas de repaso.', keywords: 'simulacro examen preguntas practica flashcards enacom' },
  { id: 'guide-enacom-print', category: 'enacom', href: '/radio/imprimir', badge: 'PRINT', title: 'Guía completa para imprimir', summary: 'Versión maquetada para papel o PDF de todo el temario de estudio.', keywords: 'imprimir pdf guia estudio papel radio' },

  // 03 Hardware & Field Guides
  { id: 'guide-baofeng', category: 'hardware', href: '/radio/tutoriales', badge: 'CHIRP', title: 'Baofeng UV-5R (RX-Only) y CHIRP', summary: 'Bloqueo de transmisión sin licencia, frecuencias de escucha, subtonos CTCSS/DCS y generador CSV.', keywords: 'baofeng uv5r chirp rx-only handy frecuencias subtonos' },
  { id: 'guide-instruments-table', category: 'hardware', href: '/medicion/instrumentos', badge: '4 INST', title: 'Qué mide cada instrumento', summary: 'Comparativa de multímetro, osciloscopio, medidor de ROE y NanoVNA con conexión segura.', keywords: 'instrumentos tabla comparativa conexion segura medicion' },
  { id: 'guide-pinouts', category: 'hardware', href: '/pinouts', badge: 'GPIO', title: 'Pinouts interactivos de módulos', summary: 'ESP32, DACs, pantallas, baterías, reguladores y conectores con búsqueda de pines.', keywords: 'pinouts esp32 gpio modulos breakouts hardware' },
  { id: 'guide-wiring-pad', category: 'hardware', href: '/pinouts/pad', badge: 'PAD', title: 'Guía de cableado · HIOS PAD', summary: 'Conexiones paso a paso de matriz, encoder, joystick y pantalla en ESP32-S3.', keywords: 'cableado wiring hios pad esp32' },
  { id: 'guide-wiring-btdac', category: 'hardware', href: '/pinouts/btdac', badge: 'BTDAC', title: 'Guía de cableado · BTDAC', summary: 'Conexión I2S del ESP32 al DAC PCM5102, alimentación 2S y LED de estado.', keywords: 'cableado wiring btdac pcm5102 i2s' },
  { id: 'guide-wiring-speaker', category: 'hardware', href: '/pinouts/speaker', badge: 'SPEAKER', title: 'Guía de cableado · WiFi Speaker', summary: 'Amplificación I2S, alimentación y arquitectura de audio para el parlante WiFi.', keywords: 'cableado wiring speaker parlante i2s' },

  // 04 Devlog & Reference
  { id: 'guide-blog', category: 'reference', href: '/blog', badge: 'DEVLOG', title: 'Devlog y notas de ingeniería', summary: 'Decisiones técnicas, pruebas de hardware, firmware y avances de los proyectos HIOS.', keywords: 'devlog blog articulos notas ingenieria' },
  { id: 'guide-bands', category: 'reference', href: '/radio/lecciones/bands', badge: 'BANDAS', title: 'Bandas de radioaficionado', summary: 'Eje de frecuencias común, tabla de bandas, antenas típicas y modos autorizados.', keywords: 'bandas frecuencias hf vhf uhf radioaficionado' },
  { id: 'guide-glossary', category: 'reference', href: '/radio/lecciones/glossary', badge: 'GLOSARIO', title: 'Glosario técnico de radio y electrónica', summary: 'Definiciones claras de siglas, magnitudes y conceptos clave de electricidad, RF y medición.', keywords: 'glosario diccionario terminos siglas radio electronica' },
  { id: 'guide-sources', category: 'reference', href: '/radio/lecciones/sources', badge: 'PDF', title: 'Fuentes oficiales y PDF de repaso', summary: 'Referencias bibliográficas, normativa ENACOM y guía descargable en PDF.', keywords: 'fuentes pdf bibliografia enacom descarga' },
  { id: 'guide-http', category: 'reference', href: '/workbench/http-status-codes', badge: 'HTTP', title: 'Códigos de estado HTTP', summary: 'Referencia buscable de respuestas 1xx–5xx para APIs y desarrollo web.', keywords: 'http codigos estado status api referencia' },
  { id: 'guide-ascii', category: 'reference', href: '/workbench/ascii-unicode', badge: 'UTF', title: 'Tabla ASCII y Unicode', summary: 'Consulta instantánea de caracteres, decimales, hex y puntos de código.', keywords: 'ascii unicode hex caracteres tabla referencia' },
];
