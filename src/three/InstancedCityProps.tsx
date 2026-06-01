import { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { hashString, COLORS } from '../utils/constants';

interface PropInstance {
  position: THREE.Vector3;
  rotation: number;
  scale: number;
}

const treeGeo = new THREE.ConeGeometry(0.35, 1.2, 6);
const treeTrunkGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.5, 6);
const lampPoleGeo = new THREE.CylinderGeometry(0.03, 0.04, 2.2, 6);
const lampHeadGeo = new THREE.SphereGeometry(0.12, 8, 8);
const carGeo = new THREE.BoxGeometry(0.5, 0.22, 0.9);
const benchGeo = new THREE.BoxGeometry(0.8, 0.25, 0.35);

export function InstancedStreetTrees({ count = 48, isNight }: { count?: number; isNight: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);

  const instances = useMemo(() => {
    const list: PropInstance[] = [];
    for (let i = 0; i < count; i++) {
      const angle = hashString(`tree${i}`) % 360;
      const dist = 8 + (hashString(`td${i}`) % 200) / 10;
      list.push({
        position: new THREE.Vector3(
          Math.cos(angle * 0.017) * dist,
          0.5,
          Math.sin(angle * 0.017) * dist
        ),
        rotation: (hashString(`tr${i}`) % 100) / 50,
        scale: 0.7 + (hashString(`ts${i}`) % 40) / 80,
      });
    }
    return list;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    if (!ref.current || !trunkRef.current) return;
    instances.forEach((inst, i) => {
      dummy.position.copy(inst.position);
      dummy.rotation.set(0, inst.rotation, 0);
      dummy.scale.setScalar(inst.scale);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
      trunkRef.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    trunkRef.current.instanceMatrix.needsUpdate = true;
  }, [instances, dummy]);

  const foliageColor = isNight ? '#1a3d2e' : '#2d6a4f';

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[treeTrunkGeo, undefined, count]}>
        <meshStandardMaterial color="#4a3728" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={ref} args={[treeGeo, undefined, count]} position={[0, 0.85, 0]}>
        <meshStandardMaterial color={foliageColor} roughness={0.85} />
      </instancedMesh>
    </group>
  );
}

export function InstancedStreetLamps({ count = 64, isNight }: { count?: number; isNight: boolean }) {
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);

  const instances = useMemo(() => {
    const list: PropInstance[] = [];
    for (let i = -8; i <= 8; i++) {
      if (list.length >= count) break;
      list.push({
        position: new THREE.Vector3(i * 2.8, 0, 1.4),
        rotation: 0,
        scale: 1,
      });
      list.push({
        position: new THREE.Vector3(1.4, 0, i * 2.8),
        rotation: Math.PI / 2,
        scale: 1,
      });
    }
    return list.slice(0, count);
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    if (!poleRef.current || !headRef.current) return;
    instances.forEach((inst, i) => {
      dummy.position.copy(inst.position);
      dummy.rotation.set(0, inst.rotation, 0);
      dummy.scale.setScalar(inst.scale);
      dummy.updateMatrix();
      poleRef.current!.setMatrixAt(i, dummy.matrix);
      const headPos = inst.position.clone();
      headPos.y = 2.2;
      dummy.position.copy(headPos);
      dummy.updateMatrix();
      headRef.current!.setMatrixAt(i, dummy.matrix);
    });
    poleRef.current.instanceMatrix.needsUpdate = true;
    headRef.current.instanceMatrix.needsUpdate = true;
  }, [instances, dummy]);

  return (
    <group>
      <instancedMesh ref={poleRef} args={[lampPoleGeo, undefined, instances.length]}>
        <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[lampHeadGeo, undefined, instances.length]}>
        <meshStandardMaterial
          color={isNight ? '#fef08a' : '#e5e7eb'}
          emissive={isNight ? '#fbbf24' : '#000000'}
          emissiveIntensity={isNight ? 2.5 : 0}
        />
      </instancedMesh>
    </group>
  );
}

export function InstancedVehicles({ count = 24 }: { count?: number; isNight?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const instances = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      position: new THREE.Vector3(
        (hashString(`car${i}`) % 40 - 20) * 0.9,
        0.12,
        (hashString(`cz${i}`) % 40 - 20) * 0.9
      ),
      rotation: (hashString(`cr${i}`) % 4) * Math.PI / 2,
      scale: 0.85 + (hashString(`cs${i}`) % 30) / 100,
    }));
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colors = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#06b6d4'];

  useLayoutEffect(() => {
    if (!ref.current) return;
    instances.forEach((inst, i) => {
      dummy.position.copy(inst.position);
      dummy.rotation.set(0, inst.rotation, 0);
      dummy.scale.setScalar(inst.scale);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [instances, dummy]);

  const carColor = colors[0];

  return (
    <instancedMesh ref={ref} args={[carGeo, undefined, count]}>
      <meshStandardMaterial color={carColor} metalness={0.6} roughness={0.25} envMapIntensity={1} />
    </instancedMesh>
  );
}

export function CentralPark() {
  return (
    <group position={[0, 0.02, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.8, 32]} />
        <meshStandardMaterial color={COLORS.park} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.15, 0.2, 0.7, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.5} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.5, 12, 12]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.3} roughness={0.1} transparent opacity={0.85} />
      </mesh>
      <InstancedBenches count={6} />
    </group>
  );
}

function InstancedBenches({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    if (!ref.current) return;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 2.2, 0.15, Math.sin(a) * 2.2);
      dummy.rotation.set(0, -a, 0);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [count, dummy]);

  return (
    <instancedMesh ref={ref} args={[benchGeo, undefined, count]}>
      <meshStandardMaterial color="#78716c" roughness={0.7} />
    </instancedMesh>
  );
}

export function TrafficSignals({ isNight }: { isNight: boolean }) {
  const positions: [number, number, number][] = [
    [4, 0, 4], [-4, 0, 4], [4, 0, -4], [-4, 0, -4],
  ];
  return (
    <>
      {positions.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 1.8, 0]}>
            <boxGeometry args={[0.12, 0.5, 0.12]} />
            <meshStandardMaterial color="#1f2937" metalness={0.5} />
          </mesh>
          {['#ef4444', '#fbbf24', '#22c55e'].map((c, j) => (
            <mesh key={j} position={[0, 2.1 - j * 0.18, 0.08]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshStandardMaterial
                color={c}
                emissive={isNight && j === 1 ? c : '#000000'}
                emissiveIntensity={isNight ? 1.5 : 0}
              />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}
