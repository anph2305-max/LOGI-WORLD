import * as THREE from 'three';
import { BuildingData } from '../types/logistics';
import { WorldMaterials } from './materials';
import {
  ContainerColorKey,
  ContainerVisualVariant,
  createDetailedContainerMesh,
  createVehicleMesh,
} from './vehicleMeshes';

export interface BuiltBuilding {
  group: THREE.Group;
  collider: THREE.Mesh;
  ring: THREE.Mesh;
  animatedParts: {
    gantryTrolley?: THREE.Object3D;
    rtgTrolley?: THREE.Object3D;
    radarDish?: THREE.Object3D;
    berthedShip?: THREE.Object3D;
    steamPuffs?: THREE.Object3D[];
  };
}

function addBasePad(
  group: THREE.Group,
  w: number,
  d: number,
  mat: THREE.Material
) {
  const pad = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), mat);
  pad.position.set(0, 0.12, 0);
  pad.receiveShadow = true;
  pad.castShadow = true;
  group.add(pad);
}

function addDockDoors(
  group: THREE.Group,
  count: number,
  zPos: number,
  yPos: number,
  spacing: number,
  mat: THREE.Material
) {
  const startX = -((count - 1) * spacing) / 2;
  for (let i = 0; i < count; i++) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.05, 0.12), mat);
    door.position.set(startX + i * spacing, yPos, zPos);
    group.add(door);
  }
}

function addSizedContainerStack(
  group: THREE.Group,
  x: number,
  z: number,
  tiers: number,
  sizeType: ContainerVisualVariant,
  mats: WorldMaterials,
  rotated = false
) {
  const palette: ContainerColorKey[] = ['red', 'navy', 'orange', 'forest', 'teal', 'gray', 'white'];
  const tierH = sizeType === '40hc' ? 0.96 : 0.85;
  for (let t = 0; t < tiers; t++) {
    const colorKey =
      sizeType === 'reefer'
        ? 'white'
        : palette[(Math.abs(Math.round(x * 3 + z * 5)) + t) % palette.length];
    const cont = createDetailedContainerMesh(sizeType, colorKey, mats);
    cont.position.set(x, 0.24 + t * (tierH + 0.03), z);
    if (rotated) cont.rotation.y = Math.PI / 2;
    group.add(cont);
  }
}

