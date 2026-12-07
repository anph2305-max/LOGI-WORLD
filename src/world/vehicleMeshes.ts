import * as THREE from 'three';
import { VehicleType } from '../types/logistics';
import { WorldMaterials } from './materials';

export type ContainerVisualVariant = '20ft' | '40ft' | '40hc' | 'reefer' | 'flat_rack' | 'tank';
export type ContainerColorKey = 'red' | 'navy' | 'orange' | 'forest' | 'teal' | 'gray' | 'white';

function enableShadows(group: THREE.Object3D) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function resolveContainerMat(colorKey: ContainerColorKey, mats: WorldMaterials) {
  switch (colorKey) {
    case 'red':
      return mats.containerRed;
    case 'navy':
      return mats.containerNavy;
    case 'orange':
      return mats.cargoOrange;
    case 'forest':
      return mats.containerForest;
    case 'gray':
      return mats.containerGray;
    case 'white':
      return mats.containerWhite;
    case 'teal':
    default:
      return mats.tealSoft;
  }
}

export function createDetailedContainerMesh(
  variant: ContainerVisualVariant,
  colorKey: ContainerColorKey,
  mats: WorldMaterials,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const is20 = variant === '20ft' || variant === 'tank';
  const length = is20 ? 1.16 : 2.22;
  const width = 0.94;
  const height = variant === '40hc' ? 0.96 : 0.84;

  const bodyMat = variant === 'reefer' ? mats.containerWhite : resolveContainerMat(colorKey, mats);

  if (variant === 'flat_rack') {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, length), mats.steelDark);
    deck.position.y = 0.07;
    g.add(deck);
    for (const zSign of [-1, 1]) {
      const bulkhead = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 0.12),
        resolveContainerMat(colorKey, mats)
      );
      bulkhead.position.set(0, height / 2, zSign * (length / 2 - 0.06));
      g.add(bulkhead);
    }
    // Secured heavy machinery / steel pipe cargo on flat rack
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, length * 0.72, 12),
      mats.amberCrane
    );
    drum.rotation.x = Math.PI / 2;
    drum.position.y = 0.42;
    g.add(drum);
  } else if (variant === 'tank') {
    // ISO Tank frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, length), mats.steelDark);
    frame.position.y = 0.045;
    g.add(frame);
    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(width, 0.07, length), mats.steelDark);
    topFrame.position.y = height - 0.035;
    g.add(topFrame);
    for (const sx of [-width / 2 + 0.04, width / 2 - 0.04]) {
      for (const sz of [-length / 2 + 0.04, length / 2 - 0.04]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, 0.08), mats.steelDark);
        post.position.set(sx, height / 2, sz);
        g.add(post);
      }
    }
    const tankCylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, length - 0.14, 14),
      mats.steelLight
    );
    tankCylinder.rotation.x = Math.PI / 2;
    tankCylinder.position.y = height / 2;
    g.add(tankCylinder);
  } else {
    // Standard / High-Cube / Reefer corrugated container body
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, length), bodyMat);
    body.position.y = height / 2;
    g.add(body);

    // 8 ISO Corner castings
    const cornerGeo = new THREE.BoxGeometry(0.11, 0.1, 0.11);
    for (const cx of [-width / 2 + 0.02, width / 2 - 0.02]) {
      for (const cy of [0.05, height - 0.04]) {
        for (const cz of [-length / 2 + 0.02, length / 2 - 0.02]) {
          const cast = new THREE.Mesh(cornerGeo, mats.steelDark);
          cast.position.set(cx, cy, cz);
          g.add(cast);
        }
      }
    }

    // Rear double-door frame & vertical locking bars
    const doorSeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, height - 0.1, 0.04),
      mats.steelDark
    );
    doorSeam.position.set(0, height / 2, -length / 2 - 0.01);
    g.add(doorSeam);

    for (const lx of [-0.18, 0.18]) {
      const lockBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, height - 0.14, 0.04),
        mats.steelLight
      );
      lockBar.position.set(lx, height / 2, -length / 2 - 0.015);
      g.add(lockBar);
    }

    // Reefer refrigeration module on front bulkhead
    if (variant === 'reefer') {
      const chiller = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.72, height * 0.68, 0.12),
        mats.tealSoft
      );
      chiller.position.set(0, height * 0.55, length / 2 + 0.03);
      g.add(chiller);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

