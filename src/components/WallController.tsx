import { useCallback, useRef } from 'react';
import { Fan, Lightbulb, Snowflake, Sun, X } from 'lucide-react';
import type { FanConfig } from '../types/fan';
import { fanAudio } from '../audio/fanAudio';

interface WallControllerProps {
  config: FanConfig;
  onUpdate: <K extends keyof FanConfig>(key: K, value: FanConfig[K]) => void;
  onTogglePower: () => void;
  onToggleLight: () => void;
  onClose: () => void;
}

// 6 rotary detents (0 = OFF, 1..5 = speeds) spanning -135° to +135°
const DETENTS = [0, 1, 2, 3, 4, 5] as const;
const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const STEP_ANGLE = (MAX_ANGLE - MIN_ANGLE) / 5; // 54° per detent

export function WallController({
  config,
  onUpdate,
  onTogglePower,
  onToggleLight,
  onClose,
}: WallControllerProps) {
  const dialRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastStepRef = useRef<number>(config.power ? config.speed : 0);

  const currentStep = config.power ? config.speed : 0;
  const knobAngle = MIN_ANGLE + currentStep * STEP_ANGLE;

  const applyStep = useCallback(
    (step: number) => {
      if (step === lastStepRef.current) return;
      lastStepRef.current = step;
      fanAudio.playChainClick();
      if (step === 0) {
        onUpdate('power', false);
      } else {
        if (!config.power) onUpdate('power', true);
        onUpdate('speed', step as 1 | 2 | 3 | 4 | 5);
      }
    },
    [config.power, onUpdate]
  );

  const stepFromPointer = useCallback((clientX: number, clientY: number) => {
    if (!dialRef.current) return null;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // Angle where 0° is straight up (12 o'clock), -135° bottom-left, +135° bottom-right
    const rad = Math.atan2(clientX - cx, -(clientY - cy));
    const deg = (rad * 180) / Math.PI;
    const clamped = Math.max(MIN_ANGLE, Math.min(MAX_ANGLE, deg));
    return Math.round((clamped - MIN_ANGLE) / STEP_ANGLE);
  }, []);

  const handleDialPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    fanAudio.unlock();
    draggingRef.current = true;
    lastStepRef.current = currentStep;
    e.currentTarget.setPointerCapture(e.pointerId);
    const step = stepFromPointer(e.clientX, e.clientY);
    if (step !== null) applyStep(step);
  };

  const handleDialPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    e.stopPropagation();
    const step = stepFromPointer(e.clientX, e.clientY);
    if (step !== null) applyStep(step);
  };

  const handleDialPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleCenterStep = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = (currentStep + 1) % 6;
    lastStepRef.current = currentStep;
    applyStep(next);
  };

  const isNight = config.dayMode === 'night';
  const lightDotBg =
    !config.lightOn || config.lightShape === 'none'
      ? undefined
      : config.lightColor === 'rgb'
      ? 'conic-gradient(from 0deg, #ff5e62, #ffd43b, #51cf66, #4dabf7, #b197fc, #ff5e62)'
      : config.lightColor;

  return (
    <aside
      className={`wall-plate ${isNight ? 'plate-night' : 'plate-day'}`}
      aria-label="Pannello di controllo a muro"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Decorative Mounting Screws */}
      <span className="plate-screw screw-tl" aria-hidden="true" />
      <span className="plate-screw screw-tr" aria-hidden="true" />
      <span className="plate-screw screw-bl" aria-hidden="true" />
      <span className="plate-screw screw-br" aria-hidden="true" />

      {/* Header with subtle brand stamp & close */}
      <div className="plate-header">
        <span className="plate-brand">VORTICE</span>
        <button
          type="button"
          className="plate-close"
          onClick={onClose}
          aria-label="Chiudi pannello"
        >
          <X size={16} strokeWidth={2.8} />
        </button>
      </div>

      {/* Realistic Rotary Speed Regulator */}
      <div className="rotary-section">
        <div
          ref={dialRef}
          className="rotary-dial"
          onPointerDown={handleDialPointerDown}
          onPointerMove={handleDialPointerMove}
          onPointerUp={handleDialPointerUp}
          onPointerCancel={handleDialPointerUp}
          role="slider"
          aria-label="Selettore rotativo velocità"
          aria-valuemin={0}
          aria-valuemax={5}
          aria-valuenow={currentStep}
        >
          {/* Numbered detents around the dial */}
          {DETENTS.map((step) => {
            const angleDeg = MIN_ANGLE + step * STEP_ANGLE;
            const rad = ((angleDeg - 90) * Math.PI) / 180;
            const radius = 64;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;
            const isActive = currentStep === step;
            return (
              <button
                key={step}
                type="button"
                className={`rotary-tick ${isActive ? 'is-active' : ''} ${step === 0 ? 'is-off' : ''}`}
                style={{
                  transform: `translate(${x}px, ${y}px)`,
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  lastStepRef.current = currentStep;
                  applyStep(step);
                }}
                aria-label={step === 0 ? 'Spento' : `Velocità ${step}`}
              >
                {step}
              </button>
            );
          })}

          {/* Physical Ribbed Rotary Knob */}
          <div
            className="rotary-knob"
            style={{ transform: `rotate(${knobAngle}deg)` }}
            onClick={handleCenterStep}
          >
            <span className="knob-ridge" />
            <span className={`knob-pointer ${currentStep > 0 ? 'is-on' : ''}`} />
          </div>
        </div>
      </div>

      {/* Physical Rocker Switches (Power & Light) */}
      <div className="rocker-row">
        <button
          type="button"
          className={`rocker-switch ${config.power ? 'is-pressed' : ''}`}
          onClick={onTogglePower}
          aria-label={config.power ? 'Spegni ventilatore' : 'Accendi ventilatore'}
        >
          <span className={`rocker-led ${config.power ? 'led-green' : ''}`} />
          <Fan size={20} strokeWidth={2.4} className={config.power ? 'icon-spin-gentle' : ''} />
          <span className="rocker-state">{config.power ? 'I' : 'O'}</span>
        </button>

        <button
          type="button"
          className={`rocker-switch ${
            config.lightOn && config.lightShape !== 'none' ? 'is-pressed' : ''
          }`}
          onClick={onToggleLight}
          aria-label={config.lightOn ? 'Spegni luce' : 'Accendi luce'}
        >
          <span
            className={`rocker-led ${
              config.lightOn && config.lightShape !== 'none' ? 'led-custom' : ''
            }`}
            style={lightDotBg ? { background: lightDotBg } : undefined}
          />
          <Lightbulb size={20} strokeWidth={2.4} />
          <span className="rocker-state">
            {config.lightOn && config.lightShape !== 'none' ? 'I' : 'O'}
          </span>
        </button>
      </div>

      {/* Classic Horizontal Slide Switch for Summer / Winter */}
      <button
        type="button"
        className={`slide-switch ${config.direction === 'winter' ? 'is-winter' : 'is-summer'}`}
        onClick={() => {
          fanAudio.playChainClick();
          onUpdate('direction', config.direction === 'summer' ? 'winter' : 'summer');
        }}
        aria-label="Inverti senso Estate/Inverno"
      >
        <span className="slide-icon">
          <Sun size={15} strokeWidth={2.5} />
        </span>
        <span className="slide-track">
          <span className="slide-thumb" />
        </span>
        <span className="slide-icon">
          <Snowflake size={15} strokeWidth={2.5} />
        </span>
      </button>
    </aside>
  );
}
