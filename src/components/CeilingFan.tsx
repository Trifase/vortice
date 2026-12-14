import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BODY_FINISHES,
  CEILING_Y,
  RAINBOW_BLADE_PALETTE,
  SPEED_RAD_PER_SEC,
  type FanConfig,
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
    // Spring physics for pull bounce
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
        {/* Invisible larger hit target so kids can easily tap the pull chain on a tablet */}
        <mesh
          position={[0, -length * 0.55, 0]}
          onPointerDown={handlePointerDown}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <cylinderGeometry args={[0.055, 0.055, length + 0.14, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Beaded chain */}
        {Array.from({ length: beadCount }).map((_, i) => (
          <mesh key={i} position={[0, -i * 0.018 - 0.01, 0]}>
            <sphereGeometry args={[0.0055, 8, 8]} />
            <meshStandardMaterial
              color={metalColor}
              metalness={0.8}
              roughness={0.25}
            />
          </mesh>
        ))}

        {/* Decorative tactile fob at the bottom */}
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
              {/* Small accent ring */}
              <mesh position={[0, 0.022, 0]}>
                <torusGeometry args={[0.016, 0.004, 8, 16]} />
                <meshStandardMaterial color={metalColor} metalness={0.85} roughness={0.2} />
              </mesh>
            </group>
          ) : (
            <group>
              {/* Cute bulb-shaped fob for the light chain */}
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
  const domeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const haloMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const currentDownrodRef = useRef(config.downrodLength);
  const swayMagnitudeRef = useRef(0);
  const liveColorRef = useRef(new THREE.Color(config.lightColor === 'rgb' ? '#ff6b6b' : config.lightColor));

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

    // Spin-up is slightly snappier than coast-down, just like a real AC/DC ceiling fan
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

    const activeIntensity = config.lightOn ? config.lightBrightness : 0;

    if (pointLightRef.current) {
      pointLightRef.current.color.copy(liveColorRef.current);
      // Stronger room wash in night mode so the LED looks magical
      const multiplier = config.dayMode === 'night' ? 9.5 : 5.0;
      pointLightRef.current.intensity = THREE.MathUtils.lerp(
        pointLightRef.current.intensity,
        activeIntensity * multiplier,
        1 - Math.exp(-12 * dt)
      );
    }

    if (domeMatRef.current) {
      domeMatRef.current.emissive.copy(liveColorRef.current);
      domeMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        domeMatRef.current.emissiveIntensity,
        config.lightOn ? 1.15 * config.lightBrightness : 0,
        1 - Math.exp(-12 * dt)
      );
    }

    if (haloMatRef.current) {
      haloMatRef.current.color.copy(liveColorRef.current);
      haloMatRef.current.opacity = THREE.MathUtils.lerp(
        haloMatRef.current.opacity,
        config.lightOn ? (config.dayMode === 'night' ? 0.32 : 0.14) : 0,
        1 - Math.exp(-10 * dt)
      );
    }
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
        {/* Coupling collar */}
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.058, 0.055, 24]} />
          <meshStandardMaterial
            color={finish.color}
            metalness={finish.metalness}
            roughness={finish.roughness}
          />
        </mesh>

        {/* Main Motor Drum */}
        <mesh position={[0, -0.055, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.18, 0.185, 0.11, 36]} />
          <meshStandardMaterial
            color={finish.color}
            metalness={finish.metalness}
            roughness={finish.roughness}
          />
        </mesh>

        {/* Top bevel cap of motor */}
        <mesh position={[0, 0.0, 0]}>
          <cylinderGeometry args={[0.145, 0.18, 0.024, 36]} />
          <meshStandardMaterial
            color={finish.color}
            metalness={finish.metalness}
            roughness={finish.roughness}
          />
        </mesh>

        {/* Decorative dark vent ring */}
        <mesh position={[0, -0.018, 0]}>
          <cylinderGeometry args={[0.182, 0.182, 0.014, 36]} />
          <meshStandardMaterial color="#1a1d24" roughness={0.7} metalness={0.3} />
        </mesh>

        {/* Bottom Switch Housing */}
        <mesh position={[0, -0.125, 0]} castShadow>
          <cylinderGeometry args={[0.155, 0.115, 0.042, 32]} />
          <meshStandardMaterial
            color={finish.color}
            metalness={finish.metalness}
            roughness={finish.roughness}
          />
        </mesh>

        {/* Rotating Rotor Group (Blade Irons + Blades) */}
        <group ref={rotorRef} position={[0, -0.068, 0]}>
          {bladeAngles.map((angle, idx) => {
            const color =
              config.bladeColor === 'rainbow'
                ? RAINBOW_BLADE_PALETTE[idx % RAINBOW_BLADE_PALETTE.length]
                : config.bladeColor;

            return (
              <group key={idx} rotation={[0, angle, 0]}>
                {/* Blade Iron / Bracket */}
                <mesh position={[0.19, 0.008, 0]} castShadow>
                  <boxGeometry args={[0.13, 0.012, 0.065]} />
                  <meshStandardMaterial
                    color={finish.color}
                    metalness={finish.metalness}
                    roughness={finish.roughness}
                  />
                </mesh>

                {/* Cute mounting screws on the underside of the blade */}
                <mesh position={[0.22, -0.008, 0.02]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.01, 10]} />
                  <meshStandardMaterial color={finish.color} metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0.22, -0.008, -0.02]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.01, 10]} />
                  <meshStandardMaterial color={finish.color} metalness={0.85} roughness={0.2} />
                </mesh>

                {/* Pitched 3D Blade (12 degrees pitch for realistic aerodynamics) */}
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

        {/* Integrated Frosted LED Light Kit */}
        <group position={[0, -0.145, 0]}>
          {/* Metal trim ring flush around dome equator */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
            <torusGeometry args={[0.112, 0.011, 14, 36]} />
            <meshStandardMaterial
              color={finish.color}
              metalness={finish.metalness}
              roughness={finish.roughness}
            />
          </mesh>

          {/* Frosted Glass LED Dome */}
          <mesh position={[0, -0.002, 0]} scale={[1, 0.56, 1]}>
            <sphereGeometry args={[0.11, 36, 22, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial
              ref={domeMatRef}
              color="#fbfbf8"
              roughness={0.2}
              metalness={0.04}
              emissive={config.lightColor === 'rgb' ? '#ff6b6b' : config.lightColor}
              emissiveIntensity={config.lightOn ? 1.15 : 0}
            />
          </mesh>

          {/* Subtle inner glow core */}
          <mesh position={[0, -0.025, 0]} scale={[1, 0.5, 1]}>
            <sphereGeometry args={[0.125, 24, 16]} />
            <meshBasicMaterial
              ref={haloMatRef}
              color={config.lightColor === 'rgb' ? '#ff6b6b' : config.lightColor}
              transparent
              opacity={config.lightOn ? 0.14 : 0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Real room-illuminating LED PointLight */}
          <pointLight
            ref={pointLightRef}
            position={[0, -0.15, 0]}
            intensity={config.lightOn ? 5 : 0}
            distance={12}
            decay={1.55}
          />
        </group>

        {/* Two Interactive 3D Pull Chains! */}
        <group position={[0, -0.125, 0]}>
          {/* Fan Speed Chain (Left - Blue/Teal fob) */}
          <PullChain
            xOffset={-0.075}
            length={0.28}
            metalColor={finish.color}
            fobColor="#45a3e5"
            fobType="fan"
            onPull={onPullFanChain}
            swayRef={swayMagnitudeRef}
          />
          {/* Light Toggle Chain (Right - Sunny Yellow bulb fob) */}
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
      </group>
    </group>
  );
}
