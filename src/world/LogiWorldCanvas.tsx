import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BUILDING_MAP,
  WORLD_BUILDINGS,
  buildRouteSegments,
} from '../data/worldBuildings';
import { INCOTERMS_DATA } from '../data/incotermsData';
import { useLogiStore } from '../store/useLogiStore';
import { getBuildingDistrict, getBuildingName, getBuildingShort, useI18n } from '../i18n/translations';
import { BuildingId, DistrictSide, RouteSegment } from '../types/logistics';
import { BuiltBuilding, createBuildingMesh } from './buildingMeshes';
import {
  CAMERA_DEFAULTS,
  CAMERA_LIMITS,
  CAMERA_PRESETS,
  DISTRICT_OFFSETS,
  clampCameraTarget,
  enforceCameraClearance,
  getResponsivePresetOffset,
} from './cameraConfig';
import { createWorldMaterials } from './materials';
import { createVehicleMesh } from './vehicleMeshes';
import { getSegmentCarbonIntensity } from '../data/greenLogisticsData';

// Pre-allocated math helpers at module scope (zero GC in render loop)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vPos = new THREE.Vector3();
const _vTan = new THREE.Vector3();
const _vLook = new THREE.Vector3();
const _vPrevT = new THREE.Vector3();
const _vOffset = new THREE.Vector3();
const _sphCurr = new THREE.Spherical();
const _sphGoal = new THREE.Spherical();
const _proj = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function dampYaw(
  obj: THREE.Object3D,
  dirX: number,
  dirZ: number,
  lambda: number,
  dt: number,
  snap = false
) {
  if (Math.hypot(dirX, dirZ) < 0.0001) return;
  const targetYaw = Math.atan2(dirX, dirZ);
  if (snap) {
    obj.rotation.y = targetYaw;
    return;
  }
  const diff = Math.atan2(
    Math.sin(targetYaw - obj.rotation.y),
    Math.cos(targetYaw - obj.rotation.y)
  );
  obj.rotation.y += diff * (1 - Math.exp(-lambda * dt));
}

function samplePolyline(
  pts: [number, number, number][],
  t: number,
  outPos: THREE.Vector3,
  outTan: THREE.Vector3
) {
  if (pts.length < 2) {
    outPos.set(pts[0][0], pts[0][1], pts[0][2]);
    outTan.set(0, 0, 1);
    return;
  }
  const clamped = Math.max(0, Math.min(1, t));
  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    _vA.set(pts[i][0], pts[i][1], pts[i][2]);
    _vB.set(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
    const len = _vA.distanceTo(_vB);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen < 0.0001) {
    outPos.set(pts[0][0], pts[0][1], pts[0][2]);
    outTan.set(0, 0, 1);
    return;
  }
  let targetDist = clamped * totalLen;
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    if (targetDist <= len || i === segLens.length - 1) {
      const localT = len > 0.0001 ? Math.min(1, targetDist / len) : 0;
      _vA.set(pts[i][0], pts[i][1], pts[i][2]);
      _vB.set(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
      outPos.copy(_vA).lerp(_vB, localT);
      if (_vB.distanceToSquared(_vA) > 1e-6) {
        outTan.copy(_vB).sub(_vA).normalize();
      } else {
        outTan.set(0, 0, 1);
      }
      return;
    }
    targetDist -= len;
  }
}

