export type BladeCount = 2 | 3 | 4 | 5 | 6;

export type BladeShape = 'classic' | 'modern' | 'rectangular' | 'leaf' | 'propeller' | 'paddle';

export type FanDirection = 'summer' | 'winter';

export type BodyFinish = 'brushed-steel' | 'warm-brass' | 'matte-white' | 'matte-black';

export type BodyStyle = 'classic' | 'modern' | 'vintage' | 'industrial';

export type LightShape = 'dome' | 'ring' | 'spotlight' | 'star' | 'none';

export type CameraPreset = 'room' | 'underneath' | 'closeup' | 'side';

export type DayMode = 'day' | 'night';

export type RoomPreset = 'bedroom' | 'empty' | 'infinite' | 'veranda';

export interface FanConfig {
  power: boolean;
  speed: 1 | 2 | 3 | 4 | 5;
  direction: FanDirection;
  bladeCount: BladeCount;
  bladeShape: BladeShape;
  bladeColor: string; // hex or 'rainbow'
  bodyFinish: BodyFinish;
  bodyStyle: BodyStyle;
  showPullChains: boolean;
  showCenterLogo: boolean;
  downrodLength: number; // 0.18 to 1.15 meters
  lightOn: boolean;
  lightShape: LightShape;
  lightColor: string; // hex or 'rgb'
  lightBrightness: number; // 0.4 to 1.4
  dayMode: DayMode;
  roomPreset: RoomPreset;
  showWind: boolean;
  soundEnabled: boolean;
  cameraPreset: CameraPreset;
}

export const CEILING_Y = 3.2;

export const INITIAL_FAN_CONFIG: FanConfig = {
  power: true,
  speed: 2,
  direction: 'summer',
  bladeCount: 5,
  bladeShape: 'classic',
  bladeColor: '#c4834e',
  bodyFinish: 'warm-brass',
  bodyStyle: 'classic',
  showPullChains: true,
  showCenterLogo: false,
  downrodLength: 0.42,
  lightOn: true,
  lightShape: 'dome',
  lightColor: '#fff2cc',
  lightBrightness: 1.0,
  dayMode: 'day',
  roomPreset: 'bedroom',
  showWind: true,
  soundEnabled: true,
  cameraPreset: 'room',
};

export const BLADE_COLORS: { id: string; color: string; label: string }[] = [
  { id: 'oak', color: '#c4834e', label: 'Rovere' },
  { id: 'walnut', color: '#563623', label: 'Noce' },
  { id: 'white', color: '#f4f2ec', label: 'Bianco' },
  { id: 'charcoal', color: '#2b303a', label: 'Antracite' },
  { id: 'sky', color: '#45a3e5', label: 'Azzurro' },
  { id: 'sun', color: '#f6c33b', label: 'Giallo' },
  { id: 'mint', color: '#4dc493', label: 'Menta' },
  { id: 'coral', color: '#f06460', label: 'Corallo' },
  { id: 'lavender', color: '#9f7aea', label: 'Lavanda' },
  { id: 'rainbow', color: 'rainbow', label: 'Arcobaleno' },
];

export const RAINBOW_BLADE_PALETTE = [
  '#f06460',
  '#f6a63b',
  '#f6d83b',
  '#4dc493',
  '#45a3e5',
  '#9f7aea',
];

export const LIGHT_COLORS: { id: string; color: string; label: string }[] = [
  { id: 'warm', color: '#fff2cc', label: 'Calda' },
  { id: 'cool', color: '#e6f3ff', label: 'Fredda' },
  { id: 'red', color: '#ff5e62', label: 'Rosso' },
  { id: 'orange', color: '#ff9f43', label: 'Arancione' },
  { id: 'yellow', color: '#ffd43b', label: 'Giallo' },
  { id: 'green', color: '#51cf66', label: 'Verde' },
  { id: 'cyan', color: '#22d3ee', label: 'Ciano' },
  { id: 'blue', color: '#4dabf7', label: 'Blu' },
  { id: 'purple', color: '#b197fc', label: 'Viola' },
  { id: 'pink', color: '#f783ac', label: 'Rosa' },
  { id: 'rgb', color: 'rgb', label: 'Arcobaleno' },
];

export const BODY_FINISHES: {
  id: BodyFinish;
  color: string;
  metalness: number;
  roughness: number;
  swatch: string;
  label: string;
}[] = [
  {
    id: 'warm-brass',
    color: '#d4a65a',
    metalness: 0.78,
    roughness: 0.28,
    swatch: 'linear-gradient(135deg, #f3d289, #b88332)',
    label: 'Ottone',
  },
  {
    id: 'brushed-steel',
    color: '#c8cfd8',
    metalness: 0.82,
    roughness: 0.26,
    swatch: 'linear-gradient(135deg, #eef2f7, #8b95a5)',
    label: 'Acciaio',
  },
  {
    id: 'matte-white',
    color: '#f2f0eb',
    metalness: 0.08,
    roughness: 0.55,
    swatch: 'linear-gradient(135deg, #ffffff, #d9d6ce)',
    label: 'Bianco',
  },
  {
    id: 'matte-black',
    color: '#252932',
    metalness: 0.22,
    roughness: 0.45,
    swatch: 'linear-gradient(135deg, #434a58, #171a20)',
    label: 'Nero',
  },
];

// Target angular speed in radians per second for speeds 1..5
export const SPEED_RAD_PER_SEC: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 2.2,
  2: 4.8,
  3: 8.5,
  4: 13.5,
  5: 21.0,
};