export function createBuildingMesh(
  data: BuildingData,
  mats: WorldMaterials
): BuiltBuilding {
  const group = new THREE.Group();
  group.position.set(data.position[0], 0, data.position[2]);
  const [bw, bh, bd] = data.size;
  const animatedParts: BuiltBuilding['animatedParts'] = {};

  switch (data.id) {
    case 'supplier': {
      addBasePad(group, bw + 0.8, bd + 0.8, mats.terrainQuay);
      // 3 Cylindrical raw material silos with connecting overhead auger
      for (let i = -1; i <= 1; i++) {
        const silo = new THREE.Mesh(
          new THREE.CylinderGeometry(0.76, 0.76, 3.1, 16),
          mats.wallOffWhite
        );
        silo.position.set(i * 1.65 - 0.6, 1.78, -0.95);
        group.add(silo);
        const cap = new THREE.Mesh(
          new THREE.ConeGeometry(0.8, 0.68, 16),
          mats.sageGreen
        );
        cap.position.set(i * 1.65 - 0.6, 3.66, -0.95);
        group.add(cap);
      }
      const auger = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.24, 0.28),
        mats.steelDark
      );
      auger.position.set(-0.6, 3.45, -0.95);
      group.add(auger);

      // Loading shed & aggregate yard
      const shed = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.75, 2.0),
        mats.wallWarmGray
      );
      shed.position.set(1.0, 1.1, 1.1);
      group.add(shed);
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(3.45, 0.22, 2.25),
        mats.sageGreen
      );
      roof.position.set(1.0, 2.05, 1.1);
      group.add(roof);
      break;
    }

    case 'factory': {
      addBasePad(group, bw + 0.8, bd + 0.8, mats.terrainQuay);
      // Main manufacturing plant
      const hall = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 2.35, 4.3),
        mats.wallOffWhite
      );
      hall.position.set(-0.4, 1.4, 0);
      group.add(hall);

      // Sawtooth roof ridges + skylight glass bands
      for (let i = -1; i <= 1; i++) {
        const saw = new THREE.Mesh(
          new THREE.BoxGeometry(1.72, 0.72, 4.1),
          mats.cargoOrange
        );
        saw.position.set(-0.4 + i * 1.8, 2.82, 0);
        saw.rotation.z = 0.28;
        group.add(saw);

        const clerestory = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.42, 3.8),
          mats.glassOffice
        );
        clerestory.position.set(-0.4 + i * 1.8 + 0.75, 2.74, 0);
        group.add(clerestory);
      }

      // Side raw material intake annex
      const annex = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.8, 2.4),
        mats.wallWarmGray
      );
      annex.position.set(-3.4, 1.14, 0.4);
      group.add(annex);

      // Twin industrial smokestacks with warning stripes & steam puffs
      const puffs: THREE.Object3D[] = [];
      for (const cx of [1.95, 2.75]) {
        const stack = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.36, 3.9, 12),
          mats.steelDark
        );
        stack.position.set(cx, 2.18, -1.55);
        group.add(stack);

        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.31, 0.45, 12),
          mats.amberCrane
        );
        band.position.set(cx, 3.55, -1.55);
        group.add(band);

        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 10, 10),
          mats.wallOffWhite
        );
        puff.position.set(cx, 4.45, -1.55);
        group.add(puff);
        puffs.push(puff);
      }
      animatedParts.steamPuffs = puffs;
      addDockDoors(group, 3, 2.18, 0.9, 1.4, mats.steelDark);
      break;
    }

    case 'packaging': {
      addBasePad(group, bw + 0.6, bd + 0.6, mats.terrainQuay);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 2.05, 3.7),
        mats.wallWarmGray
      );
      body.position.set(0, 1.26, 0);
      group.add(body);
      // Gabled pitched roof (distinct from factory sawtooth)
      const roofGeo = new THREE.CylinderGeometry(2.2, 2.2, 4.6, 3);
      roofGeo.rotateZ(Math.PI / 2);
      const gable = new THREE.Mesh(roofGeo, mats.cargoOrange);
      gable.scale.set(1, 0.42, 1);
      gable.position.set(0, 2.55, 0);
      group.add(gable);

      for (let i = 0; i < 3; i++) {
        const pal = new THREE.Mesh(
          new THREE.BoxGeometry(0.78, 0.66, 0.78),
          mats.woodPallet
        );
        pal.position.set(-1.3 + i * 1.1, 0.56, 2.15);
        group.add(pal);
      }
      addDockDoors(group, 2, 1.88, 0.85, 1.6, mats.steelDark);
      break;
    }

    case 'warehouse': {
      // High-bay Export Warehouse: Tall pitched roof, loading canopy, exterior racking bay & forklift
      addBasePad(group, bw + 0.8, bd + 0.8, mats.terrainQuay);
      const mainHall = new THREE.Mesh(
        new THREE.BoxGeometry(5.8, 2.9, 4.4),
        mats.wallOffWhite
      );
      mainHall.position.set(-0.3, 1.69, -0.35);
      group.add(mainHall);

      const roofCap = new THREE.Mesh(
        new THREE.BoxGeometry(6.1, 0.34, 4.7),
        mats.tealSoft
      );
      roofCap.position.set(-0.3, 3.3, -0.35);
      group.add(roofCap);

      // Clerestory window band
      const winBand = new THREE.Mesh(
        new THREE.BoxGeometry(5.88, 0.38, 4.46),
        mats.glassOffice
      );
      winBand.position.set(-0.3, 2.65, -0.35);
      group.add(winBand);

      // Dock canopy overhang
      const dockAwning = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.14, 0.85),
        mats.steelDark
      );
      dockAwning.position.set(-0.3, 1.85, 2.2);
      group.add(dockAwning);

      addDockDoors(group, 4, 1.88, 0.92, 1.28, mats.steelDark);

      const fk = createVehicleMesh('forklift', mats);
      fk.position.set(-2.3, 0.24, 2.5);
      fk.scale.setScalar(0.85);
      group.add(fk);
      break;
    }

    case 'distribution': {
      // Regional Distribution Center: Distinct T-shaped cross-dock with curved barrel roof & dual-side docks
      addBasePad(group, bw + 0.9, bd + 0.8, mats.terrainQuay);
      const spine = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 2.15, 2.8),
        mats.wallOffWhite
      );
      spine.position.set(0, 1.32, 0.4);
      group.add(spine);

      const barrelGeo = new THREE.CylinderGeometry(1.5, 1.5, 6.5, 12, 1, false, 0, Math.PI);
      barrelGeo.rotateZ(Math.PI / 2);
      const barrelRoof = new THREE.Mesh(barrelGeo, mats.oceanBlue);
      barrelRoof.scale.set(1, 0.45, 1);
      barrelRoof.position.set(0, 2.4, 0.4);
      group.add(barrelRoof);

      // Perpendicular cross-dock office wing
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 2.5, 2.2),
        mats.wallWarmGray
      );
      wing.position.set(-1.8, 1.48, -1.6);
      group.add(wing);

      const wingGlass = new THREE.Mesh(
        new THREE.BoxGeometry(2.46, 0.7, 1.8),
        mats.glassOffice
      );
      wingGlass.position.set(-1.8, 2.15, -1.6);
      group.add(wingGlass);

      addDockDoors(group, 4, 1.82, 0.88, 1.35, mats.steelDark);
      const van = createVehicleMesh('dry_van_truck', mats);
      van.position.set(2.1, 0.24, 2.35);
      van.scale.setScalar(0.75);
      group.add(van);
      break;
    }

    case 'importer': {
      // Buyer / Importer Hub: Stepped L-shaped receiving complex with glass reception pavilion
      addBasePad(group, bw + 0.8, bd + 0.8, mats.terrainQuay);
      const warehouseWing = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 2.5, 4.4),
        mats.wallOffWhite
      );
      warehouseWing.position.set(-0.9, 1.48, -0.2);
      group.add(warehouseWing);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(4.65, 0.26, 4.65),
        mats.sageGreen
      );
      roof.position.set(-0.9, 2.86, -0.2);
      group.add(roof);

      // Front glass import office wing
      const officeWing = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.1, 2.6),
        mats.glassOffice
      );
      officeWing.position.set(2.1, 1.28, 0.6);
      group.add(officeWing);
      const officeRoof = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.2, 2.8),
        mats.steelDark
      );
      officeRoof.position.set(2.1, 2.42, 0.6);
      group.add(officeRoof);

      addDockDoors(group, 3, 2.02, 0.9, 1.25, mats.steelDark);
      break;
    }

    case 'fulfillment': {
      addBasePad(group, bw + 0.8, bd + 0.8, mats.terrainQuay);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 2.4, 4.3),
        mats.wallOffWhite
      );
      body.position.set(0, 1.44, 0);
      group.add(body);
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(5.72, 0.45, 4.42),
        mats.cargoOrange
      );
      band.position.set(0, 2.45, 0);
      group.add(band);
      for (let x = -1.6; x <= 1.6; x += 1.6) {
        const solar = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 0.08, 2.4),
          mats.steelDark
        );
        solar.position.set(x, 2.82, 0);
        solar.rotation.x = 0.2;
        group.add(solar);
      }
      const van = createVehicleMesh('delivery_van', mats);
      van.position.set(1.8, 0.24, 2.65);
      van.rotation.y = Math.PI / 2;
      group.add(van);
      break;
    }

    case 'truck_terminal': {
      addBasePad(group, bw + 0.8, bd + 0.8, mats.terrainQuay);
      // Dispatch control office + raised observation box
      const office = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 2.1, 2.4),
        mats.wallOffWhite
      );
      office.position.set(-1.9, 1.29, -1.1);
      group.add(office);
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.95, 1.6),
        mats.glassOffice
      );
      tower.position.set(-1.9, 2.82, -1.1);
      group.add(tower);
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.22, 2.0),
        mats.oceanBlue
      );
      cap.position.set(-1.9, 3.4, -1.1);
      group.add(cap);

      // Fueling & inspection canopy
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.2, 2.2),
        mats.cargoOrange
      );
      canopy.position.set(1.3, 1.9, 1.1);
      group.add(canopy);
      for (const px of [0.2, 2.4]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.1, 0.1, 1.7, 8),
          mats.steelDark
        );
        post.position.set(px, 1.05, 1.1);
        group.add(post);
      }

      // Parked container truck + reefer truck
      const parked1 = createVehicleMesh('container_truck', mats, 'teal');
      parked1.position.set(1.3, 0.24, -0.9);
      parked1.scale.setScalar(0.82);
      group.add(parked1);

      const parked2 = createVehicleMesh('reefer_truck', mats);
      parked2.position.set(-0.2, 0.24, 1.2);
      parked2.scale.setScalar(0.78);
      group.add(parked2);
      break;
    }

    case 'rail_terminal': {
      addBasePad(group, bw + 0.8, bd + 0.8, mats.railBed);
      for (const rz of [-0.45, 0.45]) {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(bw + 0.4, 0.1, 0.12),
          mats.steelLight
        );
        rail.position.set(0, 0.29, rz);
        group.add(rail);
      }
      for (const gx of [-2.4, 2.4]) {
        for (const gz of [-1.8, 1.8]) {
          const leg = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 3.1, 0.24),
            mats.steelDark
          );
          leg.position.set(gx, 1.78, gz);
          group.add(leg);
        }
      }
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(5.8, 0.36, 4.0),
        mats.amberCrane
      );
      beam.position.set(0, 3.35, 0);
      group.add(beam);
      addSizedContainerStack(group, 0, -1.65, 2, '40ft', mats, true);
      break;
    }

    case 'container_yard': {
      addBasePad(group, bw + 0.8, bd + 0.8, mats.terrainQuay);
      // Mixed 40'HC, 40'GP, 20'GP, Reefer, Flat Rack, and ISO Tank stacks
      addSizedContainerStack(group, -2.8, -1.6, 3, '40hc', mats);
      addSizedContainerStack(group, -1.4, -1.6, 2, 'reefer', mats);
      addSizedContainerStack(group, 0.0, -2.0, 3, '20ft', mats);
      addSizedContainerStack(group, 0.0, -0.7, 2, 'tank', mats);
      addSizedContainerStack(group, 1.4, -1.6, 3, '40ft', mats);
      addSizedContainerStack(group, 2.8, -1.6, 2, 'flat_rack', mats);

      addSizedContainerStack(group, -2.8, 1.5, 2, '20ft', mats);
      addSizedContainerStack(group, -1.4, 1.5, 3, '40ft', mats);
      addSizedContainerStack(group, 0.0, 1.5, 2, 'reefer', mats);
      addSizedContainerStack(group, 2.4, 1.5, 2, '40hc', mats, true);

      // Rubber-Tired Gantry (RTG) Crane straddling a container row
      const rtg = new THREE.Group();
      rtg.position.set(-1.4, 0.24, -1.6);
      for (const rx of [-1.6, 1.6]) {
        for (const rz of [-1.2, 1.2]) {
          const leg = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 3.4, 0.18),
            mats.oceanBlue
          );
          leg.position.set(rx, 1.7, rz);
          rtg.add(leg);
        }
        const tire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.28, 0.24, 10),
          mats.rubberTire
        );
        tire.rotation.z = Math.PI / 2;
        tire.position.set(rx, 0.28, 0);
        rtg.add(tire);
      }
      const rtgBeam = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.34, 2.7),
        mats.oceanBlue
      );
      rtgBeam.position.set(0, 3.45, 0);
      rtg.add(rtgBeam);

      const rtgTrolley = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.24, 1.2),
        mats.amberCrane
      );
      rtgTrolley.position.set(0, 3.2, 0);
      rtg.add(rtgTrolley);
      animatedParts.rtgTrolley = rtgTrolley;
      group.add(rtg);

      // Yard floodlight mast
      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.14, 4.6, 8),
        mats.steelLight
      );
      mast.position.set(3.6, 2.5, 2.4);
      group.add(mast);
      break;
    }

    case 'seaport': {
      addBasePad(group, bw + 1.2, bd + 0.9, mats.terrainQuay);
      // Heavy concrete quay edge + rubber fenders + bollards
      const apron = new THREE.Mesh(
        new THREE.BoxGeometry(bw + 1.2, 0.6, 1.3),
        mats.steelDark
      );
      apron.position.set(0, 0.3, bd / 2 - 0.15);
      group.add(apron);

      // Crane rail tracks along quay
      for (const rz of [0.1, 1.9]) {
        const cRail = new THREE.Mesh(
          new THREE.BoxGeometry(bw + 0.6, 0.08, 0.12),
          mats.steelLight
        );
        cRail.position.set(0, 0.28, rz);
        group.add(cRail);
      }

      // Mooring bollards on quay edge
      for (let bx = -4.2; bx <= 4.2; bx += 2.1) {
        const bollard = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.15, 0.35, 8),
          mats.amberCrane
        );
        bollard.position.set(bx, 0.72, bd / 2 + 0.25);
        group.add(bollard);
      }

      // 2 Articulated Ship-to-Shore (STS) Container Cranes
      for (let i = 0; i < 2; i++) {
        const cx = -2.4 + i * 4.8;
        const crane = new THREE.Group();
        crane.position.set(cx, 0.24, 1.0);
        for (const lx of [-0.92, 0.92]) {
          for (const lz of [-0.9, 0.9]) {
            const leg = new THREE.Mesh(
              new THREE.BoxGeometry(0.24, 5.4, 0.24),
              mats.amberCrane
            );
            leg.position.set(lx, 2.7, lz);
            crane.add(leg);
          }
          // Cross tie beam
          const tie = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.18, 1.9),
            mats.amberCrane
          );
          tie.position.set(lx, 2.4, 0);
          crane.add(tie);
        }
        // Apex A-frame top + machinery house
        const apex = new THREE.Mesh(
          new THREE.BoxGeometry(2.1, 0.9, 1.4),
          mats.wallOffWhite
        );
        apex.position.set(0, 5.65, -0.4);
        crane.add(apex);

        // Long horizontal boom over water
        const boom = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.42, 7.2),
          mats.amberCrane
        );
        boom.position.set(0, 5.25, 1.6);
        crane.add(boom);

        // Animated trolley + operator cab + hoisted container
        const trolley = new THREE.Group();
        trolley.position.set(0, 5.0, 2.0);
        const cab = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.45, 0.65),
          mats.glassOffice
        );
        cab.position.set(0.42, -0.35, 0);
        trolley.add(cab);
        const spreader = new THREE.Mesh(
          new THREE.BoxGeometry(0.88, 0.22, 1.65),
          mats.steelDark
        );
        spreader.position.set(0, -1.5, 0);
        trolley.add(spreader);
        const hoistedBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.8, 0.7, 1.55),
          i === 0 ? mats.tealSoft : mats.cargoOrange
        );
        hoistedBox.position.set(0, -1.96, 0);
        trolley.add(hoistedBox);

        const cable = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 1.5, 0.1),
          mats.steelLight
        );
        cable.position.set(0, -0.75, 0);
        trolley.add(cable);
        crane.add(trolley);
        if (i === 0) animatedParts.gantryTrolley = trolley;
        group.add(crane);
      }

      // Berthed Container Ship docked alongside the quay
      const berthedShip = createVehicleMesh('container_ship', mats);
      berthedShip.position.set(0, 0.02, 5.95);
      berthedShip.rotation.y = Math.PI / 2;
      group.add(berthedShip);
      animatedParts.berthedShip = berthedShip;
      break;
    }

    case 'airport': {
      addBasePad(group, bw + 1.0, bd + 0.8, mats.terrainQuay);
      const hangar = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 2.6, 3.8),
        mats.wallOffWhite
      );
      hangar.position.set(-1.4, 1.54, -1.4);
      group.add(hangar);
      const hangarRoof = new THREE.Mesh(
        new THREE.CylinderGeometry(1.9, 1.9, 5.2, 14, 1, false, 0, Math.PI),
        mats.tealSoft
      );
      hangarRoof.rotation.z = Math.PI / 2;
      hangarRoof.scale.set(0.55, 1, 1);
      hangarRoof.position.set(-1.4, 2.8, -1.4);
      group.add(hangarRoof);

      const towerShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.6, 4.5, 12),
        mats.wallWarmGray
      );
      towerShaft.position.set(2.8, 2.48, -2.0);
      group.add(towerShaft);
      const towerCab = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.72, 0.9, 12),
        mats.glassOffice
      );
      towerCab.position.set(2.8, 5.05, -2.0);
      group.add(towerCab);
      const radar = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.25, 0.14),
        mats.amberCrane
      );
      radar.position.set(2.8, 5.75, -2.0);
      group.add(radar);
      animatedParts.radarDish = radar;

      const plane = createVehicleMesh('cargo_aircraft', mats);
      plane.position.set(0.6, 0.24, 1.9);
      plane.rotation.y = Math.PI / 2;
      group.add(plane);
      break;
    }

    case 'freight_forwarder': {
      addBasePad(group, bw + 0.6, bd + 0.6, mats.terrainQuay);
      const lower = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 2.2, 3.6),
        mats.wallOffWhite
      );
      lower.position.set(0, 1.34, 0);
      group.add(lower);
      const upper = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 2.5, 2.8),
        mats.glassOffice
      );
      upper.position.set(-0.3, 3.65, -0.2);
      group.add(upper);
      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.3, 3.0),
        mats.tealSoft
      );
      crown.position.set(-0.3, 5.02, -0.2);
      group.add(crown);
      break;
    }

    case 'bank': {
      addBasePad(group, bw + 0.6, bd + 0.6, mats.terrainQuay);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 2.8, 3.2),
        mats.wallOffWhite
      );
      body.position.set(0, 1.64, -0.2);
      group.add(body);
      for (let i = -1.3; i <= 1.3; i += 0.86) {
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.2, 2.6, 12),
          mats.wallWarmGray
        );
        col.position.set(i, 1.54, 1.58);
        group.add(col);
      }
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(4.3, 0.45, 3.9),
        mats.steelDark
      );
      roof.position.set(0, 3.22, 0.1);
      group.add(roof);
      break;
    }

    case 'insurance': {
      addBasePad(group, bw + 0.5, bd + 0.5, mats.terrainQuay);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 2.4, 3.2),
        mats.wallOffWhite
      );
      body.position.set(0, 1.44, 0);
      group.add(body);
      const atrium = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 2.8, 1.8),
        mats.glassOffice
      );
      atrium.position.set(0.4, 1.64, 0.8);
      group.add(atrium);
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 0.24, 3.4),
        mats.sageGreen
      );
      trim.position.set(0, 2.75, 0);
      group.add(trim);
      break;
    }

    case 'customs': {
      addBasePad(group, bw + 0.9, bd + 0.8, mats.terrainQuay);
      // Customs administration office with glass check booth + flagpole
      const office = new THREE.Mesh(
        new THREE.BoxGeometry(2.7, 2.3, 3.8),
        mats.wallOffWhite
      );
      office.position.set(-1.5, 1.39, 0);
      group.add(office);
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.28, 4.1),
        mats.amberCrane
      );
      roof.position.set(-1.5, 2.68, 0);
      group.add(roof);

      const flagpole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.06, 2.2, 6),
        mats.steelLight
      );
      flagpole.position.set(-2.2, 3.8, 1.3);
      group.add(flagpole);
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.42, 0.06),
        mats.oceanBlue
      );
      flag.position.set(-1.82, 4.65, 1.3);
      group.add(flag);

      // Drive-through X-Ray Container Scanner Arch + Barrier Gate
      const archLeft = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 2.6, 0.7),
        mats.steelDark
      );
      archLeft.position.set(0.35, 1.54, 0.35);
      group.add(archLeft);
      const archRight = archLeft.clone();
      archRight.position.set(2.55, 1.54, 0.35);
      group.add(archRight);
      const archTop = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.52, 0.95),
        mats.amberCrane
      );
      archTop.position.set(1.45, 2.95, 0.35);
      group.add(archTop);

      // Barrier arm
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.08, 0.08),
        mats.amberCrane
      );
      arm.position.set(1.45, 1.0, 1.75);
      group.add(arm);
      break;
    }

    case 'retail': {
      addBasePad(group, bw + 0.6, bd + 0.6, mats.terrainQuay);
      const store = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 2.3, 3.6),
        mats.wallOffWhite
      );
      store.position.set(0, 1.39, -0.2);
      group.add(store);
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 1.35, 0.14),
        mats.glassOffice
      );
      glass.position.set(0, 1.0, 1.6);
      group.add(glass);
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.22, 1.0),
        mats.sageGreen
      );
      awning.position.set(0, 1.85, 2.0);
      awning.rotation.x = 0.22;
      group.add(awning);
      const van = createVehicleMesh('delivery_van', mats);
      van.position.set(-1.9, 0.24, 2.4);
      van.rotation.y = Math.PI / 2;
      group.add(van);
      break;
    }
  }

  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // Ground selection/hover highlight ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(Math.max(bw, bd) * 0.54, Math.max(bw, bd) * 0.63, 40),
    new THREE.MeshBasicMaterial({
      color: data.accentColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.28;
  group.add(ring);

  // Invisible simplified proxy collider on Layer 1 for fast raycasting
  const collider = new THREE.Mesh(
    new THREE.BoxGeometry(bw + 0.7, bh + 1.4, bd + 0.7),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  collider.position.set(0, (bh + 1.4) / 2, 0);
  collider.layers.set(1);
  collider.userData.buildingId = data.id;
  group.add(collider);

  return { group, collider, ring, animatedParts };
}
