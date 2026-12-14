import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CEILING_Y, type DayMode } from '../types/fan';

interface BedroomProps {
  dayMode: DayMode;
  angularVelocityRef: React.MutableRefObject<number>;
}

const PENNANT_COLORS = [
  '#f06460',
  '#f6c33b',
  '#4dc493',
  '#45a3e5',
  '#9f7aea',
  '#ff9f43',
  '#f783ac',
];

function PennantGarland({
  angularVelocityRef,
}: {
  angularVelocityRef: React.MutableRefObject<number>;
}) {
  const flagRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Curved catenary line from left-back wall to right-back wall
  const flags = useMemo(() => {
    const count = 11;
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count;
      const x = THREE.MathUtils.lerp(-2.35, 2.35, t);
      const sag = Math.sin(t * Math.PI) * 0.34;
      const y = CEILING_Y - 0.32 - sag;
      const z = -2.42 + Math.sin(t * Math.PI) * 0.28;
      return {
        x,
        y,
        z,
        color: PENNANT_COLORS[i % PENNANT_COLORS.length],
        phase: i * 0.65,
      };
    });
  }, []);

  const triangleGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.085, 0);
    s.lineTo(0.085, 0);
    s.lineTo(0, -0.2);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);

  const ropeCurve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = THREE.MathUtils.lerp(-2.6, 2.6, t);
      const sag = Math.sin(t * Math.PI) * 0.36;
      const y = CEILING_Y - 0.31 - sag;
      const z = -2.42 + Math.sin(t * Math.PI) * 0.28;
      pts.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.006, 6, false);
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const vel = angularVelocityRef.current;
    const speedNorm = Math.min(Math.abs(vel) / 21, 1);
    const dirSign = vel >= 0 ? 1 : -1;

    flagRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const phase = flags[i].phase;
      // Base gentle draft + strong lively flutter when fan spins
      const flutterFreq = 3.2 + speedNorm * 11.5;
      const flutterAmp = 0.04 + speedNorm * 0.52;
      const steadyPush = speedNorm * 0.38 * dirSign;
      mesh.rotation.x = steadyPush + Math.sin(t * flutterFreq + phase) * flutterAmp;
      mesh.rotation.z = Math.cos(t * (flutterFreq * 0.7) + phase) * (0.02 + speedNorm * 0.16);
    });
  });

  return (
    <group>
      <mesh geometry={ropeCurve}>
        <meshStandardMaterial color="#e8dcc8" roughness={0.8} />
      </mesh>
      {flags.map((flag, i) => (
        <mesh
          key={i}
          ref={(el) => {
            flagRefs.current[i] = el;
          }}
          geometry={triangleGeo}
          position={[flag.x, flag.y, flag.z]}
        >
          <meshStandardMaterial
            color={flag.color}
            roughness={0.7}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

function HangingPinwheelMobile({
  angularVelocityRef,
}: {
  angularVelocityRef: React.MutableRefObject<number>;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const stringGroupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const vel = angularVelocityRef.current;
    const speedNorm = Math.min(Math.abs(vel) / 21, 1);
    const t = state.clock.elapsedTime;

    if (wheelRef.current) {
      // Pinwheel spins faster as the ceiling fan pushes more air!
      const spinRate = 0.25 + speedNorm * 7.5;
      wheelRef.current.rotation.y += spinRate * (vel >= 0 ? 1 : -1) * dt;
    }
    if (stringGroupRef.current) {
      const sway = 0.02 + speedNorm * 0.18;
      stringGroupRef.current.rotation.z = Math.sin(t * (1.8 + speedNorm * 3.5)) * sway;
      stringGroupRef.current.rotation.x = Math.cos(t * (1.4 + speedNorm * 3.0)) * sway;
    }
  });

  return (
    <group position={[1.55, CEILING_Y, -1.35]}>
      <group ref={stringGroupRef}>
        {/* String */}
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.7, 6]} />
          <meshStandardMaterial color="#e6dfd3" />
        </mesh>
        {/* Spinning mobile star/ribbons */}
        <group ref={wheelRef} position={[0, -0.72, 0]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, 0.014, 24]} />
            <meshStandardMaterial color="#f5e6c8" roughness={0.6} />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i * Math.PI * 2) / 5;
            const cx = Math.cos(a) * 0.13;
            const cz = Math.sin(a) * 0.13;
            const drop = 0.14 + (i % 2) * 0.08;
            return (
              <group key={i} position={[cx, 0, cz]}>
                <mesh position={[0, -drop / 2, 0]}>
                  <cylinderGeometry args={[0.0025, 0.0025, drop, 6]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0, -drop - 0.035, 0]}>
                  <octahedronGeometry args={[0.042, 0]} />
                  <meshStandardMaterial
                    color={PENNANT_COLORS[i % PENNANT_COLORS.length]}
                    roughness={0.35}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
}

