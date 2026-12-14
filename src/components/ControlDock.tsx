import {
  ArrowUpDown,
  BedDouble,
  Box,
  Circle,
  CircleOff,
  Compass,
  DoorOpen,
  Eye,
  Fan,
  Gauge,
  Infinity as InfinityIcon,
  Lightbulb,
  Moon,
  Power,
  RotateCcw,
  RotateCw,
  SlidersVertical,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Trees,
  Volume2,
  VolumeX,
  Wind,
  ZoomIn,
} from 'lucide-react';
import {
  BLADE_COLORS,
  BODY_FINISHES,
  LIGHT_COLORS,
  type BladeCount,
  type BladeShape,
  type BodyStyle,
  type CameraPreset,
  type FanConfig,
  type LightShape,
  type RoomPreset,
} from '../types/fan';

export type DockTab = 'speed' | 'light' | 'blades' | 'height' | 'room' | null;

interface ControlDockProps {
  config: FanConfig;
  activeTab: DockTab;
  wallPanelOpen: boolean;
  onSelectTab: (tab: DockTab) => void;
  onToggleWallPanel: () => void;
  onUpdate: <K extends keyof FanConfig>(key: K, value: FanConfig[K]) => void;
  onTogglePower: () => void;
  onToggleLight: () => void;
  onSelectCamera: (preset: CameraPreset) => void;
}

