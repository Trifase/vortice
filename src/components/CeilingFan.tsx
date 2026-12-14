import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BODY_FINISHES,
  CEILING_Y,
  RAINBOW_BLADE_PALETTE,
  SPEED_RAD_PER_SEC,
  type BodyStyle,
  type FanConfig,
  type LightShape,
} from '../types/fan';
import { createBladeGeometry } from './bladeGeometry';

interface CeilingFanProps {
  config: FanConfig;
  angularVelocityRef: React.MutableRefObject<number>;
  onPullFanChain: () => void;
  onPullLightChain: () => void;
}

interface PullChainProps {
  xOffset: number;
  length: number;
  metalColor: string;
  fobColor: string;
  fobType: 'fan' | 'light';
  onPull: () => void;
  swayRef: React.MutableRefObject<number>;
}

function createStarGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const spikes = 5;
  const outerR = 0.155;
  const innerR = 0.072;

  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0.013, 0);
  geo.computeVertexNormals();
  return geo;
}

function PullChain({
  xOffset,
  length,
  metalColor,
  fobColor,
  fobType,
  onPull,
  swayRef,
}: PullChainProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pullOffsetRef = useRef(0);
  const pullVelRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const stiffness = 180;
    const damping = 12;
    const force = -stiffness * pullOffsetRef.current - damping * pullVelRef.current;
    pullVelRef.current += force * dt;
    pullOffsetRef.current += pullVelRef.current * dt;

    if (groupRef.current) {
      groupRef.current.position.y = -pullOffsetRef.current;
      const t = state.clock.elapsedTime;
      const windSway = swayRef.current * 0.06;
      groupRef.current.rotation.z =
        Math.sin(t * 2.6 + xOffset * 12) * (0.025 + windSway);
      groupRef.current.rotation.x =
        Math.cos(t * 2.1 + xOffset * 8) * (0.02 + windSway * 0.8);
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    pullOffsetRef.current = 0.075;
    pullVelRef.current = -0.3;
    onPull();
  };

  const beadCount = Math.floor(length / 0.018);

  return (
    <group position={[xOffset, -0.02, 0.06]}>
      <group ref={groupRef}>
        <mesh
          position={[0, -length * 0.55, 0]}
          onPointerDown={handlePointerDown}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <cylinderGeometry args={[0.055, 0.055, length + 0.14, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {Array.from({ length: beadCount }).map((_, i) => (
          <mesh key={i} position={[0, -i * 0.018 - 0.01, 0]}>
            <sphereGeometry args={[0.0055, 8, 8]} />
            <meshStandardMaterial color={metalColor} metalness={0.8} roughness={0.25} />
          </mesh>
        ))}

        <group position={[0, -length - 0.025, 0]}>
          {fobType === 'fan' ? (
            <group>
              <mesh castShadow>
                <cylinderGeometry args={[0.018, 0.022, 0.048, 16]} />
                <meshStandardMaterial
                  color={fobColor}
                  roughness={0.35}
                  metalness={0.15}
                  emissive={hovered ? fobColor : '#000000'}
                  emissiveIntensity={hovered ? 0.35 : 0}
                />
              </mesh>
              <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.016, 0.004, 8, 16]} />
                <meshStandardMaterial color={metalColor} metalness={0.85} roughness={0.2} />
              </mesh>
            </group>
          ) : (
            <group>
              <mesh castShadow>
                <sphereGeometry args={[0.024, 16, 16]} />
                <meshStandardMaterial
                  color={fobColor}
                  roughness={0.25}
                  metalness={0.1}
                  emissive={hovered ? '#ffdf7e' : '#000000'}
                  emissiveIntensity={hovered ? 0.45 : 0}
                />
              </mesh>
              <mesh position={[0, 0.022, 0]}>
                <cylinderGeometry args={[0.011, 0.013, 0.014, 12]} />
                <meshStandardMaterial color={metalColor} metalness={0.85} roughness={0.2} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
}

function MotorHousing({
  style,
  finish,
}: {
  style: BodyStyle;
  finish: { color: string; metalness: number; roughness: number };
}) {
  const matProps = {
    color: finish.color,
    metalness: finish.metalness,
    roughness: finish.roughness,
  };

  switch (style) {
    case 'modern':
      // Sleek low-profile aerodynamic disc housing
      return (
        <group>
          <mesh position={[0, 0.012, 0]} castShadow>
            <cylinderGeometry args={[0.036, 0.055, 0.04, 24]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, -0.055, 0]} scale={[1, 0.44, 1]} castShadow receiveShadow>
            <sphereGeometry args={[0.215, 36, 20]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Flush matte accent groove */}
          <mesh position={[0, -0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.212, 0.005, 8, 40]} />
            <meshStandardMaterial color="#1a1d24" roughness={0.65} metalness={0.25} />
          </mesh>
          <mesh position={[0, -0.115, 0]}>
            <cylinderGeometry args={[0.13, 0.11, 0.036, 32]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );

    case 'vintage':
      // Ornate rounded bell/urn motor housing with decorative rings
      return (
        <group>
          <mesh position={[0, 0.028, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.075, 0.06, 24]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Decorative upper beaded ring */}
          <mesh position={[0, -0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.14, 0.013, 12, 32]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Bulged vintage urn body */}
          <mesh position={[0, -0.055, 0]} scale={[1, 0.65, 1]} castShadow receiveShadow>
            <sphereGeometry args={[0.195, 32, 20]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Decorative filigree dark band */}
          <mesh position={[0, -0.055, 0]}>
            <cylinderGeometry args={[0.197, 0.197, 0.022, 32]} />
            <meshStandardMaterial color="#231c15" roughness={0.6} metalness={0.4} />
          </mesh>
          {/* Lower ornate beaded collar */}
          <mesh position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.165, 0.014, 12, 32]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, -0.132, 0]} castShadow>
            <cylinderGeometry args={[0.155, 0.12, 0.044, 32]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );

    case 'industrial':
      // Bold ribbed cylindrical motor with vertical cooling fins & hex bolts
      return (
        <group>
          <mesh position={[0, 0.024, 0]} castShadow>
            <cylinderGeometry args={[0.046, 0.046, 0.055, 8]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Chunky core cylinder */}
          <mesh position={[0, -0.058, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.165, 0.165, 0.13, 24]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* 12 Vertical Cooling Fins around the drum */}
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * Math.PI * 2) / 12;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.174, -0.058, Math.sin(a) * 0.174]}
                rotation={[0, -a, 0]}
                castShadow
              >
                <boxGeometry args={[0.022, 0.115, 0.014]} />
                <meshStandardMaterial color="#1d2129" roughness={0.5} metalness={0.5} />
              </mesh>
            );
          })}
          {/* Heavy top & bottom flange plates */}
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.185, 0.185, 0.016, 12]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, -0.125, 0]}>
            <cylinderGeometry args={[0.175, 0.135, 0.036, 12]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );

    case 'classic':
    default:
      return (
        <group>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.058, 0.055, 24]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, -0.055, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.18, 0.185, 0.11, 36]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, 0.0, 0]}>
            <cylinderGeometry args={[0.145, 0.18, 0.024, 36]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, -0.018, 0]}>
            <cylinderGeometry args={[0.182, 0.182, 0.014, 36]} />
            <meshStandardMaterial color="#1a1d24" roughness={0.7} metalness={0.3} />
          </mesh>
          <mesh position={[0, -0.125, 0]} castShadow>
            <cylinderGeometry args={[0.155, 0.115, 0.042, 32]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        </group>
      );
  }
}

