import type { ArchitectureType } from '../../utils/buildingVariants';
import type { ArchetypeProps } from '../metropolis/archetypes';
import type { DistrictTheme } from '../../utils/districtThemes';
import type { BuildingSilhouette } from '../../utils/buildingVariety';
import type { BuildingDetail } from '../../utils/cityPerformance';
import type { SkylineTier } from '../../utils/worldGeneration';
import type { CodeFile } from '../../types';
import { DistrictSilhouetteMesh } from './districtArchetypes';
import { LandmarkCrownMesh } from './modernArchetypes';
import { BuildingRooftopDetail, pickRoofStyle } from './buildingRooftopDetail';
import { BuildingFacadeTrim } from './buildingFacadeTrim';
import { healthAccentColor } from './buildingFacadeTrim';

export function DistrictArchitectureMesh(
  props: ArchetypeProps & {
    architecture: ArchitectureType;
    isKeyLandmark?: boolean;
    silhouette?: BuildingSilhouette;
    districtTheme?: DistrictTheme;
    detail?: BuildingDetail;
    castShadow?: boolean;
    skylineTier?: SkylineTier;
    file?: CodeFile;
  }
) {
  const tier = props.skylineTier ?? 'medium';
  const showDetail = props.detail === 'full';
  const showRooftop =
    showDetail &&
    (props.isKeyLandmark ||
      props.landmark ||
      tier === 'tower' ||
      tier === 'anchor' ||
      tier === 'medium');
  const roofStyle = pickRoofStyle(props.seed, tier);
  const accent = props.file ? healthAccentColor(props.file) : props.glow;

  return (
    <group>
      <DistrictSilhouetteMesh
        {...props}
        silhouette={props.silhouette ?? 'rounded-tower'}
        districtTheme={props.districtTheme ?? 'components'}
      />
      {showDetail && (
        <BuildingFacadeTrim
          width={props.width}
          height={props.height}
          depth={props.depth}
          accent={accent}
          isNight={props.isNight}
          complexity={props.file?.complexity ?? 20}
        />
      )}
      {showRooftop && (
        <BuildingRooftopDetail
          width={props.width}
          height={props.height}
          depth={props.depth}
          y={props.height}
          glow={props.glow}
          trim={props.trim}
          seed={props.seed}
          isNight={props.isNight}
          districtTheme={props.districtTheme ?? 'components'}
          roofStyle={roofStyle}
          skylineTier={tier}
        />
      )}
      {props.isKeyLandmark && <LandmarkCrownMesh {...props} />}
    </group>
  );
}
