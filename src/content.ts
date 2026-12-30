export type Media = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const brand = {
  name: 'AETHER',
  fullName: 'Aether Horology',
  model: 'Caliber X-01',
  logo: 'M0 34 19 1h7L7 34Zm13 0L27 10l14 24h-8L27 23l-6 11Z',
  home: 'Aether Horology home',
  skip: 'Skip to timepiece',
  back: 'Back to top',
  concept: 'Concept watch',
} as const;

export const nav = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'materials', label: 'Materials' },
  { id: 'configure', label: 'Configure' },
] as const;

export type SectionId = (typeof nav)[number]['id'];

export const controls = {
  navigation: 'Main navigation',
  menu: 'Navigation menu',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  sound: 'Escapement sound',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  soundError: 'Audio is unavailable in this browser.',
} as const;

const tilt = 'Drag or use the arrow keys to tilt. Double-click or press Home to reset.';

export const hero = {
  kicker: 'Caliber',
  title: 'X-01',
  subtitle: 'Tourbillon & Orbital Moonphase',
  cta: 'Explore movement',
  watchLabel: `Caliber X-01. ${tilt}`,
  watchAlt: 'Caliber X-01 with a skeleton dial, orange seconds hand and black rubber strap',
  drag: 'Drag to rotate',
  night: 'Night mode',
  day: 'Day mode',
  lume: 'Super-LumiNova night mode',
  explode: 'Exploded view',
  assemble: 'Assemble watch',
  expand: 'Expand watch',
  close: 'Close expanded view',
  separation: 'Exploded view separation',
  localTime: 'Local time',
  tools: 'Watch controls',
} as const;

export const specs = [
  { label: 'Frequency', value: '4.0', unit: 'Hz' },
  { label: 'Power reserve', value: '72', unit: 'HRS' },
  { label: 'Water resistance', value: '30', unit: 'ATM' },
] as const;

export const architecture = {
  kicker: nav[1].label,
  title: 'Inside the X-01',
  intro: 'Separate the five layers and select a part to see how it works.',
  watchLabel: 'Five layers of the X-01, from the sapphire bezel to the caseback',
  components: 'Movement layers',
  separation: 'Layer separation',
  assembled: 'Assembled',
  exploded: 'Exploded',
  note: 'The cutaway and gear teeth are schematic.',
} as const;

export type Layer = {
  name: string;
  title: string;
  description: string;
  media?: Media;
};

export const layers: readonly Layer[] = [
  {
    name: 'Sapphire bezel',
    title: 'Sapphire crystal',
    description: 'A clear sapphire disc protects the dial. Tilt the case to catch the light along its polished edge.',
  },
  {
    name: 'Skeletonized dial',
    title: 'Orbital moonphase',
    description: 'Open bridges reveal the wheels below. A small satellite circles the moon every 29.53 days to mark its phase.',
  },
  {
    name: 'Tourbillon bridge',
    title: 'Silicon hairspring',
    description: 'A silicon hairspring sets the 4 Hz rhythm. The cage turns once a minute on a titanium bridge to average out timing errors caused by gravity.',
  },
  {
    name: 'Mainplate gear train',
    title: 'From hours to seconds',
    description: 'The center wheel turns once an hour. In that time the third wheel turns eight times in reverse and the seconds wheel turns 60 times. Jeweled pivots reduce friction.',
  },
  {
    name: 'Carbon-titanium caseback',
    title: 'Ceramic ball bearings',
    description: 'A carbon shell saves weight. Inside the titanium housing, ceramic bearings let the winding rotor spin as your wrist moves.',
  },
];

