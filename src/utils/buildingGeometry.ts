/** Minimum dimensions for a valid code building mesh */
export const BUILDING_DIM_LIMITS = {
  minHeight: 1.8,
  minWidth: 1.2,
  minDepth: 1,
  maxAspect: 12,
} as const;

export interface BuildingDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface BuildingGeometryValidation {
  valid: boolean;
  reasons: string[];
}

export function validateBuildingDimensions(
  width: number,
  height: number,
  depth: number
): BuildingGeometryValidation {
  const reasons: string[] = [];
  const { minHeight, minWidth, minDepth, maxAspect } = BUILDING_DIM_LIMITS;

  if (!Number.isFinite(width) || !Number.isFinite(height) || !Number.isFinite(depth)) {
    reasons.push('non-finite dimensions');
  }
  if (height < minHeight) reasons.push(`height < ${minHeight}`);
  if (width < minWidth) reasons.push(`width < ${minWidth}`);
  if (depth < minDepth) reasons.push(`depth < ${minDepth}`);
  if (height / Math.max(width, 0.01) > maxAspect) reasons.push('height/width aspect too extreme');
  if (width / Math.max(depth, 0.01) > maxAspect || depth / Math.max(width, 0.01) > maxAspect) {
    reasons.push('footprint aspect too extreme');
  }

  return { valid: reasons.length === 0, reasons };
}

/** Surface inset so window planes never share the same depth as wall faces */
export const WALL_WINDOW_INSET = 0.07;

export function windowZ(depth: number, face: 'front' | 'back'): number {
  return face === 'front' ? depth / 2 + WALL_WINDOW_INSET : -(depth / 2 + WALL_WINDOW_INSET);
}

export function windowX(width: number, face: 'left' | 'right'): number {
  return face === 'right' ? width / 2 + WALL_WINDOW_INSET : -(width / 2 + WALL_WINDOW_INSET);
}