function LightFixture({
  shape,
  finish,
  emissiveMat,
}: {
  shape: LightShape;
  finish: { color: string; metalness: number; roughness: number };
  emissiveMat: THREE.MeshStandardMaterial;
}) {
  const starGeo = useMemo(() => createStarGeometry(), []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
    };
  }, [starGeo]);

  if (shape === 'none') {
    // Sleek closed bottom cap without light
    return (
      <mesh position={[0, -0.008, 0]}>
        <cylinderGeometry args={[0.11, 0.08, 0.026, 28]} />
        <meshStandardMaterial
          color={finish.color}
          metalness={finish.metalness}
          roughness={finish.roughness}
        />
      </mesh>
    );
  }

  if (shape === 'ring') {
    // Modern floating glowing LED halo ring
    return (
      <group position={[0, -0.018, 0]}>
        {/* Center decorative cap */}
        <mesh position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.095, 0.075, 0.024, 28]} />
          <meshStandardMaterial
            color={finish.color}
            metalness={finish.metalness}
            roughness={finish.roughness}
          />
        </mesh>
        {/* 3 sleek radial struts holding the LED ring */}
        {[0, 1, 2].map((i) => {
          const a = (i * Math.PI * 2) / 3;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.115, 0.004, Math.sin(a) * 0.115]}
              rotation={[0, -a, 0]}
            >
              <boxGeometry args={[0.12, 0.01, 0.016]} />
              <meshStandardMaterial
                color={finish.color}
                metalness={finish.metalness}
                roughness={finish.roughness}
              />
            </mesh>
          );
        })}
        {/* Outer metal bezel ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
          <torusGeometry args={[0.185, 0.014, 14, 48]} />
          <meshStandardMaterial
            color={finish.color}
            metalness={finish.metalness}
            roughness={finish.roughness}
          />
        </mesh>
        {/* Glowing Frosted LED Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.004, 0]} material={emissiveMat}>
          <torusGeometry args={[0.185, 0.02, 16, 48]} />
        </mesh>
      </group>
    );
  }

  if (shape === 'spotlight') {
    // 3 angled mini spotlight heads radiating outward
    return (
      <group position={[0, -0.012, 0]}>
        <mesh position={[0, 0.005, 0]}>
          <cylinderGeometry args={[0.105, 0.085, 0.028, 24]} />
          <meshStandardMaterial
            color={finish.color}
            metalness={finish.metalness}
            roughness={finish.roughness}
          />
        </mesh>
        {[0, 1, 2].map((i) => {
          const a = (i * Math.PI * 2) / 3 + Math.PI / 6;
          return (
            <group key={i} rotation={[0, a, 0]}>
              {/* Arm */}
              <mesh position={[0.095, -0.015, 0]} rotation={[0, 0, -0.35]}>
                <cylinderGeometry args={[0.009, 0.009, 0.1, 10]} />
                <meshStandardMaterial
                  color={finish.color}
                  metalness={finish.metalness}
                  roughness={finish.roughness}
                />
              </mesh>
              {/* Lamp Bell Shade */}
              <group position={[0.145, -0.055, 0]} rotation={[0, 0, -0.62]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.024, 0.054, 0.08, 20, 1, true]} />
                  <meshStandardMaterial
                    color={finish.color}
                    metalness={finish.metalness}
                    roughness={finish.roughness}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                {/* Glowing LED Bulb inside shade */}
                <mesh position={[0, -0.022, 0]} material={emissiveMat}>
                  <sphereGeometry args={[0.036, 18, 14]} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    );
  }

  if (shape === 'star') {
    // Playful 3D glowing star LED fixture!
    return (
      <group position={[0, -0.02, 0]}>
        <mesh position={[0, 0.012, 0]}>
          <cylinderGeometry args={[0.095, 0.08, 0.02, 24]} />
          <meshStandardMaterial
            color={finish.color}
            metalness={finish.metalness}
            roughness={finish.roughness}
          />
        </mesh>
        <mesh geometry={starGeo} position={[0, -0.012, 0]} material={emissiveMat} />
      </group>
    );
  }

  // Default: Classic frosted glass dome
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <torusGeometry args={[0.112, 0.011, 14, 36]} />
        <meshStandardMaterial
          color={finish.color}
          metalness={finish.metalness}
          roughness={finish.roughness}
        />
      </mesh>
      <mesh position={[0, -0.002, 0]} scale={[1, 0.56, 1]} material={emissiveMat}>
        <sphereGeometry args={[0.11, 36, 22, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

function CenterLogoMedallion({
  lightShape,
  finish,
}: {
  lightShape: LightShape;
  finish: { color: string; metalness: number; roughness: number };
}) {
  const [logoTex, setLogoTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load('/vortice-logo.png', (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      setLogoTex(tex);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      logoTex?.dispose();
    };
  }, [logoTex]);

  const yPos =
    lightShape === 'dome'
      ? -0.072
      : lightShape === 'star'
      ? -0.052
      : lightShape === 'spotlight'
      ? -0.028
      : lightShape === 'ring'
      ? -0.025
      : -0.026;

  const radius = lightShape === 'dome' || lightShape === 'star' ? 0.058 : 0.074;

  return (
    <group position={[0, yPos, 0]}>
      {/* Thin metallic backing disc + bezel */}
      <mesh position={[0, 0.005, 0]}>
        <cylinderGeometry args={[radius + 0.006, radius + 0.006, 0.008, 36]} />
        <meshStandardMaterial
          color={finish.color}
          metalness={finish.metalness}
          roughness={finish.roughness}
        />
      </mesh>
      {/* Crisp circular Vortice logo facing straight down */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[radius, 36]} />
        {logoTex ? (
          <meshStandardMaterial
            key="vortice-logo-loaded"
            map={logoTex}
            emissiveMap={logoTex}
            emissive="#ffffff"
            emissiveIntensity={0.32}
            roughness={0.35}
            metalness={0.05}
            side={THREE.DoubleSide}
          />
        ) : (
          <meshStandardMaterial
            key="vortice-logo-fallback"
            color="#ffffff"
            roughness={0.35}
            side={THREE.DoubleSide}
          />
        )}
      </mesh>
    </group>
  );
}

export function CeilingFan({
  config,
  angularVelocityRef,
  onPullFanChain,
  onPullLightChain,
}: CeilingFanProps) {
  const rotorRef = useRef<THREE.Group>(null);
  const motorAssemblyRef = useRef<THREE.Group>(null);
  const downrodMeshRef = useRef<THREE.Mesh>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);

  const currentDownrodRef = useRef(config.downrodLength);
  const swayMagnitudeRef = useRef(0);
  const liveColorRef = useRef(
    new THREE.Color(config.lightColor === 'rgb' ? '#ff6b6b' : config.lightColor)
  );

  // Shared emissive material updated every frame for all LED light shapes
  const emissiveMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fbfbf8',
        roughness: 0.2,
        metalness: 0.04,
        emissive: new THREE.Color('#fff2cc'),
        emissiveIntensity: 1.15,
      }),
    []
  );

  useEffect(() => {
    return () => {
      emissiveMat.dispose();
    };
  }, [emissiveMat]);

  const finish = useMemo(
    () => BODY_FINISHES.find((f) => f.id === config.bodyFinish) ?? BODY_FINISHES[0],
    [config.bodyFinish]
  );

  const bladeGeo = useMemo(() => createBladeGeometry(config.bladeShape), [config.bladeShape]);

  useEffect(() => {
    return () => {
      bladeGeo.dispose();
    };
  }, [bladeGeo]);

  const bladeAngles = useMemo(() => {
    return Array.from({ length: config.bladeCount }, (_, i) => (i * Math.PI * 2) / config.bladeCount);
  }, [config.bladeCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // 1. Realistic motor spin-up & coast-down inertia
    const targetSpeed = config.power
      ? SPEED_RAD_PER_SEC[config.speed] * (config.direction === 'summer' ? 1 : -1)
      : 0;

    const accelRate = Math.abs(targetSpeed) > Math.abs(angularVelocityRef.current) ? 2.1 : 1.05;
    angularVelocityRef.current = THREE.MathUtils.lerp(
      angularVelocityRef.current,
      targetSpeed,
      1 - Math.exp(-accelRate * dt)
    );

    if (Math.abs(angularVelocityRef.current) < 0.005 && !config.power) {
      angularVelocityRef.current = 0;
    }

    if (rotorRef.current) {
      rotorRef.current.rotation.y += angularVelocityRef.current * dt;
    }

    // 2. Smooth height / downrod interpolation
    currentDownrodRef.current = THREE.MathUtils.lerp(
      currentDownrodRef.current,
      config.downrodLength,
      1 - Math.exp(-9 * dt)
    );
    const rodLen = currentDownrodRef.current;

    if (downrodMeshRef.current) {
      downrodMeshRef.current.scale.y = rodLen;
      downrodMeshRef.current.position.y = -rodLen / 2;
    }

    // 3. Subtle realistic wobble at higher speeds & longer downrods
    const speedNorm = Math.min(Math.abs(angularVelocityRef.current) / 21, 1);
    swayMagnitudeRef.current = speedNorm;

    if (motorAssemblyRef.current) {
      motorAssemblyRef.current.position.y = -rodLen;
      const wobbleAmp = speedNorm * speedNorm * (0.006 + rodLen * 0.014);
      const t = state.clock.elapsedTime;
      motorAssemblyRef.current.rotation.x = Math.sin(t * 7.5) * wobbleAmp;
      motorAssemblyRef.current.rotation.z = Math.cos(t * 7.5) * wobbleAmp;
    }

    // 4. Dynamic LED light color (including smooth RGB rainbow cycle)
    if (config.lightColor === 'rgb') {
      const hue = (state.clock.elapsedTime * 0.14) % 1;
      liveColorRef.current.setHSL(hue, 0.92, 0.62);
    } else {
      liveColorRef.current.set(config.lightColor);
    }

    const isLightActive = config.lightOn && config.lightShape !== 'none';
    const activeIntensity = isLightActive ? config.lightBrightness : 0;

    if (pointLightRef.current) {
      pointLightRef.current.color.copy(liveColorRef.current);
      const multiplier = config.dayMode === 'night' ? 9.5 : 5.0;
      pointLightRef.current.intensity = THREE.MathUtils.lerp(
        pointLightRef.current.intensity,
        activeIntensity * multiplier,
        1 - Math.exp(-12 * dt)
      );
    }

    emissiveMat.emissive.copy(liveColorRef.current);
    emissiveMat.emissiveIntensity = THREE.MathUtils.lerp(
      emissiveMat.emissiveIntensity,
      isLightActive ? 1.2 * config.lightBrightness : 0,
      1 - Math.exp(-12 * dt)
    );
  });

  const isWoodBlade = config.bladeColor === '#c4834e' || config.bladeColor === '#563623';

  return (
    <group position={[0, CEILING_Y, 0]}>
      {/* Ceiling Canopy */}
      <mesh position={[0, -0.025, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.13, 0.11, 0.055, 32]} />
        <meshStandardMaterial
          color={finish.color}
          metalness={finish.metalness}
          roughness={finish.roughness}
        />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <sphereGeometry args={[0.042, 20, 16]} />
        <meshStandardMaterial
          color={finish.color}
          metalness={finish.metalness}
          roughness={finish.roughness}
        />
      </mesh>

      {/* Telescoping Downrod */}
      <mesh
        ref={downrodMeshRef}
        position={[0, -config.downrodLength / 2, 0]}
        scale={[1, config.downrodLength, 1]}
        castShadow
      >
        <cylinderGeometry args={[0.017, 0.017, 1, 20]} />
        <meshStandardMaterial
          color={finish.color}
          metalness={finish.metalness}
          roughness={finish.roughness}
        />
      </mesh>

      {/* Motor Housing + Blades + Light Kit + Pull Chains */}
      <group ref={motorAssemblyRef} position={[0, -config.downrodLength, 0]}>
        <MotorHousing style={config.bodyStyle} finish={finish} />

        {/* Rotating Rotor Group (Blade Irons + Blades) */}
        <group ref={rotorRef} position={[0, -0.068, 0]}>
          {bladeAngles.map((angle, idx) => {
            const color =
              config.bladeColor === 'rainbow'
                ? RAINBOW_BLADE_PALETTE[idx % RAINBOW_BLADE_PALETTE.length]
                : config.bladeColor;

            return (
              <group key={idx} rotation={[0, angle, 0]}>
                <mesh position={[0.19, 0.008, 0]} castShadow>
                  <boxGeometry args={[0.13, 0.012, 0.065]} />
                  <meshStandardMaterial
                    color={finish.color}
                    metalness={finish.metalness}
                    roughness={finish.roughness}
                  />
                </mesh>

                <mesh position={[0.22, -0.008, 0.02]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.01, 10]} />
                  <meshStandardMaterial color={finish.color} metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0.22, -0.008, -0.02]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.01, 10]} />
                  <meshStandardMaterial color={finish.color} metalness={0.85} roughness={0.2} />
                </mesh>

                <mesh
                  geometry={bladeGeo}
                  position={[0.165, 0.0, 0]}
                  rotation={[0.21, 0, 0]}
                  castShadow
                  receiveShadow
                >
                  <meshStandardMaterial
                    color={color}
                    roughness={isWoodBlade ? 0.52 : 0.34}
                    metalness={isWoodBlade ? 0.04 : 0.08}
                  />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* Integrated Customizable LED Light Kit */}
        <group position={[0, -0.145, 0]}>
          <LightFixture shape={config.lightShape} finish={finish} emissiveMat={emissiveMat} />

          {config.showCenterLogo && (
            <CenterLogoMedallion lightShape={config.lightShape} finish={finish} />
          )}

          {/* Real room-illuminating LED PointLight */}
          <pointLight
            ref={pointLightRef}
            position={[0, -0.15, 0]}
            intensity={config.lightOn && config.lightShape !== 'none' ? 5 : 0}
            distance={12}
            decay={1.55}
          />
        </group>

        {/* Two Interactive 3D Pull Chains (optional) */}
        {config.showPullChains && (
          <group position={[0, -0.125, 0]}>
            <PullChain
              xOffset={-0.075}
              length={0.28}
              metalColor={finish.color}
              fobColor="#45a3e5"
              fobType="fan"
              onPull={onPullFanChain}
              swayRef={swayMagnitudeRef}
            />
            <PullChain
              xOffset={0.075}
              length={0.22}
              metalColor={finish.color}
              fobColor="#f6c33b"
              fobType="light"
              onPull={onPullLightChain}
              swayRef={swayMagnitudeRef}
            />
          </group>
        )}
      </group>
    </group>
  );
}