function WindowView({ dayMode }: { dayMode: DayMode }) {
  const cloud1Ref = useRef<THREE.Group>(null);
  const cloud2Ref = useRef<THREE.Group>(null);

  const stars = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        x: ((i * 73) % 100) / 100 * 1.45 - 0.72,
        y: ((i * 41) % 100) / 100 * 1.1 - 0.52,
        size: 0.012 + (i % 3) * 0.006,
      })),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (cloud1Ref.current) {
      cloud1Ref.current.position.x = ((t * 0.06 + 0.6) % 1.6) - 0.8;
    }
    if (cloud2Ref.current) {
      cloud2Ref.current.position.x = ((t * 0.04 + 1.3) % 1.6) - 0.8;
    }
  });

  const isNight = dayMode === 'night';

  return (
    <group position={[0, 1.72, -2.74]}>
      {/* Sky backdrop */}
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[1.64, 1.36]} />
        <meshBasicMaterial color={isNight ? '#0f1730' : '#8fd3ff'} />
      </mesh>

      {/* Sun + Clouds in Day, Moon + Stars in Night */}
      {!isNight ? (
        <group position={[0, 0, -0.03]}>
          {/* Soft glowing sun */}
          <mesh position={[0.45, 0.36, 0]}>
            <circleGeometry args={[0.16, 24]} />
            <meshBasicMaterial color="#fff3b0" />
          </mesh>
          {/* Drifting cloud 1 */}
          <group ref={cloud1Ref} position={[-0.2, 0.2, 0.01]}>
            <mesh position={[0, 0, 0]}>
              <circleGeometry args={[0.13, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.11, -0.02, 0]}>
              <circleGeometry args={[0.1, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.11, -0.02, 0]}>
              <circleGeometry args={[0.095, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
          {/* Drifting cloud 2 */}
          <group ref={cloud2Ref} position={[0.3, -0.18, 0.01]}>
            <mesh position={[0, 0, 0]}>
              <circleGeometry args={[0.11, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.09, -0.015, 0]}>
              <circleGeometry args={[0.085, 16]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        </group>
      ) : (
        <group position={[0, 0, -0.03]}>
          {/* Glowing moon */}
          <mesh position={[0.42, 0.34, 0]}>
            <circleGeometry args={[0.14, 24]} />
            <meshBasicMaterial color="#fff6cc" />
          </mesh>
          <mesh position={[0.48, 0.38, 0.005]}>
            <circleGeometry args={[0.12, 24]} />
            <meshBasicMaterial color="#0f1730" />
          </mesh>
          {/* Stars */}
          {stars.map((s, idx) => (
            <mesh key={idx} position={[s.x, s.y, 0.005]}>
              <circleGeometry args={[s.size, 8]} />
              <meshBasicMaterial color="#fff9db" />
            </mesh>
          ))}
        </group>
      )}

      {/* Wooden Window Frame */}
      {/* Top */}
      <mesh position={[0, 0.71, 0.02]} castShadow>
        <boxGeometry args={[1.76, 0.09, 0.1]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.55} />
      </mesh>
      {/* Bottom Sill */}
      <mesh position={[0, -0.71, 0.04]} castShadow>
        <boxGeometry args={[1.84, 0.09, 0.15]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.55} />
      </mesh>
      {/* Left */}
      <mesh position={[-0.84, 0, 0.02]} castShadow>
        <boxGeometry args={[0.09, 1.44, 0.1]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.55} />
      </mesh>
      {/* Right */}
      <mesh position={[0.84, 0, 0.02]} castShadow>
        <boxGeometry args={[0.09, 1.44, 0.1]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.55} />
      </mesh>
      {/* Center Cross Mullions */}
      <mesh position={[0, 0, 0.01]}>
        <boxGeometry args={[0.045, 1.38, 0.05]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.05, 0.01]}>
        <boxGeometry args={[1.64, 0.045, 0.05]} />
        <meshStandardMaterial color="#f4efe6" roughness={0.55} />
      </mesh>

      {/* Soft Curtains */}
      <mesh position={[-1.02, -0.1, 0.08]} castShadow>
        <cylinderGeometry args={[0.14, 0.17, 1.85, 12]} />
        <meshStandardMaterial color="#6da9d2" roughness={0.85} />
      </mesh>
      <mesh position={[1.02, -0.1, 0.08]} castShadow>
        <cylinderGeometry args={[0.14, 0.17, 1.85, 12]} />
        <meshStandardMaterial color="#6da9d2" roughness={0.85} />
      </mesh>
      {/* Curtain Rod */}
      <mesh position={[0, 0.85, 0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 2.35, 12]} />
        <meshStandardMaterial color="#d4a65a" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function Bedroom({ dayMode, angularVelocityRef }: BedroomProps) {
  const wallColor = '#f4eee4';
  const ceilingColor = '#faf8f4';

  return (
    <group>
      {/* Warm Wood Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[5.6, 5.6]} />
        <meshStandardMaterial color="#d8b082" roughness={0.72} metalness={0.02} />
      </mesh>

      {/* Cozy Layered Round Rug centered under the ceiling fan */}
      <mesh position={[0, 0.008, 0.1]} receiveShadow>
        <cylinderGeometry args={[1.38, 1.4, 0.016, 48]} />
        <meshStandardMaterial color="#e8dfd1" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.012, 0.1]} receiveShadow>
        <cylinderGeometry args={[1.12, 1.12, 0.012, 48]} />
        <meshStandardMaterial color="#7bb4d8" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.015, 0.1]} receiveShadow>
        <cylinderGeometry args={[0.72, 0.72, 0.01, 48]} />
        <meshStandardMaterial color="#f6d57a" roughness={0.95} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CEILING_Y, 0]} receiveShadow>
        <planeGeometry args={[5.6, 5.6]} />
        <meshStandardMaterial color={ceilingColor} roughness={0.85} />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, CEILING_Y / 2, -2.8]} receiveShadow>
        <planeGeometry args={[5.6, CEILING_Y]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>

      {/* Left Wall */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-2.8, CEILING_Y / 2, 0]} receiveShadow>
        <planeGeometry args={[5.6, CEILING_Y]} />
        <meshStandardMaterial color="#efe8dc" roughness={0.88} />
      </mesh>

      {/* Right Wall */}
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[2.8, CEILING_Y / 2, 0]} receiveShadow>
        <planeGeometry args={[5.6, CEILING_Y]} />
        <meshStandardMaterial color="#efe8dc" roughness={0.88} />
      </mesh>

      {/* Front Wall (behind default camera, visible when orbiting 360°) */}
      <mesh rotation={[0, Math.PI, 0]} position={[0, CEILING_Y / 2, 2.8]} receiveShadow>
        <planeGeometry args={[5.6, CEILING_Y]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>

      {/* Crown Molding around ceiling */}
      {[
        { pos: [0, CEILING_Y - 0.04, -2.76] as [number, number, number], size: [5.6, 0.08, 0.08] as [number, number, number] },
        { pos: [0, CEILING_Y - 0.04, 2.76] as [number, number, number], size: [5.6, 0.08, 0.08] as [number, number, number] },
        { pos: [-2.76, CEILING_Y - 0.04, 0] as [number, number, number], size: [0.08, 0.08, 5.6] as [number, number, number] },
        { pos: [2.76, CEILING_Y - 0.04, 0] as [number, number, number], size: [0.08, 0.08, 5.6] as [number, number, number] },
      ].map((m, idx) => (
        <mesh key={idx} position={m.pos}>
          <boxGeometry args={m.size} />
          <meshStandardMaterial color="#fcfaf6" roughness={0.6} />
        </mesh>
      ))}

      {/* Baseboards */}
      {[
        { pos: [0, 0.06, -2.77] as [number, number, number], size: [5.6, 0.12, 0.04] as [number, number, number] },
        { pos: [0, 0.06, 2.77] as [number, number, number], size: [5.6, 0.12, 0.04] as [number, number, number] },
        { pos: [-2.77, 0.06, 0] as [number, number, number], size: [0.04, 0.12, 5.6] as [number, number, number] },
        { pos: [2.77, 0.06, 0] as [number, number, number], size: [0.04, 0.12, 5.6] as [number, number, number] },
      ].map((b, idx) => (
        <mesh key={idx} position={b.pos}>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color="#f7f4ee" roughness={0.65} />
        </mesh>
      ))}

      {/* Window with Day/Night Sky */}
      <WindowView dayMode={dayMode} />

      {/* Cozy Kid's Bed against Left Wall */}
      <group position={[-1.92, 0, -0.35]}>
        {/* Wooden frame */}
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.24, 2.05]} />
          <meshStandardMaterial color="#d49b63" roughness={0.65} />
        </mesh>
        {/* Headboard */}
        <mesh position={[0, 0.62, -0.98]} castShadow receiveShadow>
          <boxGeometry args={[1.42, 0.88, 0.09]} />
          <meshStandardMaterial color="#c88d55" roughness={0.65} />
        </mesh>
        {/* Mattress */}
        <mesh position={[0, 0.41, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[1.28, 0.2, 1.92]} />
          <meshStandardMaterial color="#f8f6f0" roughness={0.9} />
        </mesh>
        {/* Cozy Blue Duvet */}
        <mesh position={[0, 0.45, 0.24]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 0.18, 1.46]} />
          <meshStandardMaterial color="#5898c8" roughness={0.9} />
        </mesh>
        {/* Sunny Folded Throw Blanket */}
        <mesh position={[0, 0.48, 0.72]} castShadow>
          <boxGeometry args={[1.34, 0.15, 0.46]} />
          <meshStandardMaterial color="#f4c44e" roughness={0.92} />
        </mesh>
        {/* Fluffy Pillows */}
        <mesh position={[-0.28, 0.56, -0.72]} rotation={[0.25, 0.1, 0]} castShadow>
          <boxGeometry args={[0.52, 0.16, 0.34]} />
          <meshStandardMaterial color="#fff9f0" roughness={0.95} />
        </mesh>
        <mesh position={[0.28, 0.56, -0.72]} rotation={[0.25, -0.1, 0]} castShadow>
          <boxGeometry args={[0.52, 0.16, 0.34]} />
          <meshStandardMaterial color="#f28b82" roughness={0.95} />
        </mesh>
      </group>

      {/* Cute Nightstand & Toy Stack */}
      <group position={[-2.25, 0, -1.95]}>
        <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.64, 0.52]} />
          <meshStandardMaterial color="#e6c499" roughness={0.65} />
        </mesh>
        {/* Drawer knob */}
        <mesh position={[0.29, 0.45, 0]}>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshStandardMaterial color="#45a3e5" roughness={0.4} />
        </mesh>
        {/* Colorful wooden toy blocks */}
        <mesh position={[-0.08, 0.71, -0.05]} rotation={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.14, 0.14, 0.14]} />
          <meshStandardMaterial color="#f06460" roughness={0.5} />
        </mesh>
        <mesh position={[0.09, 0.71, 0.06]} rotation={[0, -0.4, 0]} castShadow>
          <boxGeometry args={[0.14, 0.14, 0.14]} />
          <meshStandardMaterial color="#4dc493" roughness={0.5} />
        </mesh>
        <mesh position={[0.0, 0.85, 0.0]} rotation={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.13, 0.13, 0.13]} />
          <meshStandardMaterial color="#f6c33b" roughness={0.5} />
        </mesh>
      </group>

      {/* Low Kids Bookshelf on Right Wall */}
      <group position={[2.45, 0, 0.35]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 1.04, 1.4]} />
          <meshStandardMaterial color="#f4efe6" roughness={0.65} />
        </mesh>
        {/* Colorful books on top */}
        {[
          { z: -0.42, h: 0.28, color: '#f06460' },
          { z: -0.32, h: 0.24, color: '#45a3e5' },
          { z: -0.23, h: 0.3, color: '#f6c33b' },
          { z: -0.13, h: 0.25, color: '#4dc493' },
          { z: -0.04, h: 0.27, color: '#9f7aea' },
        ].map((book, idx) => (
          <mesh key={idx} position={[0, 1.04 + book.h / 2, book.z]} castShadow>
            <boxGeometry args={[0.22, book.h, 0.075]} />
            <meshStandardMaterial color={book.color} roughness={0.55} />
          </mesh>
        ))}
        {/* Cute plush ball */}
        <mesh position={[0.02, 1.18, 0.36]} castShadow>
          <sphereGeometry args={[0.14, 20, 16]} />
          <meshStandardMaterial color="#ff9f43" roughness={0.85} />
        </mesh>
      </group>

      {/* Framed Playful Wall Art on Right Wall */}
      <group position={[2.76, 1.95, 0.35]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.88, 0.68, 0.04]} />
          <meshStandardMaterial color="#d49b63" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[0.76, 0.56]} />
          <meshStandardMaterial color="#e8f4fc" roughness={0.8} />
        </mesh>
        {/* Cute geometric fan/pinwheel artwork inside frame */}
        <mesh position={[0, 0, 0.026]}>
          <circleGeometry args={[0.16, 24]} />
          <meshStandardMaterial color="#f6c33b" roughness={0.7} />
        </mesh>
      </group>

      {/* Wind-Reactive Hanging Pennant Garland (Festone) */}
      <PennantGarland angularVelocityRef={angularVelocityRef} />

      {/* Wind-Reactive Hanging Mobile */}
      <HangingPinwheelMobile angularVelocityRef={angularVelocityRef} />
    </group>
  );
}
