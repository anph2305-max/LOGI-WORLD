import * as THREE from 'three';
import { WORLD_BUILDINGS } from '../data/worldBuildings';
import { CameraPresetId, DistrictSide } from '../types/logistics';

export const DISTRICT_OFFSETS: Record<DistrictSide, [number, number, number]> = {
  export: [0, 0, 0],
  import: [0, 0, -58],
};

export interface CameraLimitsConfig {
  enableDamping: boolean;
  dampingFactor: number;
  rotateSpeed: number;
  zoomSpeed: number;
  panSpeed: number;
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  minAzimuthAngle: number;
  maxAzimuthAngle: number;
  minCameraY: number;
  buildingClearance: number;
  targetBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
  };
}

export const CAMERA_DEFAULTS = {
  fov: 40,
  near: 0.5,
  far: 520,
  // Balanced isometric perspective centered on both Export & Import districts
  target: new THREE.Vector3(6, 0, -30),
  offset: new THREE.Vector3(88, 74, -14),
};

export const CAMERA_LIMITS: CameraLimitsConfig = {
  enableDamping: true,
  dampingFactor: 0.068,
  rotateSpeed: 0.72,
  zoomSpeed: 0.95,
  panSpeed: 0.9,
  minDistance: 11,
  maxDistance: 200,
  minPolarAngle: 0.08, // ~4.6° aerial top-down limit (prevents gimbal flip)
  maxPolarAngle: Math.PI / 2 - 0.11, // ~83.7° low inspection angle (stays above ground)
  minAzimuthAngle: -Infinity, // Full 360-degree horizontal rotation
  maxAzimuthAngle: Infinity,
  minCameraY: 1.8,
  buildingClearance: 1.25,
  targetBounds: {
    minX: -36,
    maxX: 36,
    minY: 0,
    maxY: 6,
    minZ: -86,
    maxZ: 26,
  },
};

export interface CameraPresetConfig {
  id: CameraPresetId;
  target: [number, number, number];
  offset: [number, number, number];
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetConfig> = {
  overview: {
    id: 'overview',
    target: [6, 0, -30],
    offset: [88, 74, -14],
  },
  export: {
    id: 'export',
    target: [1, 0, 2.5],
    offset: [24, 45, 54],
  },
  import: {
    id: 'import',
    target: [1, 0, -55.5],
    offset: [24, 45, 54],
  },
  top: {
    id: 'top',
    target: [0.5, 0, -30],
    offset: [18, 134, 0.5],
  },
  port: {
    id: 'port',
    target: [2.5, 0.8, 12.2],
    offset: [17.5, 13.5, 18.5],
  },
  factory: {
    id: 'factory',
    target: [-18.5, 0.9, -13.5],
    offset: [16, 12.5, 16.5],
  },
  warehouse: {
    id: 'warehouse',
    target: [2.5, 0.8, -14],
    offset: [17, 13, 17],
  },
  transport: {
    id: 'transport',
    target: [-10, 0.6, 2],
    offset: [17, 13, 18],
  },
};

export function getResponsivePresetOffset(
  presetId: CameraPresetId,
  aspect: number
): THREE.Vector3 {
  const preset = CAMERA_PRESETS[presetId];
  const vec = new THREE.Vector3(...preset.offset);
  if (
    presetId === 'overview' ||
    presetId === 'export' ||
    presetId === 'import' ||
    presetId === 'top'
  ) {
    const safeAspect = Math.max(0.75, aspect || 1.6);
    if (safeAspect < 1.62) {
      const scale = THREE.MathUtils.clamp(1.68 / safeAspect, 1, 1.52);
      vec.multiplyScalar(scale);
    }
  }
  return vec;
}

export function clampCameraTarget(target: THREE.Vector3, limits = CAMERA_LIMITS) {
  const b = limits.targetBounds;
  target.x = THREE.MathUtils.clamp(target.x, b.minX, b.maxX);
  target.y = THREE.MathUtils.clamp(target.y, b.minY, b.maxY);
  target.z = THREE.MathUtils.clamp(target.z, b.minZ, b.maxZ);
}

export function enforceCameraClearance(
  cameraPos: THREE.Vector3,
  limits = CAMERA_LIMITS
) {
  if (cameraPos.y < limits.minCameraY) {
    cameraPos.y = limits.minCameraY;
  }

  const margin = limits.buildingClearance;
  const offsets = Object.values(DISTRICT_OFFSETS);
  for (const [ox, oy, oz] of offsets) {
    for (const b of WORLD_BUILDINGS) {
      const halfW = b.size[0] / 2 + margin;
      const halfD = b.size[2] / 2 + margin;
      const topY = b.size[1] + oy + margin;
      const dx = cameraPos.x - (b.position[0] + ox);
      const dz = cameraPos.z - (b.position[2] + oz);

      if (Math.abs(dx) < halfW && Math.abs(dz) < halfD && cameraPos.y < topY) {
        cameraPos.y = topY;
      }
    }
  }
}
