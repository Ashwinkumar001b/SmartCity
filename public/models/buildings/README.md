# Realistic building assets (GLB / GLTF / OBJ)

CodeVerse renders **imported 3D models** — not procedural box geometry.

## Bundled assets (CC0)

`kenney/` — [Kenney City Kit Commercial](https://kenney.nl/assets/city-kit-commercial) (CC0)

- Skyscrapers: `building-skyscraper-a` … `e`
- Office towers: `building-a` … `n`
- Low-rise / LOD: `low-detail-building-*`
- Textures: `kenney/Textures/colormap.png`

## Add premium GLB packs

Drop `.glb` / `.gltf` files here and register them in `src/config/buildingAssets.ts`:

| Source | Notes |
|--------|--------|
| Polygon City Pack | Export GLB, map to catalog `id` |
| KitBash3D | Smart city / metropolis kits |
| Sketchfab | Use CC0 / licensed downloads |
| Synty | Realistic city asset packs |
| Unreal Marketplace | Export to GLB via Blender |

Example catalog entry:

```ts
'glass-tower-01': {
  id: 'glass-tower-01',
  path: '/models/buildings/glass-tower-01.glb',
  style: 'glass-skyscraper',
  baseHeight: 5,
  baseWidth: 1.2,
  credit: 'Your Asset Pack',
},
```

Then add the id to `SKYSCRAPERS` or `THEME_POOL` in the same file.

## PBR at runtime

Materials are upgraded in `src/three/buildings/enhanceBuildingMaterials.ts`:

- Physical glass (clearcoat, reflections, env maps)
- Night window emissive from code health / activity
- Height/width scaling from file metrics
