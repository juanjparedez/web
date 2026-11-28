'use client';

import { useTranslations } from 'next-intl';
import { MathLine } from '@/components/common/MathLine';
import { TeachLayers, type TeachLayersContent } from '@/components/learning/TeachLayers';
import { ConceptCircuit } from './ConceptCircuit';
import styles from './radioBasics.module.css';

export type ElectricalConcept = 'voltage' | 'current' | 'resistance' | 'power';

const CONCEPT_LAYERS: Record<ElectricalConcept, TeachLayersContent> = {
  voltage: {
    physics: {
      title: 'Diferencia de energía potencial por unidad de carga',
      body: 'La tensión entre dos puntos A y B no es un movimiento ni requiere que circule corriente: es el trabajo que realiza el campo eléctrico por cada coulomb de carga que se traslada de uno al otro (ΔV = W / q). Entre los bornes de una batería desconectada hay separación de cargas y existe un campo eléctrico medible aunque la corriente sea exactamente cero. Por eso una tensión siempre se mide entre dos puntos; hablar del «voltaje de un solo cable» solo tiene sentido cuando se sobreentiende una referencia (masa o tierra).',
    },
    engineering: {
      title: 'Valor pico, valor eficaz (RMS) y referencias de 50 Ω en RF',
      body: 'En corriente alterna senoidal v(t) = Vp·sen(ωt), el valor que produce la misma potencia térmica que una continua es el valor cuadrático medio V_RMS = Vp / √2. En una línea de 50 Ω, un handy de 5 W desarrolla 15,81 V eficaces (22,36 V de pico) en el conector de antena; en el extremo opuesto, una señal S9 en HF equivale a apenas 50 µV eficaces (−73 dBm). Un error habitual en el banco es dimensionar capacitores o aislación con el valor eficaz en vez del pico: la red de 220 V_RMS alcanza 311 V en cada cresta.',
      equation: 'ΔV = W / q [J/C = V]   |   V_RMS = Vp / √2   |   V_RMS(50 Ω) = √(P · 50 Ω)',
    },
    analogy: {
      title: 'Altura gravitatoria y diferencia de presión',
      items: [
        'Dos tanques de agua conectados por un caño con la llave cerrada: aunque no pase una sola gota, el desnivel entre sus superficies marca cuánta energía potencial está disponible en cuanto se abra el paso. Si ambos están a la misma altura (ΔV = 0), no hay circulación.',
        'En un edificio, la altura de un piso siempre se expresa respecto de la vereda (0 m); en un circuito, los voltios se miden respecto de la masa del chasis (GND).',
      ],
      limit: 'El agua responde solo a la gravedad y presiones mecánicas; en corriente alterna de alta frecuencia la tensión cambia de signo millones de veces por segundo y el campo eléctrico viaja por el espacio alrededor del conductor, no solo por dentro.',
    },
  },
  current: {
    physics: {
      title: 'Deriva lenta de electrones frente a propagación rápida del campo',
      body: 'La corriente eléctrica es la cantidad de carga neta que atraviesa una sección del conductor por segundo (i = dq/dt). En un cable de cobre ya hay electrones libres por todo el metal; al aplicar una tensión, esos electrones avanzan muy despacio —fracciones de milímetro por segundo—, pero el campo eléctrico que los empuja se propaga a lo largo del cable a una fracción grande de la velocidad de la luz (0,66 a 0,85·c según el aislante). Por eso una lámpara o una antena responden casi al instante al cerrar el circuito. En un capacitor o en el espacio libre no cruzan electrones, pero el campo eléctrico variable produce una corriente de desplazamiento (Id = ε·dΦE/dt) que genera campo magnético del mismo modo.',
    },
    engineering: {
      title: 'Caudal de carga, calibres, caídas de tensión y fusibles',
      body: 'La corriente fija el grosor del conductor y la capacidad de la fuente. Un transceptor móvil de 50 W en 13,8 V consume alrededor de 10 a 12 A al transmitir: sobre un cable fino con 0,15 Ω de resistencia total (ida y vuelta), se pierden 1,8 V en el camino y el equipo cae por debajo de 12 V, distorsionando la modulación o reiniciándose. Por la primera ley de Kirchhoff, toda la corriente que sale del positivo vuelve por el negativo; medir corriente siempre exige abrir el circuito y poner el amperímetro en serie.',
      equation: 'i(t) = dq / dt [C/s = A]   |   I = n · e · A · vd   |   Id = ε · (dΦE / dt)',
    },
    analogy: {
      title: 'Una manguera ya llena y una fila de vagones acoplados',
      items: [
        'Si una manguera de jardín ya está llena de agua y abrís la canilla, empieza a salir agua por la otra punta casi enseguida, aunque la gota nueva que entró recién tarde varios segundos en recorrer los veinte metros. El empuje (la onda de presión) viaja mucho más rápido que cada gota.',
        'En un tren detenido, cuando la locomotora empuja el primer vagón el golpe recorre la formación en instantes mientras cada vagón apenas se desplazó unos centímetros.',
      ],
      limit: 'En un cable real la energía no viaja «empujando bolas de billar» por dentro del cobre sino transportada por los campos eléctrico y magnético en el espacio que rodea a los conductores (vector de Poynting).',
    },
  },
  resistance: {
    physics: {
      title: 'Colisiones en la red cristalina y conversión en calor',
      body: 'Al ser acelerados por el campo eléctrico dentro de un metal, los electrones chocan continuamente con vibraciones térmicas (fonones) e impurezas de la red de átomos. En cada choque ceden energía cinética que se transforma de manera irreversible en calor (efecto Joule). En corriente continua esa oposición depende del material (ρ), el largo (L) y el área de la sección (A): R = ρ·L/A.',
    },
    engineering: {
      title: 'Efecto pelicular en RF y resistencia de radiación de una antena',
      body: 'Cuando la frecuencia sube a MHz, el campo magnético alterno dentro del propio alambre induce corrientes que expulsan la circulación hacia una capa superficial de espesor δ (skin depth). En cobre a 145 MHz, δ mide apenas 5,5 µm: el interior macizo del conductor casi no conduce y la resistencia efectiva en RF sube respecto de la medida con un multímetro en continua. En una antena, además de la resistencia óhmica que se pierde en calor, aparece la resistencia de radiación Rr (≈ 73 Ω en un dipolo de media onda en espacio libre), que representa la potencia entregada como onda electromagnética.',
      equation: 'R_DC = ρ · L / A [Ω]   |   δ = √(2ρ / (ω · μ))   |   η = Rr / (Rr + Rpérdidas)',
    },
    analogy: {
      title: 'Un pasillo angosto con gente y un freno mecánico',
      items: [
        'Cruzar un pasillo largo y estrecho lleno de personas obliga a frenar y desviarse todo el tiempo: cuanto más largo y angosto es el tramo, más cuesta avanzar y más calor se disipa.',
        'Una resistencia no «consume electrones» (entran los mismos que salen), igual que una pastilla de freno no destruye la rueda: convierte parte de la energía del movimiento en calor.',
      ],
      limit: 'En RF un componente puramente reactivo (bobina o capacitor ideal) limita la corriente alterna igual que una resistencia en ohmios, pero no disipa calor: almacena energía y la devuelve en el semiciclo siguiente.',
    },
  },
  power: {
    physics: {
      title: 'Ritmo al que se transfiere o convierte energía',
      body: 'La potencia no es energía acumulada sino la velocidad con la que esa energía cambia de forma cada segundo (1 W = 1 J/s). Un resistor de 10 W convierte diez joules por segundo en calor; una etapa de salida de RF de 10 W conectada a una antena bien adaptada entrega esos diez joules por segundo al campo electromagnético radiado.',
    },
    engineering: {
      title: 'Adaptación de impedancias, potencia reflejada y escala dBm',
      body: 'Un transmisor diseñado para 50 Ω transfiere su máxima potencia útil cuando la línea y la antena presentan 50 Ω resistivos (ROE 1:1). Si hay desadaptación, una fracción |Γ|² de la potencia rebota hacia el equipo y sobrecarga la etapa final. En comunicaciones se trabaja en decibeles respecto de 1 mW (dBm) porque las señales cubren más de quince órdenes de magnitud: sumar +3 dB duplica la potencia y sumar +10 dB la multiplica por diez.',
      equation: 'P = V · I = I²·R = V²/R   |   P[dBm] = 10 · log₁₀(P[mW])   |   P_neta = P_dir · (1 − |Γ|²)',
    },
    analogy: {
      title: 'Caudal × salto de altura y una linterna frente a un faro',
      items: [
        'Una turbina entrega la misma potencia con mucha agua cayendo desde poca altura (mucha corriente, poca tensión) que con un chorro fino cayendo desde muy alto (poca corriente, alta tensión). El producto V · I es lo que marca el trabajo por segundo.',
        'La escala en decibeles funciona como el oído humano: pasar de 5 W a 10 W (+3 dB) da exactamente el mismo salto relativo de señal que pasar de 50 W a 100 W.',
      ],
      limit: 'En corriente alterna con cargas reactivas, el producto V_RMS · I_RMS da potencia aparente (VA), no vatios reales: si tensión y corriente están desfasadas, parte de esa potencia solo va y viene sin hacer trabajo útil.',
    },
  },
};

export function ConceptLesson({ concept }: { concept: ElectricalConcept }) {
  const t = useTranslations('RadioBasics.concepts');
  return (
    <section data-concept={concept} aria-label={t(`${concept}.title`)}>
      <p className={styles.eyebrow}>{t(`${concept}.unit`)}</p>
      {concept === 'voltage' ? <p>{t('intro')}</p> : null}
      <p>{t(`${concept}.definition`)}</p>
      <MathLine className={styles.formula}>{t(`${concept}.formula`)}</MathLine>
      <ConceptCircuit />
      <p>{t(`${concept}.example`)}</p>
      <p className={styles.takeaway}>{t(`${concept}.caution`)}</p>
      <TeachLayers content={CONCEPT_LAYERS[concept]} testId={`dual-approach-${concept}`} />
    </section>
  );
}
