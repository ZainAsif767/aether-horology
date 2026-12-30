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
  { id: 'architecture', label: 'Movement' },
  { id: 'simulator', label: 'Moonphase' },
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
  cta: 'Explore the movement',
  inspect: 'Inspect watch',
  scroll: 'Scroll to discover',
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
  intro: 'Select any of the five layers to see how it works.',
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
    description: 'A clear disc of sapphire protects the dial. Its polished edge catches the light as the case tilts.',
  },
  {
    name: 'Skeletonized dial',
    title: 'Orbital moonphase',
    description: 'Open bridges reveal the wheels below. A satellite marks the lunar phase, circling the moon once every 29.53 days.',
  },
  {
    name: 'Tourbillon bridge',
    title: 'Silicon hairspring',
    description: 'A silicon hairspring sets the 4 Hz rhythm. On a titanium bridge, the cage turns once a minute to average out timing errors caused by gravity.',
  },
  {
    name: 'Mainplate gear train',
    title: 'From hours to seconds',
    description: 'Each hour, the center wheel turns once, the third wheel eight times in reverse and the seconds wheel 60 times. Jeweled pivots reduce friction.',
  },
  {
    name: 'Carbon-titanium caseback',
    title: 'Ceramic ball bearings',
    description: 'A carbon shell saves weight. Inside the titanium housing, the winding rotor spins on ceramic bearings as your wrist moves.',
  },
];

export const simulator = {
  kicker: nav[2].label,
  title: 'One lunar cycle',
  intro: 'Drag the crown to follow the moon over 29.53 days. The orange arc shows the remaining power reserve.',
  watchLabel: 'Orbital moonphase and gear train with an orange arc showing the power reserve',
  crown: 'Crown offset in minutes',
  instructions: 'Use the arrow keys to move by an hour, or Page Up and Page Down to move by a day.',
  now: 'Now',
  end: '+29.53 days',
  phase: 'Orbital moonphase',
  reserve: 'Power reserve',
  turns: 'Wheel turns',
  wheels: ['Center', 'Third', 'Seconds'],
  escapement: 'Escapement',
  rate: '28,800 VPH',
  beat: 'The balance makes four full swings per second at 4 Hz. Each half-swing releases one tick.',
  note: 'The simulation follows an average lunar cycle. The spring starts fully wound and rewinds every 72 hours.',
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
  title: 'Case and crystal',
  intro: 'Compare titanium, forged carbon and sapphire.',
  compare: 'Change property',
  next: 'Next',
  note: 'Values are estimates for this concept watch.',
} as const;

export const metrics = [
  {
    name: 'Density',
    unit: 'g/cm³',
    max: 5,
    note: 'For equal volumes, a lower density means less weight.',
  },
  {
    name: 'Hardness',
    unit: 'HV',
    max: 2100,
    note: 'Vickers hardness measures resistance to indentation. For carbon, the result depends on the resin and fiber placement.',
  },
  {
    name: 'Thermal resistance',
    unit: 'K/W',
    max: 18,
    note: 'Higher resistance slows heat flow. The model assumes samples 1 mm thick with a surface area of 1 cm².',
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
  intro: 'Choose a case finish and strap.',
  watchLabel: `Configured Caliber X-01. ${tilt}`,
  finish: 'Case finish',
  strap: 'Strap material',
  reserve: 'Save configuration',
  note: 'Save your choices in this browser and download a digital certificate. No order or payment is made.',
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
  description: 'Explore the tourbillon and orbital moonphase of the Aether X-01 concept watch. See the movement in five layers and choose your own case finish and strap.',
  social: {
    src: '/aether-x01.jpg',
    alt: 'Aether Caliber X-01 suspended above a lunar landscape',
    width: 1200,
    height: 630,
  } satisfies Media,
} as const;
