import { UvLevel } from '../models/uv-level';

export interface UvRecommendation {
  readonly title: string;
  readonly message: string;
}

const RECOMMENDATIONS: Readonly<Record<UvLevel, readonly UvRecommendation[]>> = {
  [UvLevel.Low]: [
    {
      title: 'Mantén una protección básica',
      message: 'La radiación ambiental es baja; conserva medidas básicas de protección.',
    },
    {
      title: 'Disfruta el exterior con cuidado',
      message: 'El nivel es bajo, pero el protector y la ropa ligera siguen siendo buenos aliados.',
    },
    {
      title: 'Continúa con tus hábitos de protección',
      message: 'Mantén protegidos el rostro y las zonas de piel expuestas durante el día.',
    },
  ],
  [UvLevel.Moderate]: [
    {
      title: 'Busca sombra en exposiciones prolongadas',
      message: 'Usa protector solar y alterna la exposición con periodos en sombra.',
    },
    {
      title: 'Refuerza tu protección al salir',
      message: 'Protege rostro y piel expuesta si permanecerás al aire libre.',
    },
    {
      title: 'Cuida el tiempo bajo el sol',
      message: 'Evita exposiciones prolongadas y mantén tus medidas habituales de protección.',
    },
  ],
  [UvLevel.High]: [
    {
      title: 'Reduce la exposición directa',
      message: 'Prioriza sombra, ropa protectora y protector solar mientras el nivel permanezca alto.',
    },
    {
      title: 'Refuerza tu protección ahora',
      message: 'Evita permanecer mucho tiempo bajo el sol directo y protege las zonas expuestas.',
    },
    {
      title: 'Haz pausas frecuentes en la sombra',
      message: 'Combina protector solar, ropa protectora y periodos lejos de la radiación directa.',
    },
  ],
  [UvLevel.VeryHigh]: [
    {
      title: 'Evita permanecer bajo el sol directo',
      message: 'Busca sombra y refuerza la protección de rostro y piel expuesta.',
    },
    {
      title: 'Limita tu exposición al exterior',
      message: 'Usa ropa protectora, protector solar y permanece bajo sombra siempre que sea posible.',
    },
    {
      title: 'Toma medidas de protección adicionales',
      message: 'Reduce el tiempo al sol y reaplica protector a tu consideración.',
    },
  ],
  [UvLevel.Extreme]: [
    {
      title: 'Evita la exposición directa',
      message: 'Permanece bajo techo o en sombra y protege completamente la piel expuesta.',
    },
    {
      title: 'Reduce al mínimo el tiempo al sol',
      message: 'Usa ropa protectora y evita actividades prolongadas bajo radiación directa.',
    },
    {
      title: 'Prioriza espacios protegidos',
      message: 'Busca resguardo y refuerza todas tus medidas de protección solar.',
    },
  ],
};

export function recommendationFor(level: UvLevel, seed: number): UvRecommendation {
  const options = RECOMMENDATIONS[level];
  return options[Math.abs(Math.floor(seed)) % options.length];
}

export function levelFromUvIndex(uvIndex: number): UvLevel {
  if (uvIndex < 3) return UvLevel.Low;
  if (uvIndex < 6) return UvLevel.Moderate;
  if (uvIndex < 8) return UvLevel.High;
  if (uvIndex < 11) return UvLevel.VeryHigh;
  return UvLevel.Extreme;
}

export function notificationFor(uvIndex: number, level: UvLevel): UvRecommendation {
  const value = uvIndex.toFixed(1);
  const messages: Readonly<Record<UvLevel, UvRecommendation>> = {
    [UvLevel.Low]: {
      title: `Índice UV bajo: ${value}`,
      message: 'Mantén tus hábitos habituales de protección mientras estés al aire libre.',
    },
    [UvLevel.Moderate]: {
      title: `Índice UV moderado: ${value}`,
      message: 'Usa protector solar y busca sombra si permanecerás fuera por un tiempo prolongado.',
    },
    [UvLevel.High]: {
      title: `Índice UV alto: ${value}`,
      message: 'Reduce la exposición directa, busca sombra y protege la piel expuesta.',
    },
    [UvLevel.VeryHigh]: {
      title: `¡Ten cuidado! Índice UV muy alto: ${value}`,
      message: 'Busca sombra, usa ropa protectora y refuerza el uso de protector solar.',
    },
    [UvLevel.Extreme]: {
      title: `Índice UV extremo: ${value}`,
      message: 'Evita la exposición directa y permanece en un espacio protegido siempre que sea posible.',
    },
  };
  return messages[level];
}
