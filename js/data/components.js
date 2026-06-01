/** @typedef {'xray' | 'overlay' | 'camera'} VisualMode */

import { componentSlideImage } from './presentation.js';

/** @typedef {{
 *   id: number,
 *   num: string,
 *   label: string,
 *   title: string,
 *   description: string,
 *   tags: string[],
 *   position: string,
 *   normal: string,
 *   image?: string,
 *   visualMode?: VisualMode,
 *   overlaySrc?: string,
 *   overlayPosition?: string,
 *   overlayRotation?: string,
 *   overlayScale?: string | number,
 * }} Component */

/** Shared overlay for the V8 engine + transmission assembly */
const DRIVETRAIN_OVERLAY = {
  visualMode: "overlay",
  overlaySrc: "models/overlays/drivetrain.glb",
  overlayPosition: "0 0.25 0.50",
  overlayRotation: "0 0 -45",
  overlayScale: 1,
};

/** Hotspot on the engine block (front of the drivetrain assembly) */
const ENGINE_HOTSPOT = {
  position: "0 0.80 1.20",
  normal: "0 0 1",
};

/** Hotspot on the transmission tunnel (center of the drivetrain assembly) */
const DRIVETRAIN_HOTSPOT = {
  position: "0 0.45 0.05",
  normal: "0 1 0",
};

