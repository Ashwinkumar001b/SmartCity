import * as THREE from 'three';

/** All structural walls — never transparent */
export const OPAQUE_SURFACE = {
  transparent: false,
  opacity: 1,
  depthWrite: true,
} as const;

interface WallProps {
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
  damaged?: boolean;
}

export function WallMaterial({
  color,
  emissive,
  emissiveIntensity = 0,
  metalness = 0.35,
  roughness = 0.45,
  damaged = false,
}: WallProps) {
  return (
    <meshStandardMaterial
      color={damaged ? '#475569' : color}
      roughness={damaged ? 0.75 : roughness}
      metalness={damaged ? 0.1 : metalness}
      emissive={emissive ?? '#000000'}
      emissiveIntensity={emissiveIntensity}
      {...OPAQUE_SURFACE}
    />
  );
}

/** Alias — shell / facade panels (opaque) */
export function ShellMaterial(props: WallProps) {
  return <WallMaterial {...props} />;
}

export function ConcreteMaterial({ color = '#9ca3af', roughness = 0.88 }: { color?: string; roughness?: number }) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={0.06} {...OPAQUE_SURFACE} />;
}

export function SteelMaterial({ color = '#64748b' }: { color?: string }) {
  return <meshStandardMaterial color={color} roughness={0.28} metalness={0.82} {...OPAQUE_SURFACE} />;
}

interface WindowGlassProps {
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  envMapIntensity?: number;
  damaged?: boolean;
}

/** Only for window panes — slight transparency, reflective */
export function WindowGlassMaterial({
  color,
  emissive,
  emissiveIntensity = 0,
  opacity = 0.9,
  envMapIntensity = 1,
  damaged = false,
}: WindowGlassProps) {
  const o = damaged ? 0.85 : Math.min(0.95, Math.max(0.85, opacity));
  return (
    <meshStandardMaterial
      color={damaged ? '#64748b' : color}
      roughness={0.08}
      metalness={0.65}
      emissive={emissive ?? color}
      emissiveIntensity={emissiveIntensity * 0.35}
      envMapIntensity={envMapIntensity}
      transparent
      opacity={o}
      depthWrite={true}
      polygonOffset
      polygonOffsetFactor={-1}
      polygonOffsetUnits={-1}
      side={THREE.FrontSide}
    />
  );
}

/**
 * Legacy name — opaque reflective glazing panels (not see-through).
 * Use WindowGlassMaterial only for actual window quads.
 */
export function GlassMaterial({
  color,
  emissive,
  emissiveIntensity = 0,
  envMapIntensity = 0.85,
  damaged = false,
}: Omit<WindowGlassProps, 'opacity'> & { opacity?: number }) {
  return (
    <meshStandardMaterial
      color={damaged ? '#64748b' : color}
      roughness={0.14}
      metalness={0.58}
      emissive={emissive ?? color}
      emissiveIntensity={damaged ? emissiveIntensity * 0.15 : emissiveIntensity * 0.2}
      envMapIntensity={envMapIntensity}
      {...OPAQUE_SURFACE}
    />
  );
}

export function EmissiveScreenMaterial({ color, intensity }: { color: string; intensity: number }) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={intensity}
      roughness={0.25}
      metalness={0.2}
      {...OPAQUE_SURFACE}
    />
  );
}

export function createFacadeTexture(
  cols: number,
  rows: number,
  glow: string,
  seed: number,
  isNight: boolean,
  litRatio = 0.62
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const w = cols * 16;
  const h = rows * 24;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, w, h);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = isNight && ((seed + r * 11 + c * 17) % 100) / 100 < litRatio;
      const x = c * 16 + 2;
      const y = r * 24 + 4;
      ctx.fillStyle = lit ? glow : isNight ? '#1e293b' : '#94a3b8';
      ctx.fillRect(x, y, 12, 18);
      ctx.strokeStyle = 'rgba(15,23,42,0.35)';
      ctx.strokeRect(x, y, 12, 18);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
