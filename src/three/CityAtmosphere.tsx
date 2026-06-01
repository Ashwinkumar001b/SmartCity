import { useMemo } from 'react';
import { Sky, Cloud, Stars } from '@react-three/drei';
import { COLORS } from '../utils/constants';

interface CityAtmosphereProps {
  isNight: boolean;
  autoCycle?: boolean;
}

export function CityAtmosphere({ isNight }: CityAtmosphereProps) {
  const bgColor = useMemo(
    () => (isNight ? COLORS.skyNight : '#87b8f0'),
    [isNight]
  );
  const fogColor = useMemo(
    () => (isNight ? '#0f172a' : '#b8d4f0'),
    [isNight]
  );

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[fogColor, isNight ? 22 : 32, isNight ? 72 : 88]} />

      <Sky
        distance={450000}
        sunPosition={isNight ? [0.2, 0.05, -0.3] : [1, 0.45, 0.2]}
        inclination={0.49}
        azimuth={0.25}
        mieCoefficient={0.004}
        rayleigh={isNight ? 0.12 : 0.85}
        turbidity={isNight ? 2 : 4}
      />

      {isNight && (
        <Stars radius={120} depth={40} count={3000} factor={3} saturation={0.2} fade speed={0.5} />
      )}

      <Cloud
        position={[0, 28, -60]}
        opacity={isNight ? 0.08 : 0.35}
        speed={0.08}
        segments={24}
        bounds={[80, 4, 20]}
        volume={14}
        color={isNight ? '#334155' : '#ffffff'}
      />
      <Cloud
        position={[-40, 24, -50]}
        opacity={isNight ? 0.06 : 0.28}
        speed={0.06}
        segments={20}
        bounds={[50, 3, 16]}
        volume={10}
        color="#f8fafc"
      />
    </>
  );
}

export function CityLighting({ isNight }: { isNight: boolean }) {
  return (
    <>
      <ambientLight intensity={isNight ? 0.4 : 0.58} color={isNight ? '#a5b4fc' : '#fff7ed'} />
      <directionalLight
        position={isNight ? [12, 18, 10] : [20, 28, 14]}
        intensity={isNight ? 0.95 : 1.45}
        color={isNight ? '#cbd5e1' : '#fff7ed'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={80}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
      />
      <hemisphereLight
        args={[isNight ? '#1e293b' : '#87ceeb', isNight ? '#0f172a' : '#4a5d4a', 0.45]}
      />
    </>
  );
}