export const LogiWorldCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelContainerRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const docMarkerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const districtLabelRefs = useRef<Record<DistrictSide, HTMLButtonElement | null>>({
    export: null,
    import: null,
  });
  const shipmentMarkerRef = useRef<HTMLButtonElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const selectedBuildingId = useLogiStore((s) => s.selectedBuildingId);
  const selectedDistrict = useLogiStore((s) => s.selectedDistrict);
  const hoveredBuildingId = useLogiStore((s) => s.hoveredBuildingId);
  const hoveredDistrict = useLogiStore((s) => s.hoveredDistrict);
  const shipmentInspectorOpen = useLogiStore((s) => s.shipmentInspectorOpen);
  const setShipmentInspectorOpen = useLogiStore((s) => s.setShipmentInspectorOpen);
  const activeLayers = useLogiStore((s) => s.activeLayers);
  const selectBuilding = useLogiStore((s) => s.selectBuilding);
  const focusCameraOnBuilding = useLogiStore((s) => s.focusCameraOnBuilding);
  const applyCameraPreset = useLogiStore((s) => s.applyCameraPreset);
  const activeCameraPreset = useLogiStore((s) => s.activeCameraPreset);
  const worldSearchQuery = useLogiStore((s) => s.worldSearchQuery);
  const themeMode = useLogiStore((s) => s.themeMode);
  const { language, t } = useI18n();

  const activeShipment = useLogiStore((s) =>
    s.shipments.find((sh) => sh.id === s.activeShipmentId)
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const mountEl = container;
    let cleanup: (() => void) | undefined;

    try {
      setWebglError(null);

      // 1. Software WebGL detection
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.setSize(
      Math.max(1, container.clientWidth),
      Math.max(1, container.clientHeight),
      false
    );
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // 3. Scene & Studio Environment
    const scene = new THREE.Scene();
    const bgColor = new THREE.Color('#CBE0E6');
    scene.background = bgColor;
    scene.fog = new THREE.Fog('#CBE0E6', 165, 340);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    pmremGenerator.dispose();

    // 4. Three-Point Lighting Rig (covers both Export & Import districts)
    const hemi = new THREE.HemisphereLight('#EAF6F8', '#8FA18E', 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF7EA', 1.48);
    keyLight.position.set(42, 62, 16);
    keyLight.target.position.set(0.5, 0, -30);
    scene.add(keyLight.target);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.left = -65;
      keyLight.shadow.camera.right = 65;
      keyLight.shadow.camera.top = 70;
      keyLight.shadow.camera.bottom = -70;
      keyLight.shadow.camera.near = 5;
      keyLight.shadow.camera.far = 200;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#86C5D0', 0.45);
    rimLight.position.set(-38, 24, -68);
    scene.add(rimLight);

    // 5. True 3D Perspective Camera & Full 360-Degree OrbitControls
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(
      CAMERA_DEFAULTS.fov,
      aspect,
      CAMERA_DEFAULTS.near,
      CAMERA_DEFAULTS.far
    );
    camera.position
      .copy(CAMERA_DEFAULTS.target)
      .add(getResponsivePresetOffset('overview', aspect));
    camera.lookAt(CAMERA_DEFAULTS.target);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(CAMERA_DEFAULTS.target);
    controls.enableDamping = !isSoftwareGl && CAMERA_LIMITS.enableDamping;
    controls.dampingFactor = CAMERA_LIMITS.dampingFactor;
    controls.enableRotate = true;
    controls.rotateSpeed = CAMERA_LIMITS.rotateSpeed;
    controls.enableZoom = true;
    controls.zoomSpeed = CAMERA_LIMITS.zoomSpeed;
    controls.enablePan = true;
    controls.panSpeed = CAMERA_LIMITS.panSpeed;
    controls.screenSpacePanning = false;
    controls.minDistance = CAMERA_LIMITS.minDistance;
    controls.maxDistance = CAMERA_LIMITS.maxDistance;
    controls.minPolarAngle = CAMERA_LIMITS.minPolarAngle;
    controls.maxPolarAngle = CAMERA_LIMITS.maxPolarAngle;
    controls.minAzimuthAngle = CAMERA_LIMITS.minAzimuthAngle;
    controls.maxAzimuthAngle = CAMERA_LIMITS.maxAzimuthAngle;
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    };
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.update();

    let cameraTargetGoal: THREE.Vector3 | null = null;
    let cameraOffsetGoal: THREE.Vector3 | null = null;
    let distanceGoal: number | null = null;
    let activeInputMode: 'orbit' | 'pan' | 'zoom' | null = null;
    let isControlsActive = false;
    let lastTelemetrySent = 0;
    let lastReportedAz = 45;
    let lastReportedEl = 28;
    let wheelTimer: number | null = null;

    const pushTelemetry = (force = false) => {
      const now = performance.now();
      const az = Math.round(THREE.MathUtils.radToDeg(controls.getAzimuthalAngle()));
      const el = Math.round(90 - THREE.MathUtils.radToDeg(controls.getPolarAngle()));
      const dist = Math.round(camera.position.distanceTo(controls.target));
      if (
        !force &&
        now - lastTelemetrySent < 85 &&
        Math.abs(az - lastReportedAz) < 2 &&
        Math.abs(el - lastReportedEl) < 2
      ) {
        return;
      }
      lastTelemetrySent = now;
      lastReportedAz = az;
      lastReportedEl = el;
      useLogiStore.getState().setCameraTelemetry({
        azimuthDeg: ((az % 360) + 360) % 360,
        elevationDeg: el,
        distance: dist,
        isInteracting: isControlsActive,
        mode: activeInputMode,
      });
    };

    controls.addEventListener('start', () => {
      isControlsActive = true;
      cameraTargetGoal = null;
      cameraOffsetGoal = null;
      distanceGoal = null;
      const st = useLogiStore.getState();
      if (st.activeCameraPreset !== null) {
        st.setActiveCameraPreset(null);
      }
      if (!st.cameraHintDismissed) {
        st.dismissCameraHint();
      }
      // Allow rotating/zooming while tracking; only exit tracking if user explicitly pans away
      if (activeInputMode === 'pan' && st.followActiveCargo) {
        st.setFollowActiveCargo(false);
      }
      pushTelemetry(true);
    });

    controls.addEventListener('change', () => {
      if (isControlsActive) {
        pushTelemetry(false);
      }
    });

    controls.addEventListener('end', () => {
      isControlsActive = false;
      activeInputMode = null;
      pushTelemetry(true);
    });

    // 6. Materials & Shared Ocean Expanse
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const mats = createWorldMaterials(maxAniso, isSoftwareGl);

    // Ocean expanse extending cleanly beneath & beyond both Export & Import districts
    const oceanMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(420, 480),
      mats.water
    );
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.set(0.5, -0.25, -30);
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);

    const intersections: [number, number][] = [
      [-16, -16], [-8, -16], [2, -16], [13, -16],
      [-16, -8], [-8, -8], [2, -8], [13, -8],
      [-16, -2], [-8, -2], [2, -2], [13, -2],
      [-8, 4], [2, 4], [-8, 10], [2, 10], [22, 10],
    ];

    const treeCoords: [number, number][] = [
      [-28, -20], [-21, -20], [-12, -20], [-1, -20], [9, -20], [17, -19],
      [-28, -10], [-28, -2], [-27, 8], [-22, 11], [-14, 11],
      [18, -14], [27, -14], [27, -5], [27, 9], [16, 13], [27, 15],
      [-12, -5], [6, -9], [-2, -9], [13, -6], [14, 8],
    ];

    const ambientLoop: [number, number, number][] = [
      [-8, 0.1, -16],
      [13, 0.1, -16],
      [13, 0.1, -2],
      [-8, 0.1, -2],
      [-8, 0.1, -16],
    ];

    const railLoop: [number, number, number][] = [
      [-23, 0.14, 5],
      [-4, 0.14, 5],
      [-4, 0.14, 10],
      [3, 0.14, 10],
      [-4, 0.14, 10],
      [-4, 0.14, 5],
      [-23, 0.14, 5],
    ];

    const docHubIds: BuildingId[] = [
      'freight_forwarder',
      'bank',
      'insurance',
      'customs',
      'seaport',
      'airport',
    ];

    interface DistrictInstance {
      side: DistrictSide;
      group: THREE.Group;
      offset: [number, number, number];
      builtBuildings: Map<BuildingId, BuiltBuilding>;
      docTokens: { mesh: THREE.Group; basePos: [number, number, number]; offset: number }[];
      ambientTruck: THREE.Group;
      ambientTrain: THREE.Group;
    }

    const colliders: THREE.Object3D[] = [];

    // Reusable District Builder: builds an identical logistics district under a parent group offset
    function createLogisticsDistrict(
      side: DistrictSide,
      offset: [number, number, number]
    ): DistrictInstance {
      const districtGroup = new THREE.Group();
      districtGroup.name = `district_${side}`;
      districtGroup.position.set(offset[0], offset[1], offset[2]);
      scene.add(districtGroup);

      // Main mainland logistics island
      const mainland = new THREE.Mesh(
        new THREE.BoxGeometry(46, 0.8, 38),
        mats.terrainLand
      );
      mainland.position.set(-7, -0.35, -3);
      mainland.receiveShadow = true;
      districtGroup.add(mainland);

      // Destination peninsula (East)
      const eastLand = new THREE.Mesh(
        new THREE.BoxGeometry(18, 0.8, 36),
        mats.terrainLand
      );
      eastLand.position.set(22, -0.35, 0);
      eastLand.receiveShadow = true;
      districtGroup.add(eastLand);

      // Bridge connecting West/North mainland to East Peninsula
      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.45, 4.2),
        mats.terrainQuay
      );
      bridge.position.set(14.5, 0.02, -9);
      bridge.receiveShadow = true;
      bridge.castShadow = true;
      districtGroup.add(bridge);

      // Harbor Port Quay Apron (South)
      const portQuay = new THREE.Mesh(
        new THREE.BoxGeometry(24, 0.85, 10),
        mats.terrainQuay
      );
      portQuay.position.set(2, -0.3, 12);
      portQuay.receiveShadow = true;
      districtGroup.add(portQuay);

      // Airport Runway & Apron
      const runwayMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 4.2),
        mats.runway
      );
      runwayMesh.rotation.x = -Math.PI / 2;
      runwayMesh.position.set(21, 0.07, 4.8);
      runwayMesh.receiveShadow = true;
      districtGroup.add(runwayMesh);

      // Sand coastline borders for miniature island feel
      const mainlandTrim = new THREE.Mesh(
        new THREE.BoxGeometry(47.6, 0.42, 39.6),
        mats.terrainSand
      );
      mainlandTrim.position.set(-7, -0.34, -3);
      mainlandTrim.receiveShadow = true;
      districtGroup.add(mainlandTrim);

      const eastTrim = new THREE.Mesh(
        new THREE.BoxGeometry(19.6, 0.42, 37.6),
        mats.terrainSand
      );
      eastTrim.position.set(22, -0.34, 0);
      eastTrim.receiveShadow = true;
      districtGroup.add(eastTrim);

      // Road Network (offset +0.075 on Y to avoid Z-fighting)
      const addRoad = (x1: number, z1: number, x2: number, z2: number, width = 1.5) => {
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        if (len < 0.1) return;
        const road = new THREE.Mesh(
          new THREE.PlaneGeometry(width, len),
          mats.roadAsphalt
        );
        road.rotation.x = -Math.PI / 2;
        road.rotation.z = Math.atan2(dx, dz);
        road.position.set((x1 + x2) / 2, 0.075, (z1 + z2) / 2);
        road.receiveShadow = true;
        districtGroup.add(road);
      };

      addRoad(-25, -16, 23, -16, 1.65);
      addRoad(-25, -8, 14, -8, 1.55);
      addRoad(-18, -2, 18, -2, 1.65);
      addRoad(-18, 4, 18, 4, 1.65);
      addRoad(-8, 10, 22, 10, 1.65);
      addRoad(-16, -16, -16, 5, 1.55);
      addRoad(-8, -16, -8, 10, 1.65);
      addRoad(2, -16, 2, 12, 1.65);
      addRoad(13, -16, 13, 0, 1.55);
      addRoad(22, -14, 22, 13, 1.65);

      for (const [ix, iz] of intersections) {
        const pad = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), mats.roadPad);
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(ix, 0.078, iz);
        pad.receiveShadow = true;
        districtGroup.add(pad);
      }

      // Railway tracks with ballast bed, twin steel rails, and instanced sleepers
      const sleeperCoords: { x: number; z: number; rotY: number }[] = [];
      const addRail = (x1: number, z1: number, x2: number, z2: number) => {
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        const angle = Math.atan2(dx, dz);
        const bed = new THREE.Mesh(
          new THREE.BoxGeometry(1.35, 0.08, len),
          mats.railBed
        );
        bed.position.set((x1 + x2) / 2, 0.08, (z1 + z2) / 2);
        bed.rotation.y = angle;
        bed.receiveShadow = true;
        districtGroup.add(bed);

        for (const railOffset of [-0.36, 0.36]) {
          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.09, len),
            mats.steelLight
          );
          const nx = Math.cos(angle) * railOffset;
          const nz = -Math.sin(angle) * railOffset;
          rail.position.set((x1 + x2) / 2 + nx, 0.145, (z1 + z2) / 2 + nz);
          rail.rotation.y = angle;
          districtGroup.add(rail);
        }

        const steps = Math.floor(len / 0.55);
        for (let s = 0; s <= steps; s++) {
          const t = steps > 0 ? s / steps : 0;
          sleeperCoords.push({
            x: x1 + dx * t,
            z: z1 + dz * t,
            rotY: angle,
          });
        }
      };
      addRail(-24, 5, -4, 5);
      addRail(-4, 5, -4, 10);
      addRail(-4, 10, 4, 10);

      if (sleeperCoords.length > 0) {
        const sleeperGeo = new THREE.BoxGeometry(1.05, 0.05, 0.18);
        const sleeperInst = new THREE.InstancedMesh(
          sleeperGeo,
          mats.steelDark,
          sleeperCoords.length
        );
        sleeperInst.receiveShadow = true;
        sleeperCoords.forEach((sc, idx) => {
          _dummy.position.set(sc.x, 0.125, sc.z);
          _dummy.rotation.set(0, sc.rotY, 0);
          _dummy.scale.set(1, 1, 1);
          _dummy.updateMatrix();
          sleeperInst.setMatrixAt(idx, _dummy.matrix);
        });
        sleeperInst.computeBoundingSphere();
        districtGroup.add(sleeperInst);
      }

      // Instanced Trees
      const trunkGeo = new THREE.CylinderGeometry(0.14, 0.2, 0.9, 6);
      trunkGeo.translate(0, 0.45, 0);
      const crownGeo = new THREE.ConeGeometry(0.68, 1.5, 7);
      crownGeo.translate(0, 1.45, 0);
      const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.treeTrunk, treeCoords.length);
      const crownInst = new THREE.InstancedMesh(crownGeo, mats.treeFoliage, treeCoords.length);
      trunkInst.castShadow = !isSoftwareGl;
      crownInst.castShadow = !isSoftwareGl;
      const tintColor = new THREE.Color();
      treeCoords.forEach(([tx, tz], i) => {
        const sc = 0.85 + ((i * 37) % 30) / 100;
        _dummy.position.set(tx, 0.05, tz);
        _dummy.rotation.set(0, (i * 1.1) % Math.PI, 0);
        _dummy.scale.set(sc, sc, sc);
        _dummy.updateMatrix();
        trunkInst.setMatrixAt(i, _dummy.matrix);
        crownInst.setMatrixAt(i, _dummy.matrix);
        tintColor.setHSL(0.28 + ((i % 5) - 2) * 0.015, 0.28, 0.62 + (i % 3) * 0.04);
        crownInst.setColorAt(i, tintColor);
      });
      trunkInst.computeBoundingSphere();
      crownInst.computeBoundingSphere();
      districtGroup.add(trunkInst);
      districtGroup.add(crownInst);

      // Build All 17 Interactive Logistics Buildings with scoped districtSide metadata
      const builtBuildings = new Map<BuildingId, BuiltBuilding>();
      for (const b of WORLD_BUILDINGS) {
        const built = createBuildingMesh(b, mats);
        built.collider.userData.districtSide = side;
        districtGroup.add(built.group);
        builtBuildings.set(b.id, built);
        colliders.push(built.collider);
      }

      // Ambient Land & Rail Traffic Vehicles (ships are strictly driven by real shipment routes)
      const ambientTruck = createVehicleMesh('container_truck', mats, 'orange');
      ambientTruck.scale.setScalar(0.8);
      districtGroup.add(ambientTruck);

      const ambientTrain = createVehicleMesh('container_train', mats);
      ambientTrain.scale.setScalar(0.72);
      districtGroup.add(ambientTrain);

      // Floating Document Folio Tokens
      const docTokens: { mesh: THREE.Group; basePos: [number, number, number]; offset: number }[] = [];
      docHubIds.forEach((bId, idx) => {
        const b = BUILDING_MAP[bId];
        const token = new THREE.Group();
        const page = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.96, 0.1), mats.docFolio);
        const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), mats.amberCrane);
        seal.rotation.x = Math.PI / 2;
        seal.position.set(0.18, -0.22, 0.04);
        token.add(page, seal);
        token.position.set(b.position[0] + 1.5, b.size[1] + 1.35, b.position[2] - 1.2);
        districtGroup.add(token);
        docTokens.push({
          mesh: token,
          basePos: [b.position[0] + 1.5, b.size[1] + 1.35, b.position[2] - 1.2],
          offset: idx * 0.8,
        });
      });

      return {
        side,
        group: districtGroup,
        offset,
        builtBuildings,
        docTokens,
        ambientTruck,
        ambientTrain,
      };
    }

    // Instantiate both identical districts: Export at [0,0,0] and Import at [78,0,0]
    const districts: DistrictInstance[] = [
      createLogisticsDistrict('export', DISTRICT_OFFSETS.export),
      createLogisticsDistrict('import', DISTRICT_OFFSETS.import),
    ];

    // 10. Dynamic Shipment Route Group & Tracked Cargo Vehicle
    const routeGroup = new THREE.Group();
    scene.add(routeGroup);

    const activeVehicles = {
      container_truck: createVehicleMesh('container_truck', mats, 'teal'),
      dry_van_truck: createVehicleMesh('dry_van_truck', mats),
      reefer_truck: createVehicleMesh('reefer_truck', mats),
      box_truck: createVehicleMesh('box_truck', mats),
      delivery_van: createVehicleMesh('delivery_van', mats),
      container_train: createVehicleMesh('container_train', mats),
      freight_train: createVehicleMesh('container_train', mats),
      container_ship: createVehicleMesh('container_ship', mats),
      cargo_aircraft: createVehicleMesh('cargo_aircraft', mats),
      forklift: createVehicleMesh('forklift', mats),
    };
    Object.values(activeVehicles).forEach((v) => {
      v.visible = false;
      scene.add(v);
    });

    // Clickable Layer-1 hit sphere & selection ring tracking the active shipment vehicle
    const shipmentHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 10, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    shipmentHitMesh.layers.set(1);
    shipmentHitMesh.userData = { isActiveShipment: true };
    scene.add(shipmentHitMesh);
    colliders.unshift(shipmentHitMesh);

    const shipmentRing = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.85, 28),
      new THREE.MeshBasicMaterial({
        color: '#D98A3C',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    shipmentRing.rotation.x = -Math.PI / 2;
    shipmentRing.position.y = 0.28;
    shipmentRing.visible = false;
    scene.add(shipmentRing);

    // Risk Transfer 3D Beacon Ring
    const riskBeaconGroup = new THREE.Group();
    const riskRingMesh = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.2, 32),
      new THREE.MeshBasicMaterial({
        color: '#D98A3C',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    riskRingMesh.rotation.x = -Math.PI / 2;
    riskRingMesh.position.y = 0.3;
    const riskPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 5.2, 12),
      new THREE.MeshBasicMaterial({ color: '#D98A3C', transparent: true, opacity: 0.7 })
    );
    riskPillar.position.y = 2.8;
    const riskHead = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({ color: '#D98A3C', emissive: '#D98A3C', emissiveIntensity: 0.4 })
    );
    riskHead.position.y = 5.6;
    riskBeaconGroup.add(riskRingMesh, riskPillar, riskHead);
    riskBeaconGroup.visible = false;
    scene.add(riskBeaconGroup);

    // Directional animated route chevrons along route
    const pulseOrbs: THREE.Mesh[] = [];
    const orbGeo = new THREE.ConeGeometry(0.28, 0.62, 6);
    orbGeo.rotateX(Math.PI / 2);
    const orbMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    for (let i = 0; i < 8; i++) {
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.visible = false;
      scene.add(orb);
      pulseOrbs.push(orb);
    }

    // Track last built route signature so we only rebuild route geometry when needed
    let lastRouteSig = '';
    let cachedSegments: RouteSegment[] = [];
    let orbPhase = 0;
    let prevTrackedShipId = '';
    let prevTrackedSegIdx = -1;
    let prevTrackedProg = -1;

    function rebuildRouteVisuals() {
      const st = useLogiStore.getState();
      const ship = st.shipments.find((s) => s.id === st.activeShipmentId);
      const showFlow =
        st.activeLayers.cargoFlow ||
        st.activeLayers.costAllocation ||
        st.activeLayers.emissions;
      const segIdx = ship ? ship.currentSegmentIndex : 0;
      const dir = ship?.direction ?? 'export';
      const sig = ship
        ? `${ship.id}:${dir}:${ship.incoterm}:${ship.status}:${segIdx}:${ship.routeNodes.join(',')}:${showFlow}:${st.activeLayers.costAllocation}:${st.activeLayers.emissions}:${st.greenMode}`
        : 'none';

      if (sig === lastRouteSig) return;
      lastRouteSig = sig;

      // Clear old route meshes
      while (routeGroup.children.length > 0) {
        const child = routeGroup.children[0];
        routeGroup.remove(child);
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (!Array.isArray(child.material)) child.material.dispose();
        }
      }

      if (!ship) {
        cachedSegments = [];
        return;
      }

      cachedSegments = buildRouteSegments(ship.routeNodes, ship.transportMode, dir);
      if (!showFlow) return;

      const incoterm = INCOTERMS_DATA[ship.incoterm];
      const totalSegs = Math.max(1, cachedSegments.length);
      const costRatio = incoterm.costTransferNodeIndex / 6;

      cachedSegments.forEach((seg, idx) => {
        if (seg.isStationaryDock || seg.waypoints.length < 2) return;
        const curve = new THREE.CatmullRomCurve3(
          seg.waypoints.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
          false,
          'catmullrom',
          0.1
        );
        const isDone = ship.status === 'Delivered' || idx < segIdx;
        const isCurrent = ship.status !== 'Delivered' && idx === segIdx;
        const radius = isCurrent ? 0.3 : isDone ? 0.22 : 0.16;
        const tubularSegments = seg.mode === 'sea' ? 72 : 24;
        const tubeGeo = new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false);
        const segRatio = idx / totalSegs;

        let color = '#77B8BE';
        let opacity = 0.45;
        if (st.activeLayers.emissions) {
          const carbon = getSegmentCarbonIntensity(seg, st.greenMode);
          color = carbon.hex;
          opacity = isCurrent ? 0.98 : isDone ? 0.88 : 0.72;
        } else if (st.activeLayers.costAllocation) {
          color = segRatio < costRatio ? '#4B8DA6' : '#E8B46A';
          opacity = isCurrent ? 0.98 : isDone ? 0.85 : 0.65;
        } else if (isCurrent) {
          color = '#D98A3C';
          opacity = 0.98;
        } else if (isDone) {
          color = '#5C9B78';
          opacity = 0.85;
        } else if (seg.mode === 'sea') {
          color = '#2F6680';
          opacity = 0.56;
        } else if (seg.mode === 'air') {
          color = '#77B8BE';
          opacity = 0.48;
        }
        const tubeMat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity,
        });
        routeGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
      });
    }

    // 11. Raycasting for Hover, Click Selection, Double-Click Focus & Interaction Safety
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let pointerDownButton = 0;
    let lastHoverCheck = 0;

    const updatePointer = (e: MouseEvent | PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(colliders, false);
      const topHit = hits[0]?.object;
      const isCargoHit = Boolean(topHit?.userData.isActiveShipment);
      const hitId = !isCargoHit ? ((topHit?.userData.buildingId as BuildingId) || null) : null;
      const hitDistrict = hitId
        ? ((topHit?.userData.districtSide as DistrictSide) || 'export')
        : null;
      const st = useLogiStore.getState();
      if (hitId !== st.hoveredBuildingId || hitDistrict !== st.hoveredDistrict) {
        st.setHoveredBuilding(hitId, hitDistrict);
      }
      renderer.domElement.style.cursor = isControlsActive
        ? 'grabbing'
        : isCargoHit || hitId
        ? 'pointer'
        : 'grab';
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      pointerDownButton = e.button;
      if (e.button === 2) activeInputMode = 'pan';
      else if (e.button === 1) activeInputMode = 'zoom';
      else activeInputMode = 'orbit';
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pointerDownButton !== 0 || e.button !== 0) return; // Only left-click selects objects
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 5) return; // Was an orbit drag, not a click
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(colliders, false);
      const topHit = hits[0]?.object;
      if (topHit?.userData.isActiveShipment) {
        useLogiStore.getState().setShipmentInspectorOpen(true);
        return;
      }
      const hitId = (topHit?.userData.buildingId as BuildingId) || null;
      if (hitId) {
        const hitDistrict = (topHit?.userData.districtSide as DistrictSide) || 'export';
        useLogiStore.getState().selectBuilding(hitId, true, false, hitDistrict);
      }
    };

    const onDoubleClick = (e: MouseEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(colliders, false);
      const topHit = hits[0]?.object;
      if (topHit?.userData.isActiveShipment) {
        const st = useLogiStore.getState();
        st.setShipmentInspectorOpen(true);
        st.setFollowActiveCargo(true);
        return;
      }
      const hitId = (topHit?.userData.buildingId as BuildingId) || null;
      if (hitId) {
        const hitDistrict = (topHit?.userData.districtSide as DistrictSide) || 'export';
        useLogiStore.getState().focusCameraOnBuilding(hitId, hitDistrict);
      }
    };

    const onWheel = () => {
      activeInputMode = 'zoom';
      isControlsActive = true;
      cameraOffsetGoal = null;
      distanceGoal = null;
      const st = useLogiStore.getState();
      if (st.activeCameraPreset !== null) st.setActiveCameraPreset(null);
      if (!st.cameraHintDismissed) st.dismissCameraHint();
      pushTelemetry(true);
      if (wheelTimer !== null) window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        isControlsActive = false;
        activeInputMode = null;
        pushTelemetry(true);
      }, 220);
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('dblclick', onDoubleClick);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });
    renderer.domElement.addEventListener('contextmenu', onContextMenu);

    // 12. Subscribe to camera commands from Zustand
    const initialCamState = useLogiStore.getState();
    let prevFocusNonce = initialCamState.cameraFocusNonce;
    let prevZoomNonce = initialCamState.cameraZoomNonce;
    let prevResetNonce = initialCamState.cameraResetNonce;
    let prevPresetNonce = initialCamState.cameraPresetNonce;
    let prevFocusWorldNonce = initialCamState.cameraFocusWorldNonce;
    let prevFollowCargo = initialCamState.followActiveCargo;

    if (initialCamState.selectedBuildingId) {
      const bData = BUILDING_MAP[initialCamState.selectedBuildingId];
      const [ox, oy, oz] = DISTRICT_OFFSETS[initialCamState.selectedDistrict];
      cameraTargetGoal = new THREE.Vector3(
        bData.position[0] + ox,
        Math.min(1.4, bData.size[1] * 0.25) + oy,
        bData.position[2] + oz
      );
      distanceGoal = 24;
    } else if (initialCamState.activeCameraPreset && initialCamState.activeCameraPreset !== 'overview') {
      const p = CAMERA_PRESETS[initialCamState.activeCameraPreset];
      cameraTargetGoal = new THREE.Vector3(...p.target);
      cameraOffsetGoal = getResponsivePresetOffset(initialCamState.activeCameraPreset, aspect);
    }

    // 13. Pre-warm shaders (skip on software WebGL)
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 14. Resize Observer (deferred to RAF + updateStyle=false to prevent ResizeObserver loop)
    let resizeRafId = 0;
    let lastObservedW = Math.max(1, container.clientWidth);
    let lastObservedH = Math.max(1, container.clientHeight);
    let disposed = false;

    const handleResize = () => {
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        if (disposed || !container) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w < 1 || h < 1 || (w === lastObservedW && h === lastObservedH)) return;
        lastObservedW = w;
        lastObservedH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // 15. Animation Loop with software WebGL pacing
    let frameId = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const placedDocXs = new Float32Array(24);
    const placedDocYs = new Float32Array(24);

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const st = useLogiStore.getState();

      const isDarkScene =
        st.themeMode === 'dark' ||
        (st.themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

      const targetSky = isDarkScene ? '#111A22' : '#CBE0E6';
      if (scene.background instanceof THREE.Color) {
        scene.background.set(targetSky);
      }
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.set(targetSky);
      }
      mats.terrainLand.color.set(isDarkScene ? '#2A3A31' : '#B8C9B1');
      mats.terrainSand.color.set(isDarkScene ? '#5E594B' : '#CFC5AB');
      mats.water.color.set(isDarkScene ? '#1E4052' : '#3B6F85');
      hemi.intensity = isDarkScene ? 0.62 : 0.92;
      keyLight.intensity = isDarkScene ? 1.2 : 1.48;

      // Advance simulation state
      st.tickSimulation(delta);
      rebuildRouteVisuals();

      // Animate 3D document folio tokens across both districts
      for (const dist of districts) {
        dist.docTokens.forEach((dt) => {
          dt.mesh.visible = st.activeLayers.documents;
          if (dt.mesh.visible) {
            dt.mesh.position.y = dt.basePos[1] + Math.sin(elapsed * 2.1 + dt.offset) * 0.22;
            dt.mesh.rotation.y = elapsed * 1.1 + dt.offset;
          }
        });
      }

      // Handle camera command triggers
      if (st.cameraFocusNonce !== prevFocusNonce) {
        prevFocusNonce = st.cameraFocusNonce;
        if (st.selectedBuildingId) {
          const bData = BUILDING_MAP[st.selectedBuildingId];
          const [ox, oy, oz] = DISTRICT_OFFSETS[st.selectedDistrict];
          cameraTargetGoal = new THREE.Vector3(
            bData.position[0] + ox,
            Math.min(1.4, bData.size[1] * 0.25) + oy,
            bData.position[2] + oz
          );
          cameraOffsetGoal = null;
          const currentDist = camera.position.distanceTo(controls.target);
          distanceGoal = st.cameraFocusClose
            ? 21
            : currentDist > 42
            ? 34
            : null;
        }
      }
      if (st.cameraZoomNonce !== prevZoomNonce) {
        prevZoomNonce = st.cameraZoomNonce;
        cameraOffsetGoal = null;
        const currentDist = camera.position.distanceTo(controls.target);
        const factor = st.cameraZoomDelta > 0 ? 0.78 : 1.28;
        distanceGoal = THREE.MathUtils.clamp(
          (distanceGoal ?? currentDist) * factor,
          CAMERA_LIMITS.minDistance,
          CAMERA_LIMITS.maxDistance
        );
      }
      if (st.cameraResetNonce !== prevResetNonce) {
        prevResetNonce = st.cameraResetNonce;
        const p = CAMERA_PRESETS.overview;
        cameraTargetGoal = new THREE.Vector3(...p.target);
        cameraOffsetGoal = getResponsivePresetOffset('overview', camera.aspect);
        distanceGoal = null;
      }
      if (st.cameraFocusWorldNonce !== prevFocusWorldNonce) {
        prevFocusWorldNonce = st.cameraFocusWorldNonce;
        const p = CAMERA_PRESETS.overview;
        cameraTargetGoal = new THREE.Vector3(...p.target);
        cameraOffsetGoal = getResponsivePresetOffset('overview', camera.aspect);
        distanceGoal = null;
      }
      if (st.cameraPresetNonce !== prevPresetNonce) {
        prevPresetNonce = st.cameraPresetNonce;
        const presetId = st.activeCameraPreset ?? 'overview';
        const p = CAMERA_PRESETS[presetId];
        cameraTargetGoal = new THREE.Vector3(...p.target);
        cameraOffsetGoal = getResponsivePresetOffset(presetId, camera.aspect);
        distanceGoal = null;
      }
      if (st.followActiveCargo && !prevFollowCargo) {
        cameraOffsetGoal = null;
        cameraTargetGoal = null;
        const currentDist = camera.position.distanceTo(controls.target);
        if (currentDist > 34) {
          distanceGoal = 24;
        }
      }
      prevFollowCargo = st.followActiveCargo;

      // Update building selection rings, hover lift, idle animations & ambient land vehicles in both districts
      const ambT = (elapsed * 0.035) % 1;
      const railT = (elapsed * 0.025) % 1;
      const hasActiveMaritimeVessel = cachedSegments.some((s) => s.vehicle === 'container_ship');

      for (const dist of districts) {
        dist.builtBuildings.forEach((built, bId) => {
          const isSelected = st.selectedBuildingId === bId && st.selectedDistrict === dist.side;
          const isHovered = st.hoveredBuildingId === bId && st.hoveredDistrict === dist.side;
          const ringMat = built.ring.material as THREE.MeshBasicMaterial;
          ringMat.opacity = isSelected ? 0.92 : isHovered ? 0.58 : 0.0;
          const targetScale = isSelected ? 1.04 : isHovered ? 1.025 : 1.0;
          const targetLift = isSelected ? 0.12 : isHovered ? 0.08 : 0.0;
          built.group.scale.y = THREE.MathUtils.damp(built.group.scale.y, targetScale, 10, delta);
          built.group.position.y = THREE.MathUtils.damp(built.group.position.y, targetLift, 10, delta);

          if (built.animatedParts.gantryTrolley) {
            built.animatedParts.gantryTrolley.position.z = 1.9 + Math.sin(elapsed * 0.9) * 1.15;
          }
          if (built.animatedParts.rtgTrolley) {
            built.animatedParts.rtgTrolley.position.x = Math.sin(elapsed * 0.75) * 0.85;
          }
          if (built.animatedParts.radarDish) {
            built.animatedParts.radarDish.rotation.y = elapsed * 1.6;
          }
          if (built.animatedParts.berthedShip) {
            // Hide static decorative berth ship when real shipment container_ship uses the port berths
            built.animatedParts.berthedShip.visible = !hasActiveMaritimeVessel;
            if (built.animatedParts.berthedShip.visible) {
              built.animatedParts.berthedShip.position.y = 0.02 + Math.sin(elapsed * 1.4) * 0.06;
            }
          }
          if (built.animatedParts.steamPuffs) {
            built.animatedParts.steamPuffs.forEach((p, idx) => {
              const cycle = (elapsed * 0.65 + idx * 0.5) % 1;
              p.position.y = 4.3 + cycle * 1.8;
              p.scale.setScalar(0.6 + cycle * 0.8);
            });
          }
        });

        samplePolyline(ambientLoop, ambT, _vPos, _vTan);
        dist.ambientTruck.position.copy(_vPos);
        if (Math.hypot(_vTan.x, _vTan.z) > 0.0001) {
          dist.ambientTruck.rotation.y = Math.atan2(_vTan.x, _vTan.z);
        }

        samplePolyline(railLoop, railT, _vPos, _vTan);
        dist.ambientTrain.position.copy(_vPos);
        if (Math.hypot(_vTan.x, _vTan.z) > 0.0001) {
          dist.ambientTrain.rotation.y = Math.atan2(_vTan.x, _vTan.z);
        }
      }

      // Active shipment vehicle & real maritime vessel positioning
      const ship = st.shipments.find((s) => s.id === st.activeShipmentId);
      Object.values(activeVehicles).forEach((v) => {
        v.visible = false;
      });
      pulseOrbs.forEach((o) => {
        o.visible = false;
      });

      let activeFromDocKey = '';
      let activeToDocKey = '';

      if (ship && cachedSegments.length > 0) {
        const segIdx = Math.min(ship.currentSegmentIndex, cachedSegments.length - 1);
        const seg = cachedSegments[segIdx];
        activeFromDocKey = `${seg.fromDistrict ?? 'export'}:${seg.from}`;
        activeToDocKey = `${seg.toDistrict ?? 'export'}:${seg.to}`;
        const activeVeh = activeVehicles[seg.vehicle] ?? activeVehicles.container_truck;
        const isJumpOrReset =
          ship.id !== prevTrackedShipId ||
          segIdx !== prevTrackedSegIdx ||
          Math.abs(ship.segmentProgress - prevTrackedProg) > 0.2;

        if (seg.isStationaryDock) {
          const dockPt = seg.waypoints[0];
          _vPos.set(dockPt[0], dockPt[1], dockPt[2]);
          const dh = seg.dockHeading ?? [1, 0, 0];
          _vTan.set(dh[0], dh[1], dh[2]).normalize();
        } else {
          samplePolyline(seg.waypoints, ship.segmentProgress, _vPos, _vTan);
        }

        activeVeh.position.copy(_vPos);
        dampYaw(activeVeh, _vTan.x, _vTan.z, 22, delta, isJumpOrReset);
        activeVeh.visible = true;

        // Keep real container_ship docked at Origin Port prior to loading, or parked at Destination Port after unloading
        const loadingSegIdx = cachedSegments.findIndex(
          (s) => s.vehicle === 'container_ship' && s.isStationaryDock && s.statusOnEnter === 'Loading'
        );
        const unloadingSegIdx = cachedSegments.findIndex(
          (s) => s.vehicle === 'container_ship' && s.isStationaryDock && s.statusOnEnter === 'Unloading'
        );
        if (loadingSegIdx !== -1 && segIdx < loadingSegIdx) {
          const vessel = activeVehicles.container_ship;
          const loadSeg = cachedSegments[loadingSegIdx];
          const p = loadSeg.waypoints[0];
          const dh = loadSeg.dockHeading ?? [1, 0, 0];
          vessel.position.set(p[0], p[1], p[2]);
          dampYaw(vessel, dh[0], dh[2], 7.2, delta, true);
          vessel.visible = true;
        } else if (unloadingSegIdx !== -1 && (segIdx > unloadingSegIdx || ship.status === 'Delivered')) {
          const vessel = activeVehicles.container_ship;
          const unloadSeg = cachedSegments[unloadingSegIdx];
          const p = unloadSeg.waypoints[0];
          const dh = unloadSeg.dockHeading ?? [-1, 0, 0];
          vessel.position.set(p[0], p[1], p[2]);
          dampYaw(vessel, dh[0], dh[2], 7.2, delta, true);
          vessel.visible = true;
        }

        prevTrackedShipId = ship.id;
        prevTrackedSegIdx = segIdx;
        prevTrackedProg = ship.segmentProgress;

        shipmentHitMesh.position.copy(_vPos);
        shipmentHitMesh.visible = true;
        shipmentRing.position.set(_vPos.x, Math.max(0.28, _vPos.y + 0.08), _vPos.z);
        shipmentRing.visible = st.shipmentInspectorOpen;

        if (st.followActiveCargo) {
          cameraTargetGoal = _vPos.clone();
        }

        // Route directional chevrons along non-stationary route segments
        if (st.activeLayers.cargoFlow) {
          if (st.isPlaying) {
            orbPhase = (orbPhase + delta * 0.25 * st.simSpeed) % 1;
          }
          const flowSegs = cachedSegments.filter((s) => !s.isStationaryDock && s.waypoints.length >= 2);
          if (flowSegs.length > 0) {
            pulseOrbs.forEach((orb, idx) => {
              const tOrb = (orbPhase + idx / pulseOrbs.length) % 1;
              const segForOrb = flowSegs[Math.floor(tOrb * flowSegs.length) % flowSegs.length];
              const localT = (tOrb * flowSegs.length) % 1;
              if (segForOrb) {
                samplePolyline(segForOrb.waypoints, localT, _vA, _vB);
                orb.position.copy(_vA);
                orb.position.y += 0.28;
                _vLook.copy(orb.position).add(_vB);
                orb.lookAt(_vLook);
                orb.visible = true;
              }
            });
          }
        }

        // Risk Transfer 3D Beacon (district-aware)
        if (st.activeLayers.riskTransfer) {
          const rule = INCOTERMS_DATA[ship.incoterm];
          const nodeRatio = rule.riskTransferNodeIndex / 6;
          const riskNodeIdx = Math.min(
            ship.routeNodes.length - 1,
            Math.round(nodeRatio * (ship.routeNodes.length - 1))
          );
          const riskNodeId = ship.routeNodes[riskNodeIdx];
          const riskB = BUILDING_MAP[riskNodeId];
          const originDist: DistrictSide = ship.direction ?? 'export';
          const destDist: DistrictSide = originDist === 'export' ? 'import' : 'export';
          const crossIdx = ship.routeNodes.findIndex((n) => n === 'seaport' || n === 'airport');
          const riskDistrict: DistrictSide =
            crossIdx !== -1 && riskNodeIdx > crossIdx ? destDist : originDist;
          const [rox, , roz] = DISTRICT_OFFSETS[riskDistrict];
          riskBeaconGroup.position.set(riskB.position[0] + rox, 0, riskB.position[2] + roz);
          riskHead.rotation.y = elapsed * 2.0;
          riskHead.position.y = 5.6 + Math.sin(elapsed * 2.8) * 0.35;
          riskBeaconGroup.visible = true;
        } else {
          riskBeaconGroup.visible = false;
        }
      } else {
        shipmentHitMesh.visible = false;
        shipmentRing.visible = false;
        riskBeaconGroup.visible = false;
      }

      // Smooth damped camera transition (target + spherical orbit preset + distance zoom)
      if (st.followActiveCargo && ship && cachedSegments.length > 0) {
        _vPrevT.copy(controls.target);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _vPos.x, 7.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _vPos.y + 0.65, 7.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _vPos.z, 7.5, delta);
        _vA.copy(controls.target).sub(_vPrevT);
        camera.position.add(_vA);
      } else if (cameraTargetGoal) {
        _vPrevT.copy(controls.target);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, cameraTargetGoal.x, 6.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, cameraTargetGoal.y, 6.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, cameraTargetGoal.z, 6.2, delta);
        _vA.copy(controls.target).sub(_vPrevT);
        camera.position.add(_vA);
        if (controls.target.distanceTo(cameraTargetGoal) < 0.06) {
          cameraTargetGoal = null;
        }
      }

      if (cameraOffsetGoal) {
        _vOffset.copy(camera.position).sub(controls.target);
        _sphCurr.setFromVector3(_vOffset);
        _sphGoal.setFromVector3(cameraOffsetGoal);

        let dTheta = (_sphGoal.theta - _sphCurr.theta) % (Math.PI * 2);
        if (dTheta > Math.PI) dTheta -= Math.PI * 2;
        if (dTheta < -Math.PI) dTheta += Math.PI * 2;

        const alpha = 1 - Math.exp(-6.2 * delta);
        _sphCurr.theta += dTheta * alpha;
        _sphCurr.phi = THREE.MathUtils.damp(_sphCurr.phi, _sphGoal.phi, 6.2, delta);
        _sphCurr.radius = THREE.MathUtils.damp(_sphCurr.radius, _sphGoal.radius, 6.2, delta);

        _vOffset.setFromSpherical(_sphCurr);
        camera.position.copy(controls.target).add(_vOffset);

        if (
          Math.abs(dTheta) < 0.008 &&
          Math.abs(_sphCurr.phi - _sphGoal.phi) < 0.008 &&
          Math.abs(_sphCurr.radius - _sphGoal.radius) < 0.12
        ) {
          cameraOffsetGoal = null;
        }
      } else if (distanceGoal !== null) {
        _vOffset.copy(camera.position).sub(controls.target);
        const curLen = _vOffset.length();
        if (curLen > 0.01) {
          const nextLen = THREE.MathUtils.damp(curLen, distanceGoal, 7.5, delta);
          _vOffset.multiplyScalar(nextLen / curLen);
          camera.position.copy(controls.target).add(_vOffset);
          if (Math.abs(nextLen - distanceGoal) < 0.12) {
            distanceGoal = null;
          }
        }
      }

      controls.update();

      // World boundary clamping & anti-ground / anti-building clipping
      clampCameraTarget(controls.target, CAMERA_LIMITS);
      enforceCameraClearance(camera.position, CAMERA_LIMITS);
      camera.lookAt(controls.target);

      renderer.render(scene, camera);

      // Update projected 2D district headers, building labels & document badges directly on DOM nodes
      const cw = mountEl.clientWidth;
      const ch = mountEl.clientHeight;
      const showLabels = st.activeLayers.labels;
      const showDocs = st.activeLayers.documents;
      const camDistance = camera.position.distanceTo(controls.target);
      const isZoomedIn = camDistance < 62;
      const searchLower = st.worldSearchQuery.trim().toLowerCase();

      let placedDocCount = 0;

      for (const dist of districts) {
        const [ox, oy, oz] = dist.offset;
        const distEl = districtLabelRefs.current[dist.side];
        if (distEl) {
          _proj.set(-28 + ox, 11.5 + oy, -2 + oz).project(camera);
          const sx = ((_proj.x + 1) / 2) * cw;
          const sy = ((-_proj.y + 1) / 2) * ch;
          const onScreenDist =
            _proj.z >= -1 &&
            _proj.z <= 1 &&
            sx > -60 &&
            sx < cw + 60 &&
            sy > 52 &&
            sy < ch - 52;
          distEl.style.opacity = onScreenDist ? '1' : '0';
          distEl.style.pointerEvents = onScreenDist ? 'auto' : 'none';
          distEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
        }

        WORLD_BUILDINGS.forEach((b) => {
          const key = `${dist.side}:${b.id}`;
          const el = labelRefs.current[key];
          const isSelected = st.selectedBuildingId === b.id && st.selectedDistrict === dist.side;
          const isHovered = st.hoveredBuildingId === b.id && st.hoveredDistrict === dist.side;
          if (el) {
            const isSearched =
              searchLower.length > 0 &&
              (b.name.toLowerCase().includes(searchLower) ||
                b.shortName.toLowerCase().includes(searchLower) ||
                b.districtLabel.toLowerCase().includes(searchLower) ||
                getBuildingName(b.id, st.language, b.name).toLowerCase().includes(searchLower) ||
                getBuildingShort(b.id, st.language, b.shortName).toLowerCase().includes(searchLower) ||
                getBuildingDistrict(b.id, st.language, b.districtLabel).toLowerCase().includes(searchLower));
            const shouldShowLabel =
              showLabels || isZoomedIn || isHovered || isSelected || isSearched;

            if (!shouldShowLabel) {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
            } else {
              _proj
                .set(b.position[0] + ox, b.size[1] + oy + 1.1, b.position[2] + oz)
                .project(camera);
              const sx = ((_proj.x + 1) / 2) * cw;
              const sy = ((-_proj.y + 1) / 2) * ch;
              const onScreen =
                _proj.z >= -1 &&
                _proj.z <= 1 &&
                sx > -40 &&
                sx < cw + 40 &&
                sy > 40 &&
                sy < ch - 40;
              el.style.opacity = onScreen ? '1' : '0';
              el.style.pointerEvents = onScreen ? 'auto' : 'none';
              el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
            }
          }
        });
      }

      // Project Document Flow badges in two priority passes (active/selected/hovered first) with 2D de-overlap
      for (let pass = 0; pass < 2; pass++) {
        for (const dist of districts) {
          const [ox, oy, oz] = dist.offset;
          WORLD_BUILDINGS.forEach((b) => {
            const key = `${dist.side}:${b.id}`;
            const docEl = docMarkerRefs.current[key];
            if (!docEl) return;

            const isSelected = st.selectedBuildingId === b.id && st.selectedDistrict === dist.side;
            const isHovered = st.hoveredBuildingId === b.id && st.hoveredDistrict === dist.side;
            const isPriorityDoc =
              key === activeFromDocKey ||
              key === activeToDocKey ||
              isSelected ||
              isHovered;

            if ((pass === 0 && !isPriorityDoc) || (pass === 1 && isPriorityDoc)) {
              return;
            }

            if (!showDocs || (!isPriorityDoc && camDistance >= 68)) {
              docEl.style.opacity = '0';
              return;
            }

            _proj
              .set(b.position[0] + ox + 1.4, b.size[1] + oy + 2.4, b.position[2] + oz - 0.6)
              .project(camera);
            const sx = ((_proj.x + 1) / 2) * cw;
            const sy = ((-_proj.y + 1) / 2) * ch;
            const onScreenDoc =
              _proj.z >= -1 &&
              _proj.z <= 1 &&
              sx > 32 &&
              sx < cw - 32 &&
              sy > 24 &&
              sy < ch - 36;

            if (!onScreenDoc) {
              docEl.style.opacity = '0';
              return;
            }

            let overlaps = false;
            for (let p = 0; p < placedDocCount; p++) {
              if (Math.abs(sx - placedDocXs[p]) < 82 && Math.abs(sy - placedDocYs[p]) < 26) {
                overlaps = true;
                break;
              }
            }

            if (overlaps) {
              docEl.style.opacity = '0';
              return;
            }

            if (placedDocCount < placedDocXs.length) {
              placedDocXs[placedDocCount] = sx;
              placedDocYs[placedDocCount] = sy;
              placedDocCount++;
            }

            docEl.style.opacity = '1';
            docEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
          });
        }
      }

      const shipMarkerEl = shipmentMarkerRef.current;
      if (shipMarkerEl) {
        if (ship && cachedSegments.length > 0) {
          _proj.set(_vPos.x, _vPos.y + 2.2, _vPos.z).project(camera);
          const sx = ((_proj.x + 1) / 2) * cw;
          const sy = ((-_proj.y + 1) / 2) * ch;
          const onScreen =
            _proj.z >= -1 &&
            _proj.z <= 1 &&
            sx > -40 &&
            sx < cw + 40 &&
            sy > 40 &&
            sy < ch - 40;
          shipMarkerEl.style.opacity = onScreen ? '1' : '0';
          shipMarkerEl.style.pointerEvents = onScreen ? 'auto' : 'none';
          shipMarkerEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
        } else {
          shipMarkerEl.style.opacity = '0';
          shipMarkerEl.style.pointerEvents = 'none';
        }
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    cleanup = () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      clearTimeout(frameId);
      if (wheelTimer !== null) window.clearTimeout(wheelTimer);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('dblclick', onDoubleClick);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      mats.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : 'Unable to initialize 3D WebGL viewport.'
      );
    }

    return () => {
      cleanup?.();
    };
  }, []);

  const searchTerm = worldSearchQuery.trim().toLowerCase();
  const docBadgeBuildings: Partial<Record<BuildingId, string>> = {
    customs: 'SAD · C/O',
    bank: 'L/C · Draft',
    seaport: 'B/L · VGM',
    freight_forwarder: 'SI · BKG',
    insurance: 'INS Cert.',
    airport: 'MAWB',
  };

  const isDarkBg =
    themeMode === 'dark' ||
    (themeMode === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const activeDistrictNodeKeys = new Set<string>();
  if (activeShipment) {
    const activeSegs = buildRouteSegments(
      activeShipment.routeNodes,
      activeShipment.transportMode,
      activeShipment.direction ?? 'export'
    );
    activeSegs.forEach((s) => {
      activeDistrictNodeKeys.add(`${s.fromDistrict ?? 'export'}:${s.from}`);
      activeDistrictNodeKeys.add(`${s.toDistrict ?? 'export'}:${s.to}`);
    });
  }

  return (
    <div className={`absolute inset-0 w-full h-full min-h-0 overflow-hidden ${isDarkBg ? 'bg-[#111A22]' : 'bg-[#CBE0E6]'}`}>
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full min-h-0" />

      {/* Projected 3D->2D District Headers, Building Labels & Document Markers */}
      <div
        ref={labelContainerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
      >
        {(['export', 'import'] as DistrictSide[]).map((distSide) => {
          const isExport = distSide === 'export';
          const isFocusedPreset = activeCameraPreset === distSide;
          const primaryTitle = isExport ? t.world.districtExportEn : t.world.districtImportEn;
          const subTitle = isExport ? t.world.districtExportVi : t.world.districtImportVi;
          return (
            <button
              key={`district-${distSide}`}
              ref={(el) => {
                districtLabelRefs.current[distSide] = el;
              }}
              onClick={() => applyCameraPreset(distSide)}
              className={`absolute top-0 left-0 px-3 py-1.5 rounded-lg text-left whitespace-nowrap shadow-md border border-l-4 transition-colors ${
                isFocusedPreset
                  ? 'bg-[#17232E] text-white border-[#E99A43] border-l-[#E99A43]'
                  : isExport
                  ? 'bg-[var(--bg-panel)]/95 text-[var(--text-primary)] border-[var(--border-subtle)] border-l-[#168A8A] hover:border-[#168A8A]'
                  : 'bg-[var(--bg-panel)]/95 text-[var(--text-primary)] border-[var(--border-subtle)] border-l-[#E99A43] hover:border-[#E99A43]'
              }`}
            >
              <div
                className={`text-[11px] font-bold tracking-widest uppercase leading-tight ${
                  isFocusedPreset
                    ? 'text-white'
                    : isExport
                    ? 'text-[#168A8A] dark:text-[#4AD1D1]'
                    : 'text-[#B3691A] dark:text-[#F4B467]'
                }`}
              >
                {primaryTitle}
              </div>
              <div className="text-[9.5px] font-semibold tracking-wider uppercase opacity-75 leading-tight mt-0.5">
                {subTitle}
              </div>
            </button>
          );
        })}

        {(['export', 'import'] as DistrictSide[]).flatMap((distSide) =>
          WORLD_BUILDINGS.map((b) => {
            const key = `${distSide}:${b.id}`;
            const isSelected = selectedBuildingId === b.id && selectedDistrict === distSide;
            const isHovered = hoveredBuildingId === b.id && hoveredDistrict === distSide;
            const displayShort = getBuildingShort(b.id, language, b.shortName);
            const displayFull = getBuildingName(b.id, language, b.name);
            const displayDistrict = getBuildingDistrict(b.id, language, b.districtLabel);
            const isMatched =
              searchTerm.length > 0 &&
              (displayFull.toLowerCase().includes(searchTerm) ||
                b.name.toLowerCase().includes(searchTerm) ||
                displayDistrict.toLowerCase().includes(searchTerm) ||
                displayShort.toLowerCase().includes(searchTerm));
            const isActiveInRoute = activeDistrictNodeKeys.has(key);
            const docText = docBadgeBuildings[b.id];

            return (
              <React.Fragment key={key}>
                <button
                  ref={(el) => {
                    labelRefs.current[key] = el;
                  }}
                  onClick={() => selectBuilding(b.id, true, false, distSide)}
                  onDoubleClick={() => focusCameraOnBuilding(b.id, distSide)}
                  className={`absolute top-0 left-0 px-2.5 py-1 rounded-md text-xs font-semibold tracking-tight transition-colors duration-150 whitespace-nowrap shadow-sm border ${
                    isSelected
                      ? 'bg-[#17232E] text-white border-[#E99A43]'
                      : isMatched
                      ? 'bg-[#E99A43] text-[#17232E] border-[#E99A43]'
                      : isHovered || isActiveInRoute
                      ? 'bg-[var(--bg-panel)] text-[var(--text-primary)] border-[#168A8A]'
                      : 'bg-[var(--bg-panel)]/95 text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[#168A8A]'
                  }`}
                  style={{ opacity: 0 }}
                >
                  {displayShort}
                </button>
                {docText && (
                  <div
                    ref={(el) => {
                      docMarkerRefs.current[key] = el;
                    }}
                    className="absolute top-0 left-0 px-1.5 py-0.5 rounded text-[9.5px] font-mono font-semibold bg-[#17232E]/90 text-[#F4B467] border border-[#E99A43]/45 backdrop-blur-xs shadow-xs whitespace-nowrap"
                    style={{ opacity: 0 }}
                  >
                    {docText}
                  </div>
                )}
              </React.Fragment>
            );
          })
        )}

        {activeShipment && (
          <button
            ref={shipmentMarkerRef}
            onClick={() => setShipmentInspectorOpen(true)}
            className={`absolute top-0 left-0 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-tight whitespace-nowrap shadow-md border transition-colors ${
              shipmentInspectorOpen
                ? 'bg-[#17232E] text-white border-[#E99A43]'
                : 'bg-[#E99A43] text-[#17232E] border-white/80 hover:bg-[#D98830]'
            }`}
            style={{ opacity: 1 }}
          >
            {activeShipment.id} · {t.statuses[activeShipment.status] ?? activeShipment.status}
          </button>
        )}
      </div>

      {(contextLost || webglError) && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[var(--bg-app)]/95 p-6">
          <div className="max-w-md rounded-xl lw-panel p-6 shadow-sm text-center space-y-2">
            <h2 className="text-lg font-semibold">
              {webglError
                ? language === 'vi'
                  ? 'Không thể khởi tạo khung hình 3D WebGL'
                  : 'Unable to Initialize 3D WebGL View'
                : language === 'vi'
                ? 'Khung hình 3D tạm dừng'
                : '3D Viewport Paused'}
            </h2>
            <p className="text-sm lw-muted">
              {webglError
                ? language === 'vi'
                  ? 'Trình duyệt hoặc GPU không hỗ trợ ngữ cảnh WebGL 3D. Các module Học viện, Nhiệm vụ, Flow Lab và Nhập vai vẫn hoạt động đầy đủ.'
                  : 'Your browser or GPU does not currently support WebGL 3D rendering. Academy, Missions, Flow Lab, and Roleplay remain fully available.'
                : language === 'vi'
                ? 'Trình duyệt vừa tạm ngắt ngữ cảnh WebGL. Tải lại trang để khôi phục 3D.'
                : 'WebGL rendering context was interrupted by the browser. Reloading restores 3D operation.'}
            </p>
            {webglError && (
              <p className="text-[11px] font-mono lw-muted break-words">{webglError}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
