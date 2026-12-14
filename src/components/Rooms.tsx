import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CEILING_Y, type DayMode, type RoomPreset } from '../types/fan';
import { Bedroom } from './Bedroom';

interface RoomEnvironmentProps {
  preset: RoomPreset;
  dayMode: DayMode;
  angularVelocityRef: React.MutableRefObject<number>;
}

/**
 * Minimalist empty room: bare walls, warm wood floor, crisp ceiling & molding.
 * Zero furniture — pure focus on the fan, airflow, and LED wall wash.
 */
function EmptyRoom() {
  const wallColor = '#f4f1ea';
  const sideWallColor = '#eeebe2';

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[5.8, 5.8]} />
        <meshStandardMaterial color="#d9bc96" roughness={0.74} metalness={0.02} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CEILING_Y, 0]} receiveShadow>
        <planeGeometry args={[5.8, 5.8]} />
        <meshStandardMaterial color="#fbfaf7" roughness={0.85} />
      </mesh>

      {/* 4 Bare Walls */}
      <mesh position={[0, CEILING_Y / 2, -2.9]} receiveShadow>
        <planeGeometry args={[5.8, CEILING_Y]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh rotation={[0, Math.PI, 0]} position={[0, CEILING_Y / 2, 2.9]} receiveShadow>
        <planeGeometry args={[5.8, CEILING_Y]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-2.9, CEILING_Y / 2, 0]} receiveShadow>
        <planeGeometry args={[5.8, CEILING_Y]} />
        <meshStandardMaterial color={sideWallColor} roughness={0.88} />
      </mesh>
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[2.9, CEILING_Y / 2, 0]} receiveShadow>
        <planeGeometry args={[5.8, CEILING_Y]} />
        <meshStandardMaterial color={sideWallColor} roughness={0.88} />
      </mesh>

      {/* Clean Crown Molding */}
      {[
        { pos: [0, CEILING_Y - 0.035, -2.86] as [number, number, number], size: [5.8, 0.07, 0.07] as [number, number, number] },
        { pos: [0, CEILING_Y - 0.035, 2.86] as [number, number, number], size: [5.8, 0.07, 0.07] as [number, number, number] },
        { pos: [-2.86, CEILING_Y - 0.035, 0] as [number, number, number], size: [0.07, 0.07, 5.8] as [number, number, number] },
        { pos: [2.86, CEILING_Y - 0.035, 0] as [number, number, number], size: [0.07, 0.07, 5.8] as [number, number, number] },
      ].map((m, idx) => (
        <mesh key={idx} position={m.pos}>
          <boxGeometry args={m.size} />
          <meshStandardMaterial color="#ffffff" roughness={0.6} />
        </mesh>
      ))}

      {/* Clean Baseboards */}
      {[
        { pos: [0, 0.055, -2.88] as [number, number, number], size: [5.8, 0.11, 0.04] as [number, number, number] },
        { pos: [0, 0.055, 2.88] as [number, number, number], size: [5.8, 0.11, 0.04] as [number, number, number] },
        { pos: [-2.88, 0.055, 0] as [number, number, number], size: [0.04, 0.11, 5.8] as [number, number, number] },
        { pos: [2.88, 0.055, 0] as [number, number, number], size: [0.04, 0.11, 5.8] as [number, number, number] },
      ].map((b, idx) => (
        <mesh key={idx} position={b.pos}>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color="#faf8f3" roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Infinite Room: endless ceiling and endless floor stretching to the horizon
 * with soft distance fog and zero walls!
 */
function InfiniteRoom({ dayMode }: { dayMode: DayMode }) {
  const isNight = dayMode === 'night';
  const fogColor = isNight ? '#0d1428' : '#e6dfd4';

  return (
    <group>
      <fog attach="fog" args={[fogColor, 4.5, 22]} />

      {/* Endless Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial
          color={isNight ? '#1b2440' : '#e2d7c5'}
          roughness={0.78}
          metalness={0.04}
        />
      </mesh>

      {/* Subtle architectural floor grid for spatial depth */}
      <gridHelper
        args={[60, 60, isNight ? '#334678' : '#cbbca6', isNight ? '#243154' : '#d6cab6']}
        position={[0, 0.004, 0]}
      />

      {/* Endless Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CEILING_Y, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial
          color={isNight ? '#19223c' : '#faf8f4'}
          roughness={0.86}
        />
      </mesh>
    </group>
  );
}

/**
 * Open-Air Summer Veranda / Pergola: wooden ceiling beams, corner pillars,
 * open sky/stars all around, terracotta patio floor, and wind-swaying plants!
 */
function VerandaRoom({
  dayMode,
  angularVelocityRef,
}: {
  dayMode: DayMode;
  angularVelocityRef: React.MutableRefObject<number>;
}) {
  const isNight = dayMode === 'night';
  const plantRefs = useRef<(THREE.Group | null)[]>([]);

  const stars = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        const theta = (i * 137.5 * Math.PI) / 180;
        const phi = 0.25 + ((i * 29) % 100) / 100 * 0.9;
        const r = 14;
        return [
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi) + 1.5,
          r * Math.sin(phi) * Math.sin(theta),
        ] as [number, number, number];
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const speedNorm = Math.min(Math.abs(angularVelocityRef.current) / 21, 1);
    plantRefs.current.forEach((g, idx) => {
      if (!g) return;
      const sway = 0.02 + speedNorm * 0.14;
      g.rotation.z = Math.sin(t * (2.2 + speedNorm * 4.5) + idx * 1.7) * sway;
      g.rotation.x = Math.cos(t * (1.8 + speedNorm * 3.8) + idx * 1.1) * sway;
    });
  });

  const pillarPositions: [number, number][] = [
    [-2.55, -2.55],
    [2.55, -2.55],
    [-2.55, 2.55],
    [2.55, 2.55],
  ];

  return (
    <group>
      <fog attach="fog" args={[isNight ? '#0a1229' : '#b7e1ff', 8, 28]} />

      {/* Warm Stone / Terracotta Patio Deck */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.08, 5.8]} />
        <meshStandardMaterial color="#d8a882" roughness={0.82} />
      </mesh>

      {/* Outer Grass Lawn beyond the patio */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.09, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color={isNight ? '#132820' : '#79b86c'} roughness={0.95} />
      </mesh>

      {/* Solid Wooden Patio Ceiling Canopy */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CEILING_Y, 0]} receiveShadow>
        <planeGeometry args={[5.7, 5.7]} />
        <meshStandardMaterial color="#f5ecdc" roughness={0.82} />
      </mesh>
      <mesh position={[0, CEILING_Y + 0.06, 0]}>
        <boxGeometry args={[5.9, 0.12, 5.9]} />
        <meshStandardMaterial color="#a67244" roughness={0.72} />
      </mesh>

      {/* Exposed Wooden Ceiling Beams */}
      {[-2.2, -1.1, 1.1, 2.2].map((z, idx) => (
        <mesh key={idx} position={[0, CEILING_Y - 0.06, z]} castShadow>
          <boxGeometry args={[5.6, 0.12, 0.14]} />
          <meshStandardMaterial color="#b37b4b" roughness={0.68} />
        </mesh>
      ))}

      {/* 4 Corner Wooden Pillars */}
      {pillarPositions.map(([x, z], idx) => (
        <mesh key={idx} position={[x, CEILING_Y / 2, z]} castShadow receiveShadow>
          <boxGeometry args={[0.18, CEILING_Y, 0.18]} />
          <meshStandardMaterial color="#b37b4b" roughness={0.68} />
        </mesh>
      ))}

      {/* Low Patio Railings on back and sides */}
      <mesh position={[0, 0.48, -2.55]} castShadow>
        <boxGeometry args={[5.0, 0.07, 0.09]} />
        <meshStandardMaterial color="#f5efe6" roughness={0.65} />
      </mesh>
      <mesh position={[-2.55, 0.48, 0]} castShadow>
        <boxGeometry args={[0.09, 0.07, 5.0]} />
        <meshStandardMaterial color="#f5efe6" roughness={0.65} />
      </mesh>
      <mesh position={[2.55, 0.48, 0]} castShadow>
        <boxGeometry args={[0.09, 0.07, 5.0]} />
        <meshStandardMaterial color="#f5efe6" roughness={0.65} />
      </mesh>

      {/* Wind-Swaying Potted Plants in the back corners */}
      {[
        [-2.05, -2.05],
        [2.05, -2.05],
      ].map(([x, z], idx) => (
        <group key={idx} position={[x, 0, z]}>
          {/* Terracotta pot */}
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.17, 0.44, 16]} />
            <meshStandardMaterial color="#c96f4a" roughness={0.78} />
          </mesh>
          {/* Swaying foliage */}
          <group
            ref={(el) => {
              plantRefs.current[idx] = el;
            }}
            position={[0, 0.44, 0]}
          >
            {[0, 1, 2, 3, 4].map((leaf) => {
              const a = (leaf * Math.PI * 2) / 5;
              return (
                <mesh
                  key={leaf}
                  position={[Math.cos(a) * 0.16, 0.24, Math.sin(a) * 0.16]}
                  rotation={[Math.sin(a) * 0.45, a, -Math.cos(a) * 0.45]}
                  castShadow
                >
                  <coneGeometry args={[0.14, 0.52, 6]} />
                  <meshStandardMaterial color="#4ca66b" roughness={0.75} />
                </mesh>
              );
            })}
          </group>
        </group>
      ))}

      {/* Night Stars around the open veranda */}
      {isNight &&
        stars.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.06, 6, 6]} />
            <meshBasicMaterial color="#fff7d6" />
          </mesh>
        ))}
    </group>
  );
}

export function RoomEnvironment({
  preset,
  dayMode,
  angularVelocityRef,
}: RoomEnvironmentProps) {
  switch (preset) {
    case 'bedroom':
      return <Bedroom dayMode={dayMode} angularVelocityRef={angularVelocityRef} />;
    case 'empty':
      return <EmptyRoom />;
    case 'infinite':
      return <InfiniteRoom dayMode={dayMode} />;
    case 'veranda':
      return <VerandaRoom dayMode={dayMode} angularVelocityRef={angularVelocityRef} />;
  }
}
