import type { CurrencyCode, Locale, ServiceCategoryId } from '../types/domain';

export interface DefaultCatalogSeed {
  category: ServiceCategoryId;
  names: Record<Locale, string>;
  /** Reference price in USD, scaled per workshop currency on initial seed */
  usdRef: number;
}

export const SERVICE_CATEGORY_ORDER: ServiceCategoryId[] = [
  'combo',
  'headset',
  'brakes',
  'fork',
  'maintenance',
  'ebike_motor',
  'specific_points',
  'wheels',
  'shock',
  'dropper_post',
  'drivetrain',
];

const CURRENCY_SCALE: Record<CurrencyCode, number> = {
  COP: 4000,
  CLP: 950,
  MXN: 18,
  ARS: 1100,
  PEN: 3.7,
  BRL: 5.5,
  UYU: 42,
  USD: 1,
  EUR: 0.92,
};

export function scalePriceForCurrency(usdRef: number, currency: CurrencyCode): number {
  const raw = usdRef * (CURRENCY_SCALE[currency] || 1);
  if (currency === 'COP' || currency === 'CLP' || currency === 'ARS') {
    return Math.round(raw / 1000) * 1000;
  }
  if (currency === 'UYU' || currency === 'MXN') {
    return Math.round(raw / 10) * 10;
  }
  return Math.round(raw);
}

export const DEFAULT_CHECKLIST_TEMPLATES: Record<Locale, string[]> = {
  es: [
    'Inspección visual de cuadro y fisuras',
    'Estado de frenos y pastillas',
    'Desgaste de cadena y transmisión',
    'Presión de neumáticos y sellante tubeless',
    'Juego en dirección, eje de pedalier y ruedas',
    'Verificación de pares de apriete (llave dinamométrica)',
    'Accesorios recibidos (luces, ciclocomputador, pedales, bolsa)',
  ],
  pt: [
    'Inspeção visual do quadro e trincas',
    'Estado dos freios e pastilhas',
    'Desgaste da corrente e transmissão',
    'Pressão dos pneus e selante tubeless',
    'Folga na caixa de direção, movimento central e cubos',
    'Verificação de torque dos parafusos (torquímetro)',
    'Acessórios recebidos (luzes, ciclocomputador, pedais, bolsa)',
  ],
  en: [
    'Visual frame inspection for cracks or damage',
    'Brake pad wear and braking response',
    'Chain wear and drivetrain alignment',
    'Tire pressure and tubeless sealant check',
    'Headset, bottom bracket, and hub play check',
    'Bolt torque verification with torque wrench',
    'Accessories received (lights, computer, pedals, saddle bag)',
  ],
};