function BladeShapeIcon({ shape }: { shape: BladeShape }) {
  switch (shape) {
    case 'classic':
      return (
        <svg viewBox="0 0 64 28" className="shape-svg" aria-hidden="true">
          <path d="M6 10 L46 6 Q58 6 58 14 Q58 22 46 22 L6 18 Z" fill="currentColor" />
        </svg>
      );
    case 'modern':
      return (
        <svg viewBox="0 0 64 28" className="shape-svg" aria-hidden="true">
          <path
            d="M6 9 C22 5 44 8 58 12 Q61 14 58 16 C44 20 22 23 6 19 Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'rectangular':
      return (
        <svg viewBox="0 0 64 28" className="shape-svg" aria-hidden="true">
          <rect x="6" y="7" width="52" height="14" rx="2.5" fill="currentColor" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 64 28" className="shape-svg" aria-hidden="true">
          <path
            d="M6 12 C18 2 44 1 58 13 Q60 14 58 15 C44 27 18 26 6 16 Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'propeller':
      return (
        <svg viewBox="0 0 64 28" className="shape-svg" aria-hidden="true">
          <path
            d="M6 11 C20 4 44 4 58 11 Q61 15 55 19 C40 23 18 19 6 17 Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'paddle':
      return (
        <svg viewBox="0 0 64 28" className="shape-svg" aria-hidden="true">
          <path
            d="M6 11 L24 11 C32 10 37 4 47 4 A10 10 0 0 1 47 24 C37 24 32 18 24 17 L6 17 Z"
            fill="currentColor"
          />
        </svg>
      );
  }
}

const BLADE_COUNTS: BladeCount[] = [2, 3, 4, 5, 6];
const BLADE_SHAPES: { id: BladeShape; label: string }[] = [
  { id: 'classic', label: 'Classica' },
  { id: 'modern', label: 'Moderna' },
  { id: 'rectangular', label: 'Rettangolare' },
  { id: 'leaf', label: 'Foglia' },
  { id: 'propeller', label: 'Elica' },
  { id: 'paddle', label: 'Paletta' },
];

const SPEED_LEVELS: (1 | 2 | 3 | 4 | 5)[] = [1, 2, 3, 4, 5];

const ROOM_PRESETS: { id: RoomPreset; label: string }[] = [
  { id: 'bedroom', label: 'Cameretta' },
  { id: 'empty', label: 'Vuota' },
  { id: 'infinite', label: 'Infinita' },
  { id: 'veranda', label: 'Veranda' },
];

const BODY_STYLES: { id: BodyStyle; label: string }[] = [
  { id: 'classic', label: 'Classico' },
  { id: 'modern', label: 'Moderno' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'industrial', label: 'Industriale' },
];

const LIGHT_SHAPES: { id: LightShape; label: string }[] = [
  { id: 'dome', label: 'Cupola' },
  { id: 'ring', label: 'Anello' },
  { id: 'spotlight', label: 'Faretti' },
  { id: 'star', label: 'Stella' },
  { id: 'none', label: 'Nessuna' },
];

function BodyStyleIcon({ style }: { style: BodyStyle }) {
  switch (style) {
    case 'classic':
      return (
        <svg viewBox="0 0 48 32" className="body-svg" aria-hidden="true">
          <rect x="21" y="2" width="6" height="6" rx="1" fill="currentColor" />
          <rect x="8" y="8" width="32" height="15" rx="4" fill="currentColor" />
          <rect x="14" y="23" width="20" height="6" rx="3" fill="currentColor" opacity="0.7" />
        </svg>
      );
    case 'modern':
      return (
        <svg viewBox="0 0 48 32" className="body-svg" aria-hidden="true">
          <rect x="21" y="3" width="6" height="7" rx="1" fill="currentColor" />
          <ellipse cx="24" cy="17" rx="20" ry="7.5" fill="currentColor" />
          <rect x="16" y="24" width="16" height="4" rx="2" fill="currentColor" opacity="0.7" />
        </svg>
      );
    case 'vintage':
      return (
        <svg viewBox="0 0 48 32" className="body-svg" aria-hidden="true">
          <path d="M21 2 H27 L29 8 H19 Z" fill="currentColor" />
          <path d="M10 14 C10 8 38 8 38 14 C38 22 33 24 31 27 H17 C15 24 10 22 10 14 Z" fill="currentColor" />
          <rect x="9" y="13" width="30" height="3" rx="1.5" fill="currentColor" opacity="0.55" />
        </svg>
      );
    case 'industrial':
      return (
        <svg viewBox="0 0 48 32" className="body-svg" aria-hidden="true">
          <rect x="20" y="2" width="8" height="5" fill="currentColor" />
          <rect x="8" y="7" width="32" height="3" rx="1" fill="currentColor" />
          <rect x="11" y="10" width="26" height="14" fill="currentColor" opacity="0.85" />
          <path d="M15 11 V23 M20 11 V23 M28 11 V23 M33 11 V23" stroke="var(--surface-strong)" strokeWidth="2" />
          <rect x="10" y="24" width="28" height="4" rx="1" fill="currentColor" />
        </svg>
      );
  }
}

function LightShapeIcon({ shape }: { shape: LightShape }) {
  switch (shape) {
    case 'dome':
      return (
        <svg viewBox="0 0 36 28" className="light-svg" aria-hidden="true">
          <rect x="6" y="7" width="24" height="3.5" rx="1.5" fill="currentColor" />
          <path d="M8 10.5 A10 10 0 0 0 28 10.5 Z" fill="currentColor" />
        </svg>
      );
    case 'ring':
      return <Circle size={22} strokeWidth={3} />;
    case 'spotlight':
      return (
        <svg viewBox="0 0 36 28" className="light-svg" aria-hidden="true">
          <circle cx="9" cy="18" r="4.5" fill="currentColor" />
          <circle cx="18" cy="10" r="4.5" fill="currentColor" />
          <circle cx="27" cy="18" r="4.5" fill="currentColor" />
        </svg>
      );
    case 'star':
      return <Star size={22} strokeWidth={2.4} fill="currentColor" />;
    case 'none':
      return <CircleOff size={21} strokeWidth={2.4} />;
  }
}

function RoomPresetIcon({ preset }: { preset: RoomPreset }) {
  switch (preset) {
    case 'bedroom':
      return <BedDouble size={26} strokeWidth={2.2} />;
    case 'empty':
      return <Box size={26} strokeWidth={2.2} />;
    case 'infinite':
      return <InfinityIcon size={26} strokeWidth={2.4} />;
    case 'veranda':
      return <Trees size={26} strokeWidth={2.2} />;
  }
}

export function ControlDock({
  config,
  activeTab,
  wallPanelOpen,
  onSelectTab,
  onToggleWallPanel,
  onUpdate,
  onTogglePower,
  onToggleLight,
  onSelectCamera,
}: ControlDockProps) {
  const isNight = config.dayMode === 'night';

  const toggleTab = (tab: Exclude<DockTab, null>) => {
    onSelectTab(activeTab === tab ? null : tab);
  };

  const lightAccent =
    !config.lightOn
      ? undefined
      : config.lightColor === 'rgb'
      ? 'conic-gradient(from 0deg, #ff5e62, #ffd43b, #51cf66, #4dabf7, #b197fc, #ff5e62)'
      : config.lightColor;

  return (
    <div className={`hud-root ${isNight ? 'hud-night' : 'hud-day'}`}>
      {/* Top Minimal Floating Bar */}
      <header className="top-bar">
        <div className="camera-pills" role="group" aria-label="Inquadratura">
          <button
            type="button"
            className={`icon-pill ${config.cameraPreset === 'room' ? 'is-active' : ''}`}
            onClick={() => onSelectCamera('room')}
            aria-label="Vista stanza"
            title="Stanza"
          >
            <Compass size={22} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            className={`icon-pill ${config.cameraPreset === 'underneath' ? 'is-active' : ''}`}
            onClick={() => onSelectCamera('underneath')}
            aria-label="Guarda da sotto"
            title="Da sotto"
          >
            <Eye size={22} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            className={`icon-pill ${config.cameraPreset === 'closeup' ? 'is-active' : ''}`}
            onClick={() => onSelectCamera('closeup')}
            aria-label="Vista da vicino"
            title="Vicino"
          >
            <ZoomIn size={22} strokeWidth={2.4} />
          </button>
        </div>

        <div className="quick-toggles">
          <button
            type="button"
            className={`circle-btn ${wallPanelOpen ? 'is-panel-open' : ''}`}
            onClick={onToggleWallPanel}
            aria-label={wallPanelOpen ? 'Chiudi pannello a muro' : 'Apri pannello a muro'}
            title="Pannello a muro"
          >
            <SlidersVertical size={22} strokeWidth={2.4} />
          </button>

          <button
            type="button"
            className={`circle-btn ${isNight ? 'btn-night-active' : 'btn-day-active'}`}
            onClick={() => onUpdate('dayMode', isNight ? 'day' : 'night')}
            aria-label={isNight ? 'Passa al giorno' : 'Passa alla notte'}
            title={isNight ? 'Giorno' : 'Notte'}
          >
            {isNight ? <Moon size={22} strokeWidth={2.4} /> : <Sun size={22} strokeWidth={2.4} />}
          </button>

          <button
            type="button"
            className={`circle-btn ${config.showWind ? 'is-on' : ''}`}
            onClick={() => onUpdate('showWind', !config.showWind)}
            aria-label="Mostra vento"
            title="Vento"
          >
            <Wind size={22} strokeWidth={2.4} />
          </button>

          <button
            type="button"
            className={`circle-btn ${config.soundEnabled ? 'is-on' : ''}`}
            onClick={() => onUpdate('soundEnabled', !config.soundEnabled)}
            aria-label={config.soundEnabled ? 'Disattiva audio' : 'Attiva audio'}
            title="Audio"
          >
            {config.soundEnabled ? (
              <Volume2 size={22} strokeWidth={2.4} />
            ) : (
              <VolumeX size={22} strokeWidth={2.4} />
            )}
          </button>
        </div>
      </header>

      {/* Bottom Floating Tray + Main Icon Dock */}
      <div className="bottom-stack">
        {activeTab && (
          <section className="control-tray" aria-label="Controlli ventilatore">
            {/* SPEED & DIRECTION TRAY */}
            {activeTab === 'speed' && (
              <div className="tray-body tray-speed">
                <div className="speed-bars" role="group" aria-label="Velocità">
                  {SPEED_LEVELS.map((lvl) => {
                    const active = config.power && config.speed >= lvl;
                    const exact = config.power && config.speed === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        className={`speed-btn ${active ? 'is-lit' : ''} ${exact ? 'is-current' : ''}`}
                        onClick={() => {
                          if (!config.power) onUpdate('power', true);
                          onUpdate('speed', lvl);
                        }}
                        aria-label={`Velocità ${lvl}`}
                      >
                        <span
                          className="speed-bar-visual"
                          style={{ height: `${14 + lvl * 6}px` }}
                        />
                        <span className="speed-num">{lvl}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="tray-divider" />

                <div className="direction-group" role="group" aria-label="Direzione rotazione">
                  <button
                    type="button"
                    className={`dir-btn ${config.direction === 'summer' ? 'is-selected-summer' : ''}`}
                    onClick={() => onUpdate('direction', 'summer')}
                    aria-label="Estate (aria verso il basso)"
                  >
                    <Sun size={22} strokeWidth={2.4} />
                    <RotateCcw size={18} strokeWidth={2.6} />
                  </button>
                  <button
                    type="button"
                    className={`dir-btn ${config.direction === 'winter' ? 'is-selected-winter' : ''}`}
                    onClick={() => onUpdate('direction', 'winter')}
                    aria-label="Inverno (aria verso l'alto)"
                  >
                    <Snowflake size={22} strokeWidth={2.4} />
                    <RotateCw size={18} strokeWidth={2.6} />
                  </button>
                </div>
              </div>
            )}

            {/* LED LIGHT TRAY */}
            {activeTab === 'light' && (
              <div className="tray-body tray-light">
                <div className="light-top-row">
                  <button
                    type="button"
                    className={`big-toggle-btn ${config.lightOn ? 'is-lit-warm' : ''}`}
                    onClick={onToggleLight}
                    aria-label={config.lightOn ? 'Spegni luce LED' : 'Accendi luce LED'}
                  >
                    <Lightbulb size={26} strokeWidth={2.4} />
                    <span>{config.lightOn ? 'ON' : 'OFF'}</span>
                  </button>

                  <div className="slider-wrap">
                    <Sun size={18} className="slider-icon-muted" />
                    <input
                      type="range"
                      min={0.35}
                      max={1.45}
                      step={0.05}
                      value={config.lightBrightness}
                      onChange={(e) => {
                        if (!config.lightOn) onUpdate('lightOn', true);
                        onUpdate('lightBrightness', parseFloat(e.target.value));
                      }}
                      className="kid-slider"
                      aria-label="Luminosità LED"
                    />
                    <Sun size={26} className="slider-icon-strong" />
                  </div>
                </div>

                <div className="light-shapes-row" role="group" aria-label="Forma luce LED">
                  {LIGHT_SHAPES.map((ls) => (
                    <button
                      key={ls.id}
                      type="button"
                      className={`style-pill ${config.lightShape === ls.id ? 'is-selected' : ''}`}
                      onClick={() => {
                        onUpdate('lightShape', ls.id);
                        if (ls.id !== 'none' && !config.lightOn) {
                          onUpdate('lightOn', true);
                        }
                      }}
                      aria-label={ls.label}
                      title={ls.label}
                    >
                      <LightShapeIcon shape={ls.id} />
                    </button>
                  ))}
                </div>

                <div className="swatch-row" role="group" aria-label="Colore LED">
                  {LIGHT_COLORS.map((c) => {
                    const selected = config.lightColor === c.color;
                    const isRgb = c.color === 'rgb';
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className={`color-swatch ${selected ? 'is-selected' : ''} ${
                          isRgb ? 'swatch-rainbow' : ''
                        }`}
                        style={!isRgb ? { backgroundColor: c.color } : undefined}
                        onClick={() => {
                          if (!config.lightOn) onUpdate('lightOn', true);
                          onUpdate('lightColor', c.color);
                        }}
                        aria-label={c.label}
                        title={c.label}
                      >
                        {isRgb && <Sparkles size={18} strokeWidth={2.6} color="#fff" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* BLADES TRAY (Count + Shape + Color) */}
            {activeTab === 'blades' && (
              <div className="tray-body tray-blades">
                <div className="blades-row">
                  <div className="count-pills" role="group" aria-label="Numero di pale">
                    {BLADE_COUNTS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        className={`count-btn ${config.bladeCount === count ? 'is-selected' : ''}`}
                        onClick={() => onUpdate('bladeCount', count)}
                        aria-label={`${count} pale`}
                      >
                        {count}
                      </button>
                    ))}
                  </div>

                  <div className="shape-pills" role="group" aria-label="Forma delle pale">
                    {BLADE_SHAPES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`shape-btn ${config.bladeShape === s.id ? 'is-selected' : ''}`}
                        onClick={() => onUpdate('bladeShape', s.id)}
                        aria-label={s.label}
                        title={s.label}
                      >
                        <BladeShapeIcon shape={s.id} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="swatch-row" role="group" aria-label="Colore delle pale">
                  {BLADE_COLORS.map((c) => {
                    const selected = config.bladeColor === c.color;
                    const isRainbow = c.color === 'rainbow';
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className={`color-swatch ${selected ? 'is-selected' : ''} ${
                          isRainbow ? 'swatch-rainbow' : ''
                        }`}
                        style={!isRainbow ? { backgroundColor: c.color } : undefined}
                        onClick={() => onUpdate('bladeColor', c.color)}
                        aria-label={c.label}
                        title={c.label}
                      >
                        {isRainbow && <Sparkles size={18} strokeWidth={2.6} color="#fff" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* HEIGHT & BODY FINISH TRAY */}
            {activeTab === 'height' && (
              <div className="tray-body tray-height">
                <div className="slider-wrap slider-height">
                  <div className="height-marker" aria-hidden="true">
                    <span className="hm-ceil" />
                    <span className="hm-rod hm-rod-short" />
                    <span className="hm-fan" />
                  </div>
                  <input
                    type="range"
                    min={0.18}
                    max={1.15}
                    step={0.02}
                    value={config.downrodLength}
                    onChange={(e) => onUpdate('downrodLength', parseFloat(e.target.value))}
                    className="kid-slider"
                    aria-label="Altezza ventilatore"
                  />
                  <div className="height-marker" aria-hidden="true">
                    <span className="hm-ceil" />
                    <span className="hm-rod hm-rod-long" />
                    <span className="hm-fan" />
                  </div>
                </div>

                <div className="body-styles-row" role="group" aria-label="Forma corpo motore">
                  {BODY_STYLES.map((bs) => (
                    <button
                      key={bs.id}
                      type="button"
                      className={`style-pill ${config.bodyStyle === bs.id ? 'is-selected' : ''}`}
                      onClick={() => onUpdate('bodyStyle', bs.id)}
                      aria-label={bs.label}
                      title={bs.label}
                    >
                      <BodyStyleIcon style={bs.id} />
                    </button>
                  ))}
                </div>

                <div className="finish-row" role="group" aria-label="Finitura motore e catenelle">
                  {BODY_FINISHES.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`finish-swatch ${config.bodyFinish === f.id ? 'is-selected' : ''}`}
                      style={{ background: f.swatch }}
                      onClick={() => onUpdate('bodyFinish', f.id)}
                      aria-label={f.label}
                      title={f.label}
                    />
                  ))}

                  <div className="finish-sep" aria-hidden="true" />

                  <button
                    type="button"
                    className={`chain-toggle-btn ${config.showPullChains ? 'is-active' : ''}`}
                    onClick={() => onUpdate('showPullChains', !config.showPullChains)}
                    aria-label={config.showPullChains ? 'Nascondi catenelle' : 'Mostra catenelle'}
                    title={config.showPullChains ? 'Catenelle ON' : 'Catenelle OFF'}
                  >
                    <svg viewBox="0 0 32 32" className="chain-svg" aria-hidden="true">
                      <circle cx="11" cy="6" r="2" fill="currentColor" />
                      <circle cx="11" cy="11" r="2" fill="currentColor" />
                      <circle cx="11" cy="16" r="2" fill="currentColor" />
                      <rect x="8.5" y="19" width="5" height="8" rx="2" fill="currentColor" />
                      <circle cx="21" cy="6" r="2" fill="currentColor" />
                      <circle cx="21" cy="11" r="2" fill="currentColor" />
                      <circle cx="21" cy="18" r="3.5" fill="currentColor" />
                      {!config.showPullChains && (
                        <line
                          x1="5"
                          y1="27"
                          x2="27"
                          y2="5"
                          stroke="currentColor"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                        />
                      )}
                    </svg>
                  </button>

                  <button
                    type="button"
                    className={`logo-toggle-btn ${config.showCenterLogo ? 'is-active' : ''}`}
                    onClick={() => {
                      const next = !config.showCenterLogo;
                      onUpdate('showCenterLogo', next);
                      if (next) {
                        onUpdate('lightOn', false);
                        onUpdate('lightShape', 'none');
                      }
                    }}
                    aria-label={config.showCenterLogo ? 'Rimuovi logo Vortice' : 'Metti logo Vortice'}
                    title={config.showCenterLogo ? 'Logo Vortice ON' : 'Logo Vortice OFF'}
                  >
                    <img src="/vortice-logo.png" alt="Vortice" className="logo-thumb" />
                  </button>
                </div>
              </div>
            )}
            {/* ROOM PRESET TRAY */}
            {activeTab === 'room' && (
              <div className="tray-body tray-rooms" role="group" aria-label="Scegli stanza">
                {ROOM_PRESETS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`room-btn ${config.roomPreset === r.id ? 'is-selected' : ''}`}
                    onClick={() => onUpdate('roomPreset', r.id)}
                    aria-label={r.label}
                  >
                    <RoomPresetIcon preset={r.id} />
                    <span className="room-label">{r.label}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* MAIN GIANT TOUCH DOCK */}
        <nav className="main-dock" aria-label="Menu principale">
          <button
            type="button"
            className={`dock-btn dock-power ${config.power ? 'power-on' : 'power-off'}`}
            onClick={onTogglePower}
            aria-label={config.power ? 'Spegni ventilatore' : 'Accendi ventilatore'}
          >
            <Power size={28} strokeWidth={2.8} />
          </button>

          <button
            type="button"
            className={`dock-btn ${activeTab === 'speed' ? 'is-open' : ''}`}
            onClick={() => toggleTab('speed')}
            aria-label="Velocità e direzione"
          >
            <Gauge size={26} strokeWidth={2.4} />
            <span className="dock-badge">{config.power ? config.speed : 0}</span>
          </button>

          <button
            type="button"
            className={`dock-btn ${activeTab === 'light' ? 'is-open' : ''}`}
            onClick={() => toggleTab('light')}
            aria-label="Luce LED"
          >
            <Lightbulb size={26} strokeWidth={2.4} />
            {config.lightOn && (
              <span
                className="dock-color-dot"
                style={{ background: lightAccent }}
              />
            )}
          </button>

          <button
            type="button"
            className={`dock-btn ${activeTab === 'blades' ? 'is-open' : ''}`}
            onClick={() => toggleTab('blades')}
            aria-label="Pale"
          >
            <Fan
              size={26}
              strokeWidth={2.4}
              className={config.power ? 'icon-spin-gentle' : ''}
            />
            <span className="dock-badge">{config.bladeCount}</span>
          </button>

          <button
            type="button"
            className={`dock-btn ${activeTab === 'height' ? 'is-open' : ''}`}
            onClick={() => toggleTab('height')}
            aria-label="Altezza e stile"
          >
            <ArrowUpDown size={26} strokeWidth={2.4} />
          </button>

          <button
            type="button"
            className={`dock-btn ${activeTab === 'room' ? 'is-open' : ''}`}
            onClick={() => toggleTab('room')}
            aria-label="Stanza"
          >
            <DoorOpen size={26} strokeWidth={2.4} />
          </button>
        </nav>
      </div>
    </div>
  );
}
