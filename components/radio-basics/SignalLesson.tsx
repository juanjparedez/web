'use client';

import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { MathLine } from '@/components/common/MathLine';
import { TeachLayers, type TeachLayersContent } from '@/components/learning/TeachLayers';
import { MorseBranches } from './MorseBranches';
import styles from './radioBasics.module.css';

type Topic = 'waves' | 'propagation' | 'morse';

function SignalFigure({ topic, caption }: { topic: Topic; caption: string }) {
  return (
    <figure className={styles.graph}>
      <div className={styles.graphPlot}>
        <svg viewBox="0 0 300 100" role="img" aria-label={caption}>
          {topic === 'waves' && <>
            <path className={styles.axis} d="M10 50H290" />
            <path className={styles.lineOne} fill="none" d="M10 50q30 -65 60 0t60 0t60 0t60 0" />
            <path className={styles.axis} d="M40 62v12m0 -6h120m0 -6v12" />
            <text x="100" y="90" textAnchor="middle">λ</text>
          </>}
          {topic === 'propagation' && <>
            <path className={styles.axis} fill="none" d="M5 90Q150 60 295 90" />
            <path className={styles.lineOne} fill="none" d="M30 84V45m0 0h240m0 0V84" />
            <text x="30" y="37" textAnchor="middle">TX</text>
            <text x="270" y="37" textAnchor="middle">RX</text>
          </>}
          {topic === 'morse' && <>
            <path className={styles.axis} d="M20 62H280" />
            <path className={styles.lineOne} fill="none" d="M25 62V28h40v34h40V28h120v34" />
            <text x="45" y="86" textAnchor="middle">1</text>
            <text x="85" y="86" textAnchor="middle">1</text>
            <text x="165" y="86" textAnchor="middle">3</text>
          </>}
        </svg>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

const SIGNAL_LAYERS: Record<Topic, TeachLayersContent> = {
  waves: {
    physics: {
      title: 'Cargas aceleradas y autosostenimiento de los campos E y B',
      body: 'Una carga quieta produce solo campo eléctrico estático y una corriente continua constante produce solo campo magnético estático; ninguno se despega del conductor. Para que una onda se desprenda y viaje por el vacío, las cargas de la antena deben acelerarse de un lado a otro (corriente alterna de RF). Entonces un campo eléctrico variable en el tiempo genera un campo magnético rotacional, y ese campo magnético variable regenera al eléctrico, avanzando juntos a la velocidad de la luz c.',
    },
    engineering: {
      title: 'Zona lejana, impedancia del vacío (377 Ω) y tamaño físico de antenas',
      body: 'Lejos de la antena (r ≫ λ/2π), los campos E y B oscilan en fase, perpendiculares entre sí y a la dirección de propagación k. El cociente E/H fija la impedancia intrínseca del espacio libre Z₀ ≈ 377 Ω, mientras que el flujo de potencia por metro cuadrado lo da el vector de Poynting S = (E × B)/μ₀. Como una antena resonante guarda relación directa con λ = c/f, a 7 MHz (λ ≈ 40 m) un dipolo de media onda mide ~20 m, mientras que a 145 MHz (λ ≈ 2 m) cabe en un metro.',
      equation: 'λ = c / f   |   Z₀ = √(μ₀ / ε₀) ≈ 376,73 Ω   |   S = (1 / μ₀) · (E × B)',
    },
    analogy: {
      title: 'Una cuerda sacudida desde un extremo y la luz visible',
      items: [
        'Si movés la mano rápido de arriba abajo sosteniendo una cuerda tensa, salen ondas cortas; si la movés despacio, salen ondas largas. La velocidad de avance la fija el medio, así que subir la frecuencia siempre acorta la longitud de onda.',
        'La radio, el Wi-Fi, el infrarrojo y la luz del sol son exactamente el mismo fenómeno físico; solo cambia cuántas veces por segundo oscila el campo.',
      ],
      limit: 'La cuerda necesita materia para propagarse y el agua necesita moléculas; una onda electromagnética no necesita aire ni ningún medio material, por eso viaja sin problema desde el Sol o las sondas espaciales.',
    },
  },
  propagation: {
    physics: {
      title: 'Refracción gradual en el plasma ionosférico y atenuación geométrica',
      body: 'Las ondas de HF no rebotan contra un techo sólido en el cielo. Al entrar en las capas ionizadas D, E, F1 y F2 —donde la radiación ultravioleta solar libera electrones—, el campo eléctrico de la onda hace oscilar esos electrones y reduce el índice de refracción efectivo por debajo de 1. Ese gradiente curva progresivamente la trayectoria hasta devolver la señal hacia la superficie terrestre. Cuando la frecuencia supera la Frecuencia Máxima Utilizable (MUF), los electrones no alcanzan a responder lo bastante rápido y la onda escapa al espacio.',
    },
    engineering: {
      title: 'Frecuencia crítica, ley de la secante (MUF) y pérdida en espacio libre',
      body: 'Con densidad electrónica Ne (e⁻/m³), la frecuencia crítica vertical es fc ≈ 9·√Ne, y para un ángulo de incidencia oblicuo θi la MUF crece como fc / cos(θi). En VHF/UHF (145 y 435 MHz) la onda atraviesa la ionosfera y el enlace depende de la línea de vista, la altura de las antenas y la pérdida geométrica 1/r² (FSPL): duplicar la distancia agrega exactamente +6 dB de pérdida.',
      equation: 'fc ≈ 9 · √Ne [Hz]   |   MUF = fc / cos(θi)   |   FSPL [dB] = 32,44 + 20·log₁₀(f_MHz) + 20·log₁₀(d_km)',
    },
    analogy: {
      title: 'Un espejismo en la ruta y el haz de una linterna',
      items: [
        'En un día caluroso, el aire pegado al asfalto tiene distinto índice de refracción y curva la luz del cielo hacia arriba haciendo parecer que hay agua: la ionosfera hace lo mismo, pero al revés, doblando las ondas de HF hacia abajo.',
        'La pérdida en espacio libre funciona como una linterna que se aleja: la misma luz se reparte sobre un círculo cada vez más grande, por lo que llega menos energía a cada centímetro cuadrado.',
      ],
      limit: 'El espejismo depende de temperatura del aire neutro, mientras que la ionosfera es un plasma conductor fuertemente alterado por la actividad solar, la hora del día y el campo magnético terrestre.',
    },
  },
  morse: {
    physics: {
      title: 'Concentrar toda la energía en un canal ultrangosto',
      body: 'En telegrafía CW el transmisor emite una portadora limpia únicamente mientras el manipulador está cerrado (modulación todo o nada). Como no necesita transportar los armónicos de la voz humana, toda la potencia se concentra en una franja espectral de apenas 150 a 250 Hz, frente a los ~2400 Hz de voz en SSB o ~12 kHz de FM angosta.',
    },
    engineering: {
      title: 'Ruido térmico kTB, ganancia de +12 dB y conformación de envolvente',
      body: 'El piso de ruido térmico que entra al receptor es proporcional al ancho de banda (Pn = kB·T·B). Cerrar el filtro de 2400 Hz (SSB) a 150 Hz (CW) reduce el ruido en 10·log₁₀(2400/150) ≈ +12 dB, equivalente a multiplicar por dieciséis la potencia del transmisor. Para no generar «clics» espurios a los costados, la envolvente se suaviza con rampas de subida y bajada de 4 a 5 ms.',
      equation: 'T_dit [ms] = 1200 / WPM   |   B_CW ≈ 4 / T_dit   |   ΔSNR = 10·log₁₀(B_SSB / B_CW) ≈ +12 dB',
    },
    analogy: {
      title: 'Un silbato en un estadio lleno y un haz de luz concentrado',
      items: [
        'En una tribuna ruidosa cuesta entender una frase hablada a cincuenta metros, pero un silbato limpio se distingue al instante: toda su energía cae en una sola frecuencia fácil de separar del murmullo general.',
        'Si dos personas tienen la misma linterna y una concentra el haz en un punto chico, ilumina mucho más lejos que la que abre el cono a todo el patio.',
      ],
      limit: 'Un canal tan angosto transmite mucha menos información por segundo que la voz o los modos digitales de banda ancha: el límite de Shannon siempre intercambia velocidad por resistencia al ruido.',
    },
  },
};

export function SignalLesson({ topic }: { topic: Topic }) {
  const t = useTranslations(`RadioCourse.pages.${topic}`);
  const locale = useLocale();
  return (
    <section>
      {topic === 'morse' ? (
        <div className={styles.worked} data-testid="morse-console-callout" style={{ marginBottom: 24, borderColor: 'var(--accent-2-text)' }}>
          <h2>Practicá con los entrenadores Morse</h2>
          <p>
            Esta página explica el tiempo de punto y el ancho de banda en CW. Para practicar con sonido real, elegí un
            entrenador: cada uno trabaja una habilidad.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
            <Link href={`/${locale}/radio/morse`} style={{ fontWeight: 700, color: 'var(--accent-2-text)' }}>
              {t('link')} →
            </Link>
            <Link href={`/${locale}/radio/morse/arbol`}>Árbol de letras →</Link>
            <Link href={`/${locale}/radio/morse/reconocer`}>Reconocer de oído →</Link>
            <Link href={`/${locale}/radio/morse/transmitir`}>Transmitir con llave →</Link>
            <Link href={`/${locale}/radio/morse/koch`}>Recepción Koch →</Link>
          </div>
        </div>
      ) : null}
      <p>{t('definition')}</p>
      <SignalFigure topic={topic} caption={t('caption')} />
      <div className={styles.worked}>
        <h2>{t('question')}</h2>
        <p>{t('example')}</p>
        <MathLine className={styles.formula}>{t('calculation')}</MathLine>
        <p>{t('answer')}</p>
      </div>
      <TeachLayers content={SIGNAL_LAYERS[topic]} testId={`dual-approach-${topic}`} />
      {topic === 'morse' && <MorseBranches />}
      {topic === 'waves' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          <Link href={`/${locale}/espectro/onda`}>Ver esta onda en 3D (Laboratorio) →</Link>
          <Link href={`/${locale}/radio/a-electricidad#alterna`}>{t('link')} →</Link>
        </div>
      )}
      {topic === 'propagation' && <Link href={`/${locale}/radio/lecciones/bands`}>{t('link')} →</Link>}
    </section>
  );
}