/** @type {Component[]} */
export const COMPONENTS = [
  {
    id: 1,
    num: "01",
    label: "Arneses Eléctricos",
    title: "Arneses de Cables Eléctricos",
    description:
      "Sistemas de cableado que conectan todos los componentes eléctricos y electrónicos del vehículo. Transportan señales y energía entre módulos de control, sensores y actuadores.",
    tags: ["Eléctrico", "Conectividad", "CAN Bus"],
    image: componentSlideImage("01"),
    position: "0 0.85 0.2",
    normal: "0 1 0",
    visualMode: "overlay",
    overlaySrc: "models/overlays/wiring-harness.glb",
    overlayPosition: "0 0.72 0.35",
    overlayRotation: "0 0 0",
    overlayScale: 1,
  },
  {
    id: 2,
    num: "02",
    label: "Componentes Electrónicos",
    title: "Componentes Electrónicos",
    description:
      "Diversas piezas electrónicas para el control y operación de los sistemas del automóvil: ECUs, sensores, módulos de airbag, unidades de control de carrocería y más.",
    tags: ["ECU", "Sensores", "Electrónica"],
    image: componentSlideImage("02"),
    position: "0 0.95 0.55",
    normal: "0 0 1",
  },
  {
    id: 3,
    num: "03",
    label: "Partes Plásticas",
    title: "Partes Plásticas",
    description:
      "Piezas de plástico para interior y exterior del vehículo. Incluyen tableros, paneles de puerta, parachoques, molduras decorativas y componentes de acabado.",
    tags: ["Interior", "Exterior", "Polímero"],
    image: componentSlideImage("03"),
    position: "-0.88 0.75 0.15",
    normal: "-1 0 0",
  },
  {
    id: 4,
    num: "04",
    label: "Suspensiones / Chasis",
    title: "Suspensiones y Partes de Chasis",
    description:
      "Componentes de suspensión y chasis que brindan seguridad y comodidad. Incluyen brazos de control, rótulas, amortiguadores, resortes y geometría de dirección.",
    tags: ["Chasis", "Seguridad", "Confort"],
    image: componentSlideImage("04"),
    position: "-0.88 0.35 1.75",
    normal: "-1 0 0",
  },
  {
    id: 5,
    num: "05",
    label: "Filtros",
    title: "Filtros",
    description:
      "Filtros de aire, aceite y combustible para el óptimo funcionamiento del motor. Retienen partículas contaminantes y prolongan la vida útil de los componentes mecánicos.",
    tags: ["Aire", "Aceite", "Combustible"],
    image: componentSlideImage("05"),
    position: "0 0.95 2.15",
    normal: "0 0 1",
    visualMode: "overlay",
    overlaySrc: "models/overlays/filters.glb",
    overlayPosition: "0 0.88 2.05",
    overlayRotation: "0 90 0",
    overlayScale: 1,
  },
  {
    id: 6,
    num: "06",
    label: "Motor",
    title: "Componentes de Motor",
    description:
      "Elementos que forman parte del motor y su sistema de funcionamiento: pistones, cigüeñal, árbol de levas, culata, carter, sistema de inyección y múltiples de escape.",
    tags: ["Motor", "Potencia", "Combustión"],
    image: componentSlideImage("06"),
    ...ENGINE_HOTSPOT,
    ...DRIVETRAIN_OVERLAY,
  },
  {
    id: 7,
    num: "07",
    label: "Asientos / Tapicería",
    title: "Asientos y Tapicería",
    description:
      "Elementos de confort y diseño interior: asientos, puertas, volantes, tableros y sus componentes. Fabricados con materiales de alta calidad para mayor durabilidad y ergonomía.",
    tags: ["Confort", "Diseño", "Ergonomía"],
    image: componentSlideImage("07"),
    position: "-0.38 0.62 -0.25",
    normal: "0 1 0",
  },
  {
    id: 8,
    num: "08",
    label: "Transmisión",
    title: "Componentes de Transmisión",
    description:
      "Partes esenciales para el sistema de transmisión del vehículo: cajas de velocidades, embragues, diferencial, semiejes y juntas homocinéticas que transfieren la potencia a las ruedas.",
    tags: ["Transmisión", "Tracción", "CVT / Manual"],
    image: componentSlideImage("08"),
    ...DRIVETRAIN_HOTSPOT,
    ...DRIVETRAIN_OVERLAY,
  },
  {
    id: 9,
    num: "09",
    label: "Frenos",
    title: "Sistemas de Frenos",
    description:
      "Fabricación de partes del sistema de frenado para mayor seguridad: discos, balatas, calibradores, bombas de freno, servo-freno y sistemas ABS/ESC de control electrónico.",
    tags: ["Seguridad", "ABS", "Hidráulico"],
    image: componentSlideImage("09"),
    position: "-0.88 0.38 1.85",
    normal: "-1 0 0",
  },
  {
    id: 10,
    num: "10",
    label: "Cables / Iluminación",
    title: "Cables, Iluminación y Electromecánica",
    description:
      "Cables de control, sistemas de iluminación (faros, calaveras) y componentes electromecánicos. Incluyen faros LED/xenón, luces diurnas y sistemas de control de carrocería.",
    tags: ["Iluminación", "LED", "Control"],
    image: componentSlideImage("10"),
    position: "0.55 0.58 2.35",
    normal: "0 0 1",
  },
  {
    id: 11,
    num: "11",
    label: "Metal Mecánica",
    title: "Metal Mecánica y Soldadura Robótica",
    description:
      "Componentes metálicos estampados, soldadura robótica, componentes terminados y ensambles electromecánicos para tableros. Precisión industrial con tolerancias de micrómetros.",
    tags: ["Estampado", "Robótica", "Soldadura"],
    image: componentSlideImage("11"),
    position: "0 1.38 0",
    normal: "0 1 0",
  },
  {
    id: 12,
    num: "12",
    label: "Módulos / Interruptores",
    title: "Módulos e Interruptores Mecánicos",
    description:
      "Switches para volantes, interruptores de control para ventanas, sensores y controles de calefacción. Interfaz táctil entre el conductor y los sistemas del vehículo.",
    tags: ["HMI", "Switches", "Control"],
    image: componentSlideImage("12"),
    position: "-0.85 0.82 0.45",
    normal: "-1 0 0",
  },
  {
    id: 13,
    num: "13",
    label: "Bolsas de Aire",
    title: "Bolsas de Aire de Seguridad",
    description:
      "Sistemas de airbag que protegen a los ocupantes en caso de impacto: airbag frontal, lateral, de rodilla y de cortina. Se despliegan en milisegundos ante una colisión.",
    tags: ["Seguridad Pasiva", "Airbag", "SRS"],
    image: componentSlideImage("13"),
    position: "0.32 0.82 0.55",
    normal: "0 0 1",
    visualMode: "overlay",
    overlaySrc: "models/overlays/airbag.glb",
    overlayPosition: "0.28 0.78 0.52",
    overlayRotation: "0 0 0",
    overlayScale: 1,
  },
  {
    id: 14,
    num: "14",
    label: "Mangueras Radiador",
    title: "Mangueras para el Radiador",
    description:
      "Mangueras de alta resistencia que brindan el sistema de enfriamiento del motor. Transportan refrigerante a altas temperaturas y presión entre el motor, radiador y calefactor.",
    tags: ["Enfriamiento", "Refrigerante", "EPDM"],
    image: componentSlideImage("14"),
    position: "0 0.88 2.05",
    normal: "0 0 1",
    visualMode: "overlay",
    overlaySrc: "models/overlays/radiator-hoses.glb",
    overlayPosition: "0 0.82 2.02",
    overlayRotation: "0 0 0",
    overlayScale: 1,
  },
  {
    id: 15,
    num: "15",
    label: "Cinturones",
    title: "Cinturones de Seguridad",
    description:
      "Sistemas de sujeción que brindan seguridad a los ocupantes del vehículo. Incluyen pretensores pirotécnicos, limitadores de carga y anclajes de alta resistencia homologados.",
    tags: ["Seguridad Pasiva", "Pretensor", "ECE R-16"],
    image: componentSlideImage("15"),
    position: "-0.52 0.92 0",
    normal: "-1 0 0",
  },
  {
    id: 16,
    num: "16",
    label: "Tableros",
    title: "Tableros (Dashboards)",
    description:
      "Tableros e instrumentos que muestran la información esencial del vehículo: velocímetro, tacómetro, nivel de combustible, temperatura y sistemas de advertencia avanzada.",
    tags: ["Instrumentación", "Digital", "HUD"],
    image: componentSlideImage("16"),
    position: "0 0.98 0.62",
    normal: "0 0 1",
  },
  {
    id: 17,
    num: "17",
    label: "Estéreos",
    title: "Radios (Estéreos)",
    description:
      "Sistemas de audio y entretenimiento para una mejor experiencia de manejo. Unidades head-unit con conectividad Bluetooth, Apple CarPlay, Android Auto y amplificadores de potencia.",
    tags: ["Infotainment", "Bluetooth", "CarPlay"],
    image: componentSlideImage("17"),
    position: "0 0.86 0.48",
    normal: "0 0 1",
  },
  {
    id: 18,
    num: "18",
    label: "Volantes",
    title: "Volantes",
    description:
      "Volantes diseñados para el control, confort y seguridad al conducir. Incorporan controles de audio, llamadas, asistencia al conductor y airbag central integrado.",
    tags: ["Dirección", "Ergonomía", "Controles"],
    position: "0.35 0.8 0.58",
    normal: "0 0 1",
  },
];

export const VIEW_ANGLES = [0, 90, 180, 270];

export const MODEL_SRC = "models/volvo_s90.glb";
