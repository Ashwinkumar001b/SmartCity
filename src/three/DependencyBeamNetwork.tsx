import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface DependencyBeam {
  start: [number, number, number];
  end: [number, number, number];
  isCircular: boolean;
  strength: number;
}

function EnergyBeam({ beam, glowing }: { beam: DependencyBeam; glowing: boolean }) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const { curve, length } = useMemo(() => {
    const s = new THREE.Vector3(beam.start[0], beam.start[1] + 0.5, beam.start[2]);
    const e = new THREE.Vector3(beam.end[0], beam.end[1] + 0.5, beam.end[2]);
    const len = s.distanceTo(e);
    const lift = Math.max(2, len * 0.08);
    const midPt = s.clone().add(e).multiplyScalar(0.5);
    midPt.y += lift;
    const curve3 = new THREE.QuadraticBezierCurve3(s, midPt, e);
    return { curve: curve3, length: len };
  }, [beam]);

  const particlePositions = useMemo(() => {
    const count = 6 + Math.floor(beam.strength * 2);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const p = curve.getPoint(t);
      arr[i * 3] = p.x;
      arr[i * 3 + 1] = p.y;
      arr[i * 3 + 2] = p.z;
    }
    return arr;
  }, [curve, beam.strength]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current && glowing) {
      matRef.current.emissiveIntensity = 0.45 + Math.sin(t * 3 + beam.strength) * 0.15;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.2;
    }
  });

  if (length < 1.2) return null;

  const accent = beam.isCircular ? '#f43f5e' : '#38bdf8';
  const tubeR = 0.06 + beam.strength * 0.04;

  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 24, tubeR, 8, false]} />
        <meshStandardMaterial
          ref={matRef}
          color={beam.isCircular ? '#450a0a' : '#0c4a6e'}
          emissive={accent}
          emissiveIntensity={glowing ? 0.5 : 0.15}
          metalness={0.35}
          roughness={0.35}
          transparent={false}
        />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 24, tubeR * 0.45, 6, false]} />
        <meshStandardMaterial color="#ecfeff" emissive={accent} emissiveIntensity={glowing ? 0.9 : 0.25} />
      </mesh>
      {glowing && (
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={particlePositions.length / 3} array={particlePositions} itemSize={3} />
          </bufferGeometry>
          <pointsMaterial size={0.12} color={accent} transparent opacity={0.75} sizeAttenuation depthWrite={false} />
        </points>
      )}
    </group>
  );
}

export function DependencyBeamNetwork({
  beams,
  glowing = true,
}: {
  beams: DependencyBeam[];
  glowing?: boolean;
}) {
  return (
    <group>
      {beams.map((b, i) => (
        <EnergyBeam key={i} beam={b} glowing={glowing} />
      ))}
    </group>
  );
}
