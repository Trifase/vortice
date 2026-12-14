import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { FanConfig } from '../types/fan';
import { CeilingFan } from './CeilingFan';
import { RoomEnvironment } from './Rooms';
import { WindEffect } from './WindEffect';
import { CameraRig } from './CameraRig';
import { fanAudio } from '../audio/fanAudio';

interface FanSceneProps {
  config: FanConfig;
  cameraTrigger: number;
  onPullFanChain: () => void;
  onPullLightChain: () => void;
  onCanvasTap: () => void;
}

function SceneLightingAndAudio({
  config,
  angularVelocityRef,
}: {
  config: FanConfig;
  angularVelocityRef: React.MutableRefObject<number>;
}) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);

  const dayAmbientColor = new THREE.Color('#fff7eb');
  const nightAmbientColor = new THREE.Color('#23325c');
  const daySunColor = new THREE.Color('#fff2d6');
  const nightMoonColor = new THREE.Color('#6b8cd9');

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const isNight = config.dayMode === 'night';
    const rate = 1 - Math.exp(-5 * dt);

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        isNight ? 0.22 : 0.72,
        rate
      );
      ambientRef.current.color.lerp(isNight ? nightAmbientColor : dayAmbientColor, rate);
    }

    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        isNight ? 0.16 : 0.65,
        rate
      );
    }

    if (sunRef.current) {
      sunRef.current.intensity = THREE.MathUtils.lerp(
        sunRef.current.intensity,
        isNight ? 0.35 : 1.45,
        rate
      );
      sunRef.current.color.lerp(isNight ? nightMoonColor : daySunColor, rate);
    }

    // Feed real-time angular speed into procedural Web Audio engine
    fanAudio.updateFan(angularVelocityRef.current, config.bladeCount);
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.72} color="#fff7eb" />
      <hemisphereLight
        ref={hemiRef}
        args={['#dff0ff', '#c9a67d', 0.65]}
        position={[0, 3.2, 0]}
      />
      <directionalLight
        ref={sunRef}
        position={[0.6, 2.5, -3.5]}
        intensity={1.45}
        color="#fff2d6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={10}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.001}
      />
    </>
  );
}

export function FanScene({
  config,
  cameraTrigger,
  onPullFanChain,
  onPullLightChain,
  onCanvasTap,
}: FanSceneProps) {
  const angularVelocityRef = useRef(0);

  return (
    <div
      className="scene-container"
      onPointerDown={() => {
        fanAudio.unlock();
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [2.15, 1.75, 2.35], fov: 50, near: 0.1, far: 30 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        onPointerMissed={onCanvasTap}
      >
        <color
          attach="background"
          args={[
            config.roomPreset === 'veranda'
              ? config.dayMode === 'night'
                ? '#0a1229'
                : '#a9dcff'
              : config.dayMode === 'night'
              ? '#0d1428'
              : '#e6dfd4',
          ]}
        />

        <SceneLightingAndAudio config={config} angularVelocityRef={angularVelocityRef} />

        <RoomEnvironment
          preset={config.roomPreset}
          dayMode={config.dayMode}
          angularVelocityRef={angularVelocityRef}
        />

        <CeilingFan
          config={config}
          angularVelocityRef={angularVelocityRef}
          onPullFanChain={onPullFanChain}
          onPullLightChain={onPullLightChain}
        />

        <WindEffect
          visible={config.showWind}
          downrodLength={config.downrodLength}
          direction={config.direction}
          angularVelocityRef={angularVelocityRef}
        />

        <CameraRig
          preset={config.cameraPreset}
          presetTrigger={cameraTrigger}
          downrodLength={config.downrodLength}
          openSpace={config.roomPreset === 'infinite' || config.roomPreset === 'veranda'}
        />
      </Canvas>
    </div>
  );
}
