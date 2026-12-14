import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CEILING_Y, type FanDirection } from '../types/fan';

interface WindEffectProps {
  visible: boolean;
  downrodLength: number;
  direction: FanDirection;
  angularVelocityRef: React.MutableRefObject<number>;
}

interface ParticleData {
  angle: number;
  radius: number;
  progress: number; // 0..1 vertical loop
  speedFactor: number;
  scale: number;
}

const PARTICLE_COUNT = 64;

export function WindEffect({
  visible,
  downrodLength,
  direction,
  angularVelocityRef,
}: WindEffectProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo<ParticleData[]>(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      angle: (i / PARTICLE_COUNT) * Math.PI * 2 * 3,
      radius: 0.28 + ((i * 37) % 100) / 100 * 0.72,
      progress: (i / PARTICLE_COUNT),
      speedFactor: 0.75 + ((i * 53) % 100) / 100 * 0.55,
      scale: 0.7 + ((i * 29) % 100) / 100 * 0.65,
    }));
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current || !matRef.current) return;
    const dt = Math.min(delta, 0.05);
    const vel = angularVelocityRef.current;
    const speedNorm = Math.min(Math.abs(vel) / 21, 1);

    const targetOpacity = visible && speedNorm > 0.04 ? Math.min(0.45, 0.1 + speedNorm * 0.36) : 0;
    matRef.current.opacity = THREE.MathUtils.lerp(
      matRef.current.opacity,
      targetOpacity,
      1 - Math.exp(-8 * dt)
    );

    if (matRef.current.opacity < 0.005) {
      meshRef.current.visible = false;
      return;
    }
    meshRef.current.visible = true;

    const fanBladeY = CEILING_Y - downrodLength - 0.12;
    const columnHeight = Math.max(0.9, fanBladeY - 0.35);
    const swirlDir = vel >= 0 ? 1 : -1;
    const flowRate = (0.25 + speedNorm * 1.15) * dt;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = particles[i];

      if (direction === 'summer') {
        // Blows downward and flares outward across the room
        p.progress = (p.progress + flowRate * p.speedFactor) % 1;
      } else {
        // Winter: gently draws air upward toward the fan blades
        p.progress = (p.progress - flowRate * p.speedFactor + 1) % 1;
      }

      p.angle += (0.8 + speedNorm * 3.8) * swirlDir * dt * p.speedFactor;

      // Radius widens slightly as air descends
      const r = p.radius * (0.82 + p.progress * 0.68);
      const y = fanBladeY - p.progress * columnHeight;
      const x = Math.cos(p.angle) * r;
      const z = Math.sin(p.angle) * r;

      // Smooth fade-in and fade-out at top and bottom of column
      const edgeFade = Math.sin(p.progress * Math.PI);
      const s = p.scale * edgeFade * (0.65 + speedNorm * 0.55);

      dummy.position.set(x, y, z);
      // Orient capsule tangent to the swirling helical path
      dummy.rotation.set(
        0.25,
        -p.angle,
        direction === 'summer' ? 0.35 : -0.35
      );
      dummy.scale.set(s * 0.45, s * 1.65, s * 0.45);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PARTICLE_COUNT]}>
      <capsuleGeometry args={[0.014, 0.12, 4, 8]} />
      <meshBasicMaterial
        ref={matRef}
        color="#d9f2ff"
        transparent
        opacity={0}
        depthWrite={false}
      />
    </instancedMesh>
  );
}
