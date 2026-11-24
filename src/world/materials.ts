import * as THREE from 'three';

export interface WorldMaterials {
  terrainLand: THREE.MeshStandardMaterial;
  terrainSand: THREE.MeshStandardMaterial;
  terrainQuay: THREE.MeshStandardMaterial;
  water: THREE.MeshPhysicalMaterial;
  roadAsphalt: THREE.MeshStandardMaterial;
  roadPad: THREE.MeshStandardMaterial;
  roadMarkings: THREE.MeshStandardMaterial;
  runway: THREE.MeshStandardMaterial;
  railBed: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  steelLight: THREE.MeshStandardMaterial;
  wallOffWhite: THREE.MeshStandardMaterial;
  wallWarmGray: THREE.MeshStandardMaterial;
  wallSlate: THREE.MeshStandardMaterial;
  tealSoft: THREE.MeshStandardMaterial;
  oceanBlue: THREE.MeshStandardMaterial;
  sageGreen: THREE.MeshStandardMaterial;
  cargoOrange: THREE.MeshStandardMaterial;
  amberCrane: THREE.MeshStandardMaterial;
  containerRed: THREE.MeshStandardMaterial;
  containerNavy: THREE.MeshStandardMaterial;
  containerForest: THREE.MeshStandardMaterial;
  containerGray: THREE.MeshStandardMaterial;
  containerWhite: THREE.MeshStandardMaterial;
  glassOffice: THREE.MeshPhysicalMaterial;
  rubberTire: THREE.MeshStandardMaterial;
  woodPallet: THREE.MeshStandardMaterial;
  treeFoliage: THREE.MeshStandardMaterial;
  treeTrunk: THREE.MeshStandardMaterial;
  docFolio: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2B3540';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle asphalt grain
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Crisp edge lines
  ctx.fillStyle = 'rgba(234, 240, 244, 0.55)';
  ctx.fillRect(10, 0, 4, 256);
  ctx.fillRect(242, 0, 4, 256);