function addWheelWithHub(
  group: THREE.Group,
  x: number,
  y: number,
  z: number,
  radius: number,
  width: number,
  mats: WorldMaterials
) {
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 12);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubberTire);
  tire.position.set(x, y, z);
  group.add(tire);

  const hubGeo = new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, width + 0.02, 10);
  hubGeo.rotateZ(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, mats.steelLight);
  hub.position.set(x, y, z);
  group.add(hub);
}

/**
 * All vehicle meshes are constructed with their front/nose facing local +Z
 * and right side facing -X/+X, matching `rotation.y = Math.atan2(dirX, dirZ)`.
 */
export function createVehicleMesh(
  type: VehicleType,
  mats: WorldMaterials,
  containerColor?: 'teal' | 'orange' | 'blue' | 'sage'
): THREE.Group {
  const group = new THREE.Group();

  const colorMap: Record<string, ContainerColorKey> = {
    teal: 'teal',
    orange: 'orange',
    blue: 'navy',
    sage: 'forest',
  };
  const cKey: ContainerColorKey = colorMap[containerColor ?? 'teal'] ?? 'teal';

  if (type === 'container_truck' || type === 'dry_van_truck' || type === 'reefer_truck') {
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.94, 0.16, 2.95),
      mats.steelDark
    );
    chassis.position.set(0, 0.3, -0.1);
    group.add(chassis);

    for (const sx of [-0.43, 0.43]) {
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.56, 8),
        mats.steelLight
      );
      tank.rotation.x = Math.PI / 2;
      tank.position.set(sx, 0.3, 0.56);
      group.add(tank);
    }

    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.88, 0.9),
      type === 'reefer_truck' ? mats.wallOffWhite : mats.containerNavy
    );
    cab.position.set(0, 0.74, 0.98);
    group.add(cab);

    const roofFairing = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.18, 0.52),
      mats.amberCrane
    );
    roofFairing.position.set(0, 1.24, 0.85);
    group.add(roofFairing);

    const exhaust = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8),
      mats.steelLight
    );
    exhaust.position.set(-0.4, 0.95, 0.5);
    group.add(exhaust);

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.34, 0.08),
      mats.glassOffice
    );
    windshield.position.set(0, 0.88, 1.41);
    group.add(windshield);

    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.28, 0.06),
      mats.steelLight
    );
    grille.position.set(0, 0.5, 1.43);
    group.add(grille);

    const container = createDetailedContainerMesh(
      type === 'reefer_truck' ? 'reefer' : '40ft',
      type === 'dry_van_truck' ? 'white' : cKey,
      mats
    );
    container.position.set(0, 0.38, -0.58);
    group.add(container);

    const wheelCoords: [number, number][] = [
      [-0.48, 0.98],
      [0.48, 0.98],
      [-0.48, -0.22],
      [0.48, -0.22],
      [-0.48, -1.24],
      [0.48, -1.24],
    ];
    for (const [wx, wz] of wheelCoords) {
      addWheelWithHub(group, wx, 0.22, wz, 0.22, 0.16, mats);
    }

    enableShadows(group);
    return group;
  }

  if (type === 'box_truck' || type === 'delivery_van') {
    const isVan = type === 'delivery_van';
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.14, isVan ? 1.55 : 2.0),
      mats.steelDark
    );
    chassis.position.set(0, 0.24, 0);
    group.add(chassis);

    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.66, 0.65),
      isVan ? mats.cargoOrange : mats.wallOffWhite
    );
    cab.position.set(0, 0.6, isVan ? 0.48 : 0.68);
    group.add(cab);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.26, 0.06),
      mats.glassOffice
    );
    glass.position.set(0, 0.72, isVan ? 0.8 : 1.0);
    group.add(glass);

    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, isVan ? 0.68 : 0.85, isVan ? 1.0 : 1.38),
      isVan ? mats.tealSoft : mats.cargoOrange
    );
    box.position.set(0, isVan ? 0.62 : 0.72, isVan ? -0.3 : -0.35);
    group.add(box);

    for (const [wx, wz] of [
      [-0.4, 0.55],
      [0.4, 0.55],
      [-0.4, -0.55],
      [0.4, -0.55],
    ]) {
      addWheelWithHub(group, wx, 0.18, wz, 0.18, 0.14, mats);
    }
    enableShadows(group);
    return group;
  }

  if (type === 'container_train') {
    const locoChassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.22, 2.3),
      mats.steelDark
    );
    locoChassis.position.set(0, 0.34, 2.2);
    group.add(locoChassis);

    const locoBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.88, 2.1),
      mats.amberCrane
    );
    locoBody.position.set(0, 0.78, 2.2);
    group.add(locoBody);

    const locoCab = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.45, 0.72),
      mats.steelDark
    );
    locoCab.position.set(0, 1.35, 2.75);
    group.add(locoCab);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.28, 0.08),
      mats.glassOffice
    );
    glass.position.set(0, 1.36, 3.1);
    group.add(glass);

    for (const wz of [1.45, 2.85]) {
      addWheelWithHub(group, -0.46, 0.18, wz, 0.18, 0.14, mats);
      addWheelWithHub(group, 0.46, 0.18, wz, 0.18, 0.14, mats);
    }

    [-0.15, -2.65].forEach((zOff, idx) => {
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(1.02, 0.16, 2.32),
        mats.steelDark
      );
      deck.position.set(0, 0.34, zOff);
      group.add(deck);

      for (const wz of [zOff - 0.78, zOff + 0.78]) {
        addWheelWithHub(group, -0.45, 0.16, wz, 0.16, 0.12, mats);
        addWheelWithHub(group, 0.45, 0.16, wz, 0.16, 0.12, mats);
      }

      if (idx === 0) {
        const box = createDetailedContainerMesh('40hc', 'red', mats);
        box.position.set(0, 0.42, zOff);
        group.add(box);
      } else {
        const c1 = createDetailedContainerMesh('20ft', 'navy', mats);
        c1.position.set(0, 0.42, zOff + 0.58);
        group.add(c1);
        const c2 = createDetailedContainerMesh('tank', 'gray', mats);
        c2.position.set(0, 0.42, zOff - 0.58);
        group.add(c2);
      }
    });

    enableShadows(group);
    return group;
  }

  if (type === 'container_ship') {
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.92, 6.6),
      mats.containerNavy
    );
    hull.position.set(0, 0.35, 0);
    group.add(hull);

    // Lower red anti-fouling hull stripe
    const bootTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.64, 0.22, 6.64),
      mats.containerRed
    );
    bootTop.position.set(0, 0.06, 0);
    group.add(bootTop);

    const bow = new THREE.Mesh(
      new THREE.ConeGeometry(1.3, 1.8, 4),
      mats.containerNavy
    );
    bow.rotation.y = Math.PI / 4;
    bow.rotation.x = Math.PI / 2;
    bow.scale.set(1, 1, 0.55);
    bow.position.set(0, 0.42, 3.9);
    group.add(bow);

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(2.46, 0.14, 6.4),
      mats.wallSlate
    );
    deck.position.set(0, 0.84, 0);
    group.add(deck);

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.6, 1.05),
      mats.wallOffWhite
    );
    bridge.position.set(0, 1.64, -2.35);
    group.add(bridge);

    const bridgeWings = new THREE.Mesh(
      new THREE.BoxGeometry(2.62, 0.34, 0.58),
      mats.wallOffWhite
    );
    bridgeWings.position.set(0, 2.22, -2.2);
    group.add(bridgeWings);

    const bridgeGlass = new THREE.Mesh(
      new THREE.BoxGeometry(2.26, 0.22, 0.1),
      mats.glassOffice
    );
    bridgeGlass.position.set(0, 2.22, -1.88);
    group.add(bridgeGlass);

    const funnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.28, 0.82, 10),
      mats.amberCrane
    );
    funnel.position.set(0, 2.6, -2.65);
    group.add(funnel);

    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.08, 0.95, 6),
      mats.steelLight
    );
    mast.position.set(0, 2.8, -2.12);
    group.add(mast);

    const bayColors: ContainerColorKey[] = ['red', 'orange', 'teal', 'navy', 'forest', 'white'];
    let cIdx = 0;
    for (let row = -0.88; row <= 2.2; row += 1.32) {
      for (let col = -0.66; col <= 0.66; col += 0.66) {
        const tiers = (cIdx + Math.round(row)) % 2 === 0 ? 2 : 3;
        for (let t = 0; t < tiers; t++) {
          const colorKey = bayColors[(cIdx + t) % bayColors.length];
          const cont = createDetailedContainerMesh('20ft', colorKey, mats, 0.54);
          cont.position.set(col, 0.92 + t * 0.47, row);
          group.add(cont);
        }
        cIdx++;
      }
    }

    enableShadows(group);
    return group;
  }

  if (type === 'cargo_aircraft') {
    const fuselageGeo = new THREE.CylinderGeometry(0.45, 0.42, 3.8, 16);
    fuselageGeo.rotateX(Math.PI / 2);
    const fuselage = new THREE.Mesh(fuselageGeo, mats.wallOffWhite);
    fuselage.position.set(0, 0.85, 0);
    group.add(fuselage);

    const noseGeo = new THREE.SphereGeometry(0.45, 14, 12);
    noseGeo.scale(1, 0.95, 1.45);
    const nose = new THREE.Mesh(noseGeo, mats.wallOffWhite);
    nose.position.set(0, 0.85, 1.9);
    group.add(nose);

    const cockpit = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.18, 0.38),
      mats.steelDark
    );
    cockpit.position.set(0, 1.0, 2.08);
    group.add(cockpit);

    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.08, 0.95),
      mats.tealSoft
    );
    wing.position.set(0, 0.78, 0.15);
    group.add(wing);

    for (const ex of [-1.05, 1.05]) {
      const engGeo = new THREE.CylinderGeometry(0.18, 0.15, 0.65, 12);
      engGeo.rotateX(Math.PI / 2);
      const eng = new THREE.Mesh(engGeo, mats.steelLight);
      eng.position.set(ex, 0.62, 0.45);
      group.add(eng);
    }

    const vTail = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.95, 0.72),
      mats.cargoOrange
    );
    vTail.position.set(0, 1.38, -1.65);
    group.add(vTail);

    const hTail = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.06, 0.42),
      mats.wallWarmGray
    );
    hTail.position.set(0, 0.95, -1.72);
    group.add(hTail);

    addWheelWithHub(group, 0, 0.2, 1.4, 0.14, 0.12, mats);
    addWheelWithHub(group, -0.55, 0.2, -0.1, 0.16, 0.14, mats);
    addWheelWithHub(group, 0.55, 0.2, -0.1, 0.16, 0.14, mats);

    enableShadows(group);
    return group;
  }

  // Forklift
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.48, 0.98),
    mats.amberCrane
  );
  body.position.set(0, 0.38, -0.12);
  group.add(body);

  const counterweight = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.44, 0.34),
    mats.steelDark
  );
  counterweight.position.set(0, 0.42, -0.55);
  group.add(counterweight);

  const cage = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.54, 0.56),
    mats.steelDark
  );
  cage.position.set(0, 0.88, -0.05);
  group.add(cage);

  const mast = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 1.25, 0.1),
    mats.steelDark
  );
  mast.position.set(0, 0.76, 0.42);
  group.add(mast);

  for (const fx of [-0.15, 0.15]) {
    const fork = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.05, 0.58),
      mats.steelLight
    );
    fork.position.set(fx, 0.22, 0.72);
    group.add(fork);
  }

  const pallet = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.45, 0.58),
    mats.woodPallet
  );
  pallet.position.set(0, 0.48, 0.78);
  group.add(pallet);

  for (const [wx, wz] of [
    [-0.34, 0.25],
    [0.34, 0.25],
    [-0.34, -0.4],
    [0.34, -0.4],
  ]) {
    addWheelWithHub(group, wx, 0.14, wz, 0.14, 0.12, mats);
  }

  enableShadows(group);
  return group;
}