export const simulator = {
  kicker: nav[2].label,
  title: 'Time in motion',
  intro: 'Drag the crown through one lunar cycle. The orange arc shows the power left in the spring, which rewinds every 72 hours.',
  watchLabel: 'Orbital moonphase and gear train with an orange arc showing the power reserve',
  crown: 'Crown offset in minutes',
  instructions: 'Use the arrow keys to move one hour or Page Up and Page Down to move one day.',
  now: 'Now',
  end: '+29.53 days',
  phase: 'Orbital moonphase',
  reserve: 'Power reserve',
  turns: 'Wheel turns',
  wheels: ['Center', 'Third', 'Seconds'],
  escapement: 'Escapement',
  rate: '28,800 VPH',
  beat: 'At 4 Hz, the balance swings back and forth four times a second. Each half-swing releases one tick.',
  note: 'The moon follows an average lunar cycle. The simulation starts with a fully wound spring.',
  phases: [
    'New moon',
    'Waxing crescent',
    'First quarter',
    'Waxing gibbous',
    'Full moon',
    'Waning gibbous',
    'Last quarter',
    'Waning crescent',
  ],
} as const;

export const materials = {
  kicker: nav[3].label,
  title: 'Material lab',
  intro: 'Compare the case, caseback and crystal.',
  compare: 'Compare materials by',
  note: 'Values are estimates for this concept watch.',
} as const;

export const metrics = [
  {
    name: 'Density',
    unit: 'g/cm³',
    max: 5,
    note: 'At the same volume, the less dense material weighs less.',
  },
  {
    name: 'Hardness',
    unit: 'HV',
    max: 2100,
    note: 'Vickers hardness measures resistance to indentation. The carbon reading varies with the resin and fiber placement.',
  },
  {
    name: 'Thermal resistance',
    unit: 'K/W',
    max: 18,
    note: 'Higher resistance slows heat flow. The model compares heat flow through samples 1 mm thick with a surface area of 1 cm².',
  },
] as const;

export type Sample = {
  name: string;
  role: string;
  description: string;
  values: readonly [density: number, hardness: number, thermalResistance: number];
  media?: Media;
};

export const samples: readonly Sample[] = [
  {
    name: 'Grade 5 Titanium',
    role: 'Case & bridge',
    description: 'The rigid frame keeps the wheel pivots aligned under load.',
    values: [4.43, 349, 1.49],
  },
  {
    name: 'Forged Carbon',
    role: 'Caseback',
    description: 'Short carbon fibers set in resin reduce weight at the wrist.',
    values: [1.52, 45, 16.67],
  },
  {
    name: 'Sapphire Crystal',
    role: 'Dial window',
    description: 'The hard, clear surface resists everyday scratches.',
    values: [3.98, 2000, 0.25],
  },
];

export const finishes = ['Raw Titanium', 'DLC Stealth Black', 'Brushed Rose-Gold Alloy'] as const;
export const straps = ['Black Rubber', 'Midnight Textile', 'Chestnut Leather'] as const;

export const configure = {
  kicker: 'Bespoke edition',
  title: 'Your X-01',
  intro: 'Choose a case finish and strap for your X-01.',
  watchLabel: `Configured Caliber X-01. ${tilt}`,
  finish: 'Case finish',
  strap: 'Strap material',
  reserve: 'Reserve configuration',
  note: 'Save your latest design in this browser and get a digital certificate. No order or payment takes place.',
} as const;

export const certificate = {
  title: 'Digital Certificate of Configuration',
  close: 'Close certificate',
  model: 'Model',
  finish: configure.finish,
  strap: 'Strap',
  issued: 'Issued',
  serial: 'Serial number',
  saved: 'Saved in this browser. Download the certificate to keep a separate copy.',
  unavailable: 'Local storage is unavailable. Download your certificate to keep this configuration.',
  download: 'Download certificate',
  error: 'The certificate could not be downloaded. Please try again.',
} as const;

export const notFound = {
  code: '404',
  title: 'Page not found',
  back: 'Back to the X-01',
} as const;

export const seo = {
  title: 'AETHER Horology — Caliber X-01',
  description: 'Explore the X-01 concept watch. Separate its five layers, follow the tourbillon and orbital moonphase, then choose a case finish and strap.',
  social: {
    src: '/aether-x01.jpg',
    alt: hero.watchAlt,
    width: 1200,
    height: 630,
  } satisfies Media,
} as const;