  // Center dashed line
  ctx.fillStyle = '#E99A43';
  for (let y = 8; y < 256; y += 42) {
    ctx.fillRect(124, y, 8, 22);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRunwayTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#27313C';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#EAECEF';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(24, 24 + i * 36, 48, 18);
    ctx.fillRect(440, 24 + i * 36, 48, 18);
  }
  ctx.fillStyle = '#E99A43';
  for (let x = 96; x < 416; x += 48) {
    ctx.fillRect(x, 124, 28, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCorrugatedTexture(baseHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(x, 0, 3, 128);
    ctx.fillStyle = 'rgba(255,255,255,0.11)';
    ctx.fillRect(x + 3, 0, 2, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWorldMaterials(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): WorldMaterials {
  const roadTex = createRoadTexture(maxAnisotropy);
  roadTex.repeat.set(1, 7);
  const runwayTex = createRunwayTexture(maxAnisotropy);

  const containerTealTex = createCorrugatedTexture('#168A8A', maxAnisotropy);
  const containerOrangeTex = createCorrugatedTexture('#E99A43', maxAnisotropy);
  const containerBlueTex = createCorrugatedTexture('#285B7F', maxAnisotropy);
  const containerSageTex = createCorrugatedTexture('#3E7B57', maxAnisotropy);
  const containerRedTex = createCorrugatedTexture('#B5443C', maxAnisotropy);
  const containerNavyTex = createCorrugatedTexture('#1D3247', maxAnisotropy);
  const containerForestTex = createCorrugatedTexture('#2E5F44', maxAnisotropy);
  const containerGrayTex = createCorrugatedTexture('#5E6C79', maxAnisotropy);
  const containerWhiteTex = createCorrugatedTexture('#DCE2E7', maxAnisotropy);

  const textures = [
    roadTex,
    runwayTex,
    containerTealTex,
    containerOrangeTex,
    containerBlueTex,
    containerSageTex,
    containerRedTex,
    containerNavyTex,
    containerForestTex,
    containerGrayTex,
    containerWhiteTex,
  ];

  const terrainLand = new THREE.MeshStandardMaterial({
    color: '#B8C9B1',
    roughness: 0.92,
    metalness: 0.0,
  });
  const terrainSand = new THREE.MeshStandardMaterial({
    color: '#CFC5AB',
    roughness: 0.95,
    metalness: 0.0,
  });
  const terrainQuay = new THREE.MeshStandardMaterial({
    color: '#A5B0B8',
    roughness: 0.85,
    metalness: 0.06,
  });
  const water = new THREE.MeshPhysicalMaterial({
    color: '#3B6F85',
    roughness: isSoftwareGl ? 0.34 : 0.18,
    metalness: 0.12,
    transparent: true,
    opacity: 0.92,
    clearcoat: isSoftwareGl ? 0 : 0.65,
    clearcoatRoughness: 0.15,
  });
  const roadAsphalt = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.86,
    metalness: 0.06,
  });
  const roadPad = new THREE.MeshStandardMaterial({
    color: '#2B3540',
    roughness: 0.88,
    metalness: 0.05,
  });
  const roadMarkings = new THREE.MeshStandardMaterial({
    color: '#E99A43',
    roughness: 0.6,
    metalness: 0.05,
  });
  const runway = new THREE.MeshStandardMaterial({
    map: runwayTex,
    roughness: 0.84,
    metalness: 0.08,
  });
  const railBed = new THREE.MeshStandardMaterial({
    color: '#6E6D68',
    roughness: 0.94,
    metalness: 0.05,
  });
  const steelDark = new THREE.MeshStandardMaterial({
    color: '#1E2C3A',
    roughness: 0.42,
    metalness: 0.68,
  });
  const steelLight = new THREE.MeshStandardMaterial({
    color: '#9BA8B4',
    roughness: 0.34,
    metalness: 0.72,
  });
  const wallOffWhite = new THREE.MeshStandardMaterial({
    color: '#EAECEF',
    roughness: 0.76,
    metalness: 0.04,
  });
  const wallWarmGray = new THREE.MeshStandardMaterial({
    color: '#CBD2D8',
    roughness: 0.8,
    metalness: 0.05,
  });
  const wallSlate = new THREE.MeshStandardMaterial({
    color: '#35485A',
    roughness: 0.58,
    metalness: 0.22,
  });
  const tealSoft = new THREE.MeshStandardMaterial({
    map: containerTealTex,
    roughness: 0.52,
    metalness: 0.24,
  });
  const oceanBlue = new THREE.MeshStandardMaterial({
    map: containerBlueTex,
    roughness: 0.5,
    metalness: 0.28,
  });
  const sageGreen = new THREE.MeshStandardMaterial({
    map: containerSageTex,
    roughness: 0.56,
    metalness: 0.22,
  });
  const cargoOrange = new THREE.MeshStandardMaterial({
    map: containerOrangeTex,
    roughness: 0.5,
    metalness: 0.26,
  });
  const amberCrane = new THREE.MeshStandardMaterial({
    color: '#E08C2E',
    roughness: 0.38,
    metalness: 0.45,
  });
  const containerRed = new THREE.MeshStandardMaterial({
    map: containerRedTex,
    roughness: 0.52,
    metalness: 0.24,
  });
  const containerNavy = new THREE.MeshStandardMaterial({
    map: containerNavyTex,
    roughness: 0.5,
    metalness: 0.28,
  });
  const containerForest = new THREE.MeshStandardMaterial({
    map: containerForestTex,
    roughness: 0.54,
    metalness: 0.22,
  });
  const containerGray = new THREE.MeshStandardMaterial({
    map: containerGrayTex,
    roughness: 0.52,
    metalness: 0.3,
  });
  const containerWhite = new THREE.MeshStandardMaterial({
    map: containerWhiteTex,
    roughness: 0.56,
    metalness: 0.16,
  });
  const glassOffice = new THREE.MeshPhysicalMaterial({
    color: '#7CC3CA',
    roughness: 0.12,
    metalness: 0.18,
    transparent: true,
    opacity: isSoftwareGl ? 0.72 : 0.82,
    clearcoat: isSoftwareGl ? 0 : 0.9,
  });
  const rubberTire = new THREE.MeshStandardMaterial({
    color: '#191E24',
    roughness: 0.92,
    metalness: 0.05,
  });
  const woodPallet = new THREE.MeshStandardMaterial({
    color: '#B58952',
    roughness: 0.86,
    metalness: 0.0,
  });
  const treeFoliage = new THREE.MeshStandardMaterial({
    color: '#4F7A54',
    roughness: 0.86,
    metalness: 0.0,
  });
  const treeTrunk = new THREE.MeshStandardMaterial({
    color: '#634E3D',
    roughness: 0.92,
    metalness: 0.0,
  });
  const docFolio = new THREE.MeshStandardMaterial({
    color: '#F8FAFC',
    emissive: '#168A8A',
    emissiveIntensity: 0.18,
    roughness: 0.4,
    metalness: 0.1,
  });

  const allMaterials = [
    terrainLand,
    terrainSand,
    terrainQuay,
    water,
    roadAsphalt,
    roadPad,
    roadMarkings,
    runway,
    railBed,
    steelDark,
    steelLight,
    wallOffWhite,
    wallWarmGray,
    wallSlate,
    tealSoft,
    oceanBlue,
    sageGreen,
    cargoOrange,
    amberCrane,
    containerRed,
    containerNavy,
    containerForest,
    containerGray,
    containerWhite,
    glassOffice,
    rubberTire,
    woodPallet,
    treeFoliage,
    treeTrunk,
    docFolio,
  ];

  return {
    terrainLand,
    terrainSand,
    terrainQuay,
    water,
    roadAsphalt,
    roadPad,
    roadMarkings,
    runway,
    railBed,
    steelDark,
    steelLight,
    wallOffWhite,
    wallWarmGray,
    wallSlate,
    tealSoft,
    oceanBlue,
    sageGreen,
    cargoOrange,
    amberCrane,
    containerRed,
    containerNavy,
    containerForest,
    containerGray,
    containerWhite,
    glassOffice,
    rubberTire,
    woodPallet,
    treeFoliage,
    treeTrunk,
    docFolio,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
