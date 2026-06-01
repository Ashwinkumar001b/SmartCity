import * as THREE from 'three';
import type { HealthStatus } from '../../types';

export interface MaterialEnhanceOptions {
  isNight: boolean;
  glowColor: string;
  activityIntensity: number;
  damaged: boolean;
  healthStatus: HealthStatus;
  modelHue?: number;
  districtAccent?: string;
}

function healthGlow(status: HealthStatus, fallback: string): string {
  switch (status) {
    case 'healthy': return '#4ade80';
    case 'warning': return '#fbbf24';
    case 'critical': return '#ef4444';
    case 'ai-generated': return '#a855f7';
    default: return fallback;
  }
}

export function enhanceBuildingMaterials(root: THREE.Object3D, opts: MaterialEnhanceOptions) {
  const accent = new THREE.Color(opts.districtAccent ?? opts.glowColor);
  const healthColor = new THREE.Color(healthGlow(opts.healthStatus, opts.glowColor));
  const glow = healthColor.clone().lerp(accent, 0.35);
  const nightEmissive = opts.isNight ? 0.45 + opts.activityIntensity * 1.4 : 0.08;
  const damageMul = opts.damaged || opts.healthStatus === 'critical' ? 0.3 : 1;
  const hueShift = opts.modelHue ?? 0;

  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const mesh = child;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = true;

    const upgraded = mats.map((mat, mi) => {
      if (!(mat instanceof THREE.MeshStandardMaterial) && !(mat instanceof THREE.MeshPhysicalMaterial)) {
        return mat;
      }

      const m = mat.clone();
      if (hueShift > 0 && m.color) {
        const hsl = { h: 0, s: 0, l: 0 };
        m.color.getHSL(hsl);
        m.color.setHSL((hsl.h + hueShift * 0.12) % 1, Math.min(1, hsl.s * 1.15), hsl.l);
      }

      const isGlass = m.map !== null || m.transparent || mi % 2 === 0;

      if (isGlass) {
        return new THREE.MeshPhysicalMaterial({
          map: m.map,
          color: m.color,
          metalness: 0.92,
          roughness: opts.damaged ? 0.4 : 0.05,
          envMapIntensity: 2.1 * damageMul,
          clearcoat: 0.9,
          clearcoatRoughness: 0.04,
          reflectivity: 1,
          transparent: true,
          opacity: opts.damaged ? 0.35 : 0.88,
          emissive: glow,
          emissiveIntensity: nightEmissive * (opts.healthStatus === 'ai-generated' ? 1.3 : 0.75),
          ior: 1.52,
        });
      }

      m.metalness = Math.min(0.82, (m.metalness ?? 0.25) + 0.4);
      m.roughness = opts.damaged ? 0.82 : Math.max(0.18, (m.roughness ?? 0.5) * 0.75);
      m.envMapIntensity = 1.45 * damageMul;
      if (opts.isNight) {
        m.emissive = glow.clone();
        m.emissiveIntensity = nightEmissive * 0.35;
      }
      if (opts.healthStatus === 'critical') {
        m.emissive = new THREE.Color('#ef4444');
        m.emissiveIntensity = opts.isNight ? 1.2 : 0.25;
      }
      return m;
    });

    mesh.material = upgraded.length === 1 ? upgraded[0] : upgraded;
  });
}

export function fitModelToFootprint(
  root: THREE.Object3D,
  targetHeight: number,
  targetWidth: number,
  def: { baseHeight: number; baseWidth: number }
) {
  root.scale.set(1, 1, 1);
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  if (size.y < 0.001) return;

  const scaleY = targetHeight / def.baseHeight;
  const scaleXZ = targetWidth / def.baseWidth;
  const uniform = Math.min(scaleY, scaleXZ * 1.08);
  root.scale.setScalar(uniform);
  root.updateMatrixWorld(true);

  const fitted = new THREE.Box3().setFromObject(root);
  root.position.y = -fitted.min.y;
}
