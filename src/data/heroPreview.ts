/** Decorative landing-page heights only — not tied to app source files. */
export function getHeroBuildingHeight(_fileId: string): number {
  return 5 + ((_fileId.length * 7) % 12);
}
