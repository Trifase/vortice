import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CEILING_Y, type CameraPreset } from '../types/fan';

interface CameraRigProps {
  preset: CameraPreset;
  presetTrigger: number;
  downrodLength: number;
  openSpace?: boolean;
}

export function CameraRig({ preset, presetTrigger, downrodLength, openSpace = false }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const isAnimatingRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(2.15, 1.85, 2.35));
  const desiredTargetRef = useRef(new THREE.Vector3(0, 2.45, 0));

  useEffect(() => {
    const fanY = CEILING_Y - downrodLength - 0.08;

    switch (preset) {
      case 'room':
        desiredPosRef.current.set(2.15, 1.75, 2.35);
        desiredTargetRef.current.set(0, Math.min(2.45, fanY - 0.05), 0);
        break;
      case 'underneath':
        // Classic kid-favorite view: lying on the rug looking straight up at the spinning fan!
        desiredPosRef.current.set(0.18, 0.62, 0.42);
        desiredTargetRef.current.set(0, fanY, 0);
        break;
      case 'closeup':
        desiredPosRef.current.set(1.2, fanY - 0.25, 1.35);
        desiredTargetRef.current.set(0, fanY - 0.08, 0);
        break;
      case 'side':
        desiredPosRef.current.set(0.05, fanY - 0.1, 2.25);
        desiredTargetRef.current.set(0, fanY - 0.05, 0);
        break;
    }
    isAnimatingRef.current = true;
  }, [preset, presetTrigger, downrodLength]);

  useFrame((_, delta) => {
    if (!isAnimatingRef.current || !controlsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-6.5 * dt);

    camera.position.lerp(desiredPosRef.current, alpha);
    controlsRef.current.target.lerp(desiredTargetRef.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPosRef.current) < 0.02 &&
      controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.02
    ) {
      isAnimatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      minDistance={1.05}
      maxDistance={openSpace ? 5.2 : 3.35}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI - 0.12}
      onStart={() => {
        // Yield immediately when the child drags or pinches the screen
        isAnimatingRef.current = false;
      }}
    />
  );
}