export const DEFAULT_SERVICE_CATALOG: DefaultCatalogSeed[] = [
  // COMBO
  {
    category: 'combo',
    usdRef: 55,
    names: {
      es: 'Combo Mantenimiento General + Sangrado Frenos',
      pt: 'Combo Revisão Geral + Sangria de Freios',
      en: 'Full Tune-Up + Hydraulic Brake Bleed Combo',
    },
  },
  // DIRECCIÓN / HEADSET
  {
    category: 'headset',
    usdRef: 5,
    names: {
      es: 'Instalación araña de dirección',
      pt: 'Instalação de aranha de direção',
      en: 'Star nut installation',
    },
  },
  {
    category: 'headset',
    usdRef: 12,
    names: {
      es: 'Mantenimiento juego de dirección',
      pt: 'Manutenção caixa de direção',
      en: 'Headset service & regrease',
    },
  },
  {
    category: 'headset',
    usdRef: 15,
    names: {
      es: 'Reemplazo juego de dirección',
      pt: 'Troca da caixa de direção',
      en: 'Headset replacement',
    },
  },
  // FRENOS / BRAKES
  {
    category: 'brakes',
    usdRef: 22,
    names: {
      es: 'Cableado interno + sangrado',
      pt: 'Cabeamento interno + sangria',
      en: 'Internal brake routing + bleed',
    },
  },
  {
    category: 'brakes',
    usdRef: 20,
    names: {
      es: 'Cambio de bomba / maneta de freno',
      pt: 'Troca de manete de freio hidráulico',
      en: 'Brake lever / master cylinder replacement',
    },
  },
  {
    category: 'brakes',
    usdRef: 35,
    names: {
      es: 'Cambio de frenos (par)',
      pt: 'Instalação de par de freios',
      en: 'Brake set installation (pair)',
    },
  },
  {
    category: 'brakes',
    usdRef: 42,
    names: {
      es: 'Cambio de frenos (par) cableado interno trasero',
      pt: 'Instalação de par de freios com cabeamento interno traseiro',
      en: 'Brake set installation with internal rear routing',
    },
  },
  {
    category: 'brakes',
    usdRef: 10,
    names: {
      es: 'Cambio de pastillas de freno',
      pt: 'Troca de pastilhas de freio',
      en: 'Brake pads replacement',
    },
  },
  {
    category: 'brakes',
    usdRef: 10,
    names: {
      es: 'Descontaminación y limpieza de discos/pastillas',
      pt: 'Descontaminação e limpeza de discos/pastilhas',
      en: 'Rotor & brake decontamination',
    },
  },
  {
    category: 'brakes',
    usdRef: 22,
    names: {
      es: 'Mantenimiento cálipers de freno hidráulico',
      pt: 'Revisão de pinça de freio hidráulico',
      en: 'Hydraulic brake caliper service',
    },
  },
  {
    category: 'brakes',
    usdRef: 8,
    names: {
      es: 'Regulación y centrado de frenos',
      pt: 'Regulagem e alinhamento de freios',
      en: 'Brake adjustment & rotor truing',
    },
  },
  {
    category: 'brakes',
    usdRef: 20,
    names: {
      es: 'Sangrado de freno DOT 4 / 5.1',
      pt: 'Sangria de freio fluido DOT 4 / 5.1',
      en: 'DOT 4 / 5.1 brake bleed',
    },
  },
  {
    category: 'brakes',
    usdRef: 20,
    names: {
      es: 'Sangrado de freno aceite mineral',
      pt: 'Sangria de freio óleo mineral',
      en: 'Mineral oil brake bleed',
    },
  },
  // HORQUILLA / FORK
  {
    category: 'fork',
    usdRef: 18,
    names: {
      es: 'Diagnóstico de horquilla',
      pt: 'Diagnóstico de suspensão dianteira',
      en: 'Fork inspection & diagnostics',
    },
  },
  {
    category: 'fork',
    usdRef: 12,
    names: {
      es: 'Instalación de tokens (espaciadores de volumen)',
      pt: 'Instalação de tokens (espaçadores de volume)',
      en: 'Volume spacer (tokens) installation',
    },
  },
  {
    category: 'fork',
    usdRef: 35,
    names: {
      es: 'Mantenimiento básico horquilla (50 hrs)',
      pt: 'Revisão básica suspensão dianteira (50h)',
      en: 'Fork lower-leg service (50 hrs)',
    },
  },
  {
    category: 'fork',
    usdRef: 65,
    names: {
      es: 'Mantenimiento full horquilla (100 hrs)',
      pt: 'Revisão completa suspensão dianteira (100h)',
      en: 'Fork full service (100 hrs)',
    },
  },
  {
    category: 'fork',
    usdRef: 85,
    names: {
      es: 'Mantenimiento full horquilla (200 hrs)',
      pt: 'Revisão completa suspensão dianteira (200h)',
      en: 'Fork full damper & air spring overhaul (200 hrs)',
    },
  },
  {
    category: 'fork',
    usdRef: 50,
    names: {
      es: 'Reemplazo de retenes de horquilla',
      pt: 'Troca de retentores da suspensão',
      en: 'Fork dust wiper seals replacement',
    },
  },
  {
    category: 'fork',
    usdRef: 70,
    names: {
      es: 'Reemplazo de sellos hidráulicos',
      pt: 'Troca de retentores e vedações hidráulicas',
      en: 'Damper hydraulic seals replacement',
    },
  },
  {
    category: 'fork',
    usdRef: 40,
    names: {
      es: 'Sangrado sistema bloqueo al manillar',
      pt: 'Sangria de trava hidráulica no guidão',
      en: 'Remote lockout hydraulic bleed',
    },
  },
  {
    category: 'fork',
    usdRef: 30,
    names: {
      es: 'Modificación de recorrido de horquilla',
      pt: 'Alteração de curso da suspensão',
      en: 'Fork travel change',
    },
  },
  // MANTENCIONES / GENERAL MAINTENANCE
  {
    category: 'maintenance',
    usdRef: 25,
    names: {
      es: 'Chequeo completo de bicicleta',
      pt: 'Check-up completo da bicicleta',
      en: 'Complete safety & performance check',
    },
  },
  {
    category: 'maintenance',
    usdRef: 70,
    names: {
      es: 'Mantenimiento completo E-Bike',
      pt: 'Revisão completa E-Bike',
      en: 'Full E-Bike overhaul',
    },
  },
  {
    category: 'maintenance',
    usdRef: 55,
    names: {
      es: 'Mantenimiento general competitivo',
      pt: 'Revisão geral competitiva',
      en: 'Race / performance full overhaul',
    },
  },
  {
    category: 'maintenance',
    usdRef: 45,
    names: {
      es: 'Mantenimiento pivotes y link de suspensión',
      pt: 'Revisão de pivôs e link da suspensão',
      en: 'Full-suspension frame linkage & pivot service',
    },
  },
  {
    category: 'maintenance',
    usdRef: 35,
    names: {
      es: 'Mantenimiento bicicleta Single Speed / Urbana',
      pt: 'Revisão bicicleta Single Speed / Urbana',
      en: 'Single Speed / Commuter overhaul',
    },
  },
  // MOTOR ELÉCTRICO / E-BIKE MOTOR
  {
    category: 'ebike_motor',
    usdRef: 45,
    names: {
      es: 'Actualización de software / firmware motor',
      pt: 'Atualização de software / firmware do motor',
      en: 'E-Bike motor firmware update',
    },
  },
  {
    category: 'ebike_motor',
    usdRef: 30,
    names: {
      es: 'Instalación y configuración comando/sensor/display',
      pt: 'Instalação e configuração de comando/sensor/display',
      en: 'Display, remote & speed sensor setup',
    },
  },
  {
    category: 'ebike_motor',
    usdRef: 80,
    names: {
      es: 'Mantenimiento preventivo motor eléctrico',
      pt: 'Manutenção preventiva do motor elétrico',
      en: 'Preventive e-bike motor service',
    },
  },
  {
    category: 'ebike_motor',
    usdRef: 25,
    names: {
      es: 'Escáner y diagnóstico electrónico E-Bike',
      pt: 'Scanner e diagnóstico eletrônico E-Bike',
      en: 'E-Bike electronic diagnostics & scan',
    },
  },
  // PUNTOS ESPECÍFICOS / SPECIFIC POINTS
  {
    category: 'specific_points',
    usdRef: 35,
    names: {
      es: 'Armado de bicicleta desde caja',
      pt: 'Montagem de bicicleta na caixa',
      en: 'Out-of-box bike assembly',
    },
  },
  {
    category: 'specific_points',
    usdRef: 28,
    names: {
      es: 'Cambio de rodamientos de cuadro',
      pt: 'Troca de rolamentos do quadro',
      en: 'Frame pivot bearings replacement',
    },
  },
  {
    category: 'specific_points',
    usdRef: 15,
    names: {
      es: 'Cambio de rodamientos de buje / maza',
      pt: 'Troca de rolamentos de cubo',
      en: 'Hub bearings replacement',
    },
  },
  {
    category: 'specific_points',
    usdRef: 10,
    names: {
      es: 'Cambio funda y cable de cambio',
      pt: 'Troca de conduíte e cabo de câmbio',
      en: 'Shift cable & housing replacement',
    },
  },
  {
    category: 'specific_points',
    usdRef: 10,
    names: {
      es: 'Cambio funda y cable de freno',
      pt: 'Troca de conduíte e cabo de freio',
      en: 'Brake cable & housing replacement',
    },
  },
  {
    category: 'specific_points',
    usdRef: 12,
    names: {
      es: 'Corte de manillar / tubo de sillín (aluminio o carbono)',
      pt: 'Corte de guidão / canote (alumínio ou carbono)',
      en: 'Handlebar / steerer / seatpost cutting',
    },
  },
  {
    category: 'specific_points',
    usdRef: 15,
    names: {
      es: 'Instalación de protección de cuadro (vinilo)',
      pt: 'Instalação de película protetora no quadro',
      en: 'Frame protection kit installation',
    },
  },
  {
    category: 'specific_points',
    usdRef: 15,
    names: {
      es: 'Revisión pernería completa con llave dinamométrica',
      pt: 'Aperto geral de parafusos com torquímetro',
      en: 'Full bike bolt torque check',
    },
  },
  // RUEDAS / WHEELS
  {
    category: 'wheels',
    usdRef: 10,
    names: {
      es: 'Cambio de radio / rayo de rueda',
      pt: 'Troca de raio de roda',
      en: 'Spoke replacement',
    },
  },
  {
    category: 'wheels',
    usdRef: 15,
    names: {
      es: 'Centrado básico de rueda',
      pt: 'Alinhamento básico de roda',
      en: 'Basic wheel truing',
    },
  },
  {
    category: 'wheels',
    usdRef: 22,
    names: {
      es: 'Centrado pro / rueda de carbono con tensiómetro',
      pt: 'Alinhamento pro / roda de carbono com tensiômetro',
      en: 'Pro / carbon wheel truing with tensiometer',
    },
  },
  {
    category: 'wheels',
    usdRef: 30,
    names: {
      es: 'Enrayado / armado completo de rueda',
      pt: 'Enraiação / montagem completa de roda',
      en: 'Custom wheel lacing & build',
    },
  },
  {
    category: 'wheels',
    usdRef: 12,
    names: {
      es: 'Recarga de líquido sellante tubeless',
      pt: 'Recarga de selante tubeless',
      en: 'Tubeless sealant refresh',
    },
  },
  {
    category: 'wheels',
    usdRef: 22,
    names: {
      es: 'Conversión Tubeless (cinta + válvula + líquido)',
      pt: 'Conversão Tubeless (fita + válvula + selante)',
      en: 'Full tubeless setup (tape + valve + sealant)',
    },
  },
  // SHOCK / REAR SHOCK
  {
    category: 'shock',
    usdRef: 25,
    names: {
      es: 'Cambio de bujes de shock',
      pt: 'Troca de buchas do shock traseiro',
      en: 'Rear shock DU bushing replacement',
    },
  },
  {
    category: 'shock',
    usdRef: 15,
    names: {
      es: 'Instalación de tokens en shock',
      pt: 'Instalação de tokens no shock traseiro',
      en: 'Rear shock volume spacer installation',
    },
  },
  {
    category: 'shock',
    usdRef: 45,
    names: {
      es: 'Mantenimiento básico de shock (50 hrs / cámara de aire)',
      pt: 'Revisão básica de shock (50h / câmara de ar)',
      en: 'Rear shock air-can service (50 hrs)',
    },
  },
  {
    category: 'shock',
    usdRef: 80,
    names: {
      es: 'Mantenimiento full de shock (100 hrs)',
      pt: 'Revisão completa de shock (100h)',
      en: 'Rear shock full damper overhaul (100 hrs)',
    },
  },
  {
    category: 'shock',
    usdRef: 35,
    names: {
      es: 'Reemplazo de sellos de aire del shock',
      pt: 'Troca de vedações de ar do shock',
      en: 'Rear shock air seal kit replacement',
    },
  },
  // TIJA TELESCÓPICA / DROPPER POST
  {
    category: 'dropper_post',
    usdRef: 30,
    names: {
      es: 'Mantenimiento tija telescópica cartucho sellado',
      pt: 'Revisão canote retrátil cartucho selado',
      en: 'Sealed-cartridge dropper post service',
    },
  },
  {
    category: 'dropper_post',
    usdRef: 55,
    names: {
      es: 'Mantenimiento tija telescópica hidráulica',
      pt: 'Revisão canote retrátil hidráulico',
      en: 'Hydraulic dropper post service',
    },
  },
  {
    category: 'dropper_post',
    usdRef: 18,
    names: {
      es: 'Reemplazo de cable/funda de tija y regulación',
      pt: 'Troca de cabo/conduíte do canote retrátil e ajuste',
      en: 'Dropper cable replacement & adjustment',
    },
  },
  // TRANSMISIÓN / DRIVETRAIN
  {
    category: 'drivetrain',
    usdRef: 10,
    names: {
      es: 'Instalación de cadena',
      pt: 'Instalação de corrente',
      en: 'Chain installation',
    },
  },
  {
    category: 'drivetrain',
    usdRef: 12,
    names: {
      es: 'Instalación cambio trasero / alineación puntera',
      pt: 'Instalação câmbio traseiro / alinhamento gancheira',
      en: 'Rear derailleur install & hanger alignment',
    },
  },
  {
    category: 'drivetrain',
    usdRef: 15,
    names: {
      es: 'Instalación de cassette / piñón',
      pt: 'Instalação de cassete',
      en: 'Cassette installation',
    },
  },
  {
    category: 'drivetrain',
    usdRef: 15,
    names: {
      es: 'Mantenimiento mando de cambio (shifter)',
      pt: 'Revisão de trocador (shifter)',
      en: 'Shifter service',
    },
  },
  {
    category: 'drivetrain',
    usdRef: 18,
    names: {
      es: 'Regulación de transmisión mecánica',
      pt: 'Regulagem de transmissão mecânica',
      en: 'Mechanical drivetrain tune',
    },
  },
  {
    category: 'drivetrain',
    usdRef: 25,
    names: {
      es: 'Regulación y diagnóstico transmisión electrónica (Di2 / AXS)',
      pt: 'Regulagem e diagnóstico transmissão eletrônica (Di2 / AXS)',
      en: 'Electronic drivetrain setup & diagnostics (Di2 / AXS)',
    },
  },
];
