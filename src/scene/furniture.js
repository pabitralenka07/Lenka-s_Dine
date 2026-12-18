import * as THREE from 'three';
import { addBoxCollider } from './layout.js';

export const ZONES = [
  {
    id: 'cabana',
    name: 'Beach Cabana',
    color: '#d9a45b',
    minSpend: 19500,
    desc: 'Private draped pavilion right on the sand',
  },
  {
    id: 'sunset-deck',
    name: 'Sunset Deck',
    color: '#e68c55',
    minSpend: 9750,
    desc: 'Intimate seafront tables under festoon lights',
  },
  {
    id: 'ocean-terrace',
    name: 'Ocean Terrace',
    color: '#6ec4c7',
    minSpend: 6500,
    desc: 'Open air, down the steps, beside the pool',
  },
  {
    id: 'window-tables',
    name: 'Window Tables',
    color: '#7c96db',
    minSpend: 5850,
    desc: 'Beside the full-height glass & jali screens',
  },
  {
    id: 'dining-room',
    name: 'Dining Room',
    color: '#d9b56c',
    minSpend: 3900,
    desc: 'Walnut tables and cane armchairs under woven pendants',
  },
  {
    id: 'banquette',
    name: 'Banquette Lounge',
    color: '#c96f6b',
    minSpend: 3250,
    desc: 'Velvet banquette under the carved walnut gallery',
  },
  {
    id: 'bar-counter',
    name: 'Bar Counter',
    color: '#8f8479',
    minSpend: 1950,
    desc: 'Brass bar stools facing the arched bottle niches',
  },
];

export const TABLE_SPECS = [
  // Beach Cabana (2)
  { id: 41, zone: 'cabana', x: -14, z: -22.5, seats: 6, radius: 1.0, bookedSlots: [] },
  { id: 42, zone: 'cabana', x: 14, z: -22.5, seats: 6, radius: 1.0, bookedSlots: [] },

  // Sunset Deck (4 tables, 2-seaters)
  { id: 35, zone: 'sunset-deck', x: -8.5, z: -21.0, seats: 2, radius: 0.65, bookedSlots: ['Tue, 1 Dec|18:30'] },
  { id: 36, zone: 'sunset-deck', x: -2.8, z: -21.0, seats: 2, radius: 0.65, bookedSlots: [] },
  { id: 37, zone: 'sunset-deck', x: 2.8, z: -21.0, seats: 2, radius: 0.65, bookedSlots: [] },
  { id: 38, zone: 'sunset-deck', x: 8.5, z: -21.0, seats: 2, radius: 0.65, bookedSlots: ['Tue, 1 Dec|18:30'] },

  // Ocean Terrace (4 tables beside the plunge pool)
  { id: 24, zone: 'ocean-terrace', x: -10.5, z: -10.0, seats: 4, radius: 0.78, bookedSlots: ['Tue, 1 Dec|18:30'] },
  { id: 25, zone: 'ocean-terrace', x: -3.5, z: -10.0, seats: 4, radius: 0.78, bookedSlots: [] },
  { id: 26, zone: 'ocean-terrace', x: 3.5, z: -10.0, seats: 4, radius: 0.78, bookedSlots: [] },
  { id: 27, zone: 'ocean-terrace', x: 10.5, z: -10.0, seats: 4, radius: 0.78, bookedSlots: ['Tue, 1 Dec|18:30'] },

  // Window Tables (4 tables)
  { id: 18, zone: 'window-tables', x: -13.5, z: -5.4, seats: 4, radius: 0.78, bookedSlots: [] },
  { id: 19, zone: 'window-tables', x: -6.5, z: -5.4, seats: 4, radius: 0.78, bookedSlots: [] },
  { id: 20, zone: 'window-tables', x: 6.5, z: -5.4, seats: 4, radius: 0.78, bookedSlots: ['Tue, 1 Dec|18:30'] },
  { id: 21, zone: 'window-tables', x: 13.5, z: -5.4, seats: 4, radius: 0.78, bookedSlots: [] },

  // Dining Room (6 tables)
  { id: 10, zone: 'dining-room', x: -12.0, z: -1.2, seats: 4, radius: 0.78, bookedSlots: [] },
  { id: 11, zone: 'dining-room', x: -4.2, z: -1.2, seats: 4, radius: 0.78, bookedSlots: [] },
  { id: 12, zone: 'dining-room', x: 4.2, z: -1.2, seats: 4, radius: 0.78, bookedSlots: ['Tue, 1 Dec|18:30'] },
  { id: 13, zone: 'dining-room', x: 12.0, z: -1.2, seats: 4, radius: 0.78, bookedSlots: [] },
  { id: 14, zone: 'dining-room', x: -7.5, z: 3.2, seats: 4, radius: 0.78, bookedSlots: [] },
  { id: 15, zone: 'dining-room', x: 7.5, z: 3.2, seats: 4, radius: 0.78, bookedSlots: [] },

  // Banquette Lounge (3 tables)
  { id: 1, zone: 'banquette', x: -14.2, z: 9.6, seats: 4, radius: 0.68, bookedSlots: [] },
  { id: 2, zone: 'banquette', x: -10.5, z: 9.6, seats: 4, radius: 0.68, bookedSlots: ['Tue, 1 Dec|18:30'] },
  { id: 3, zone: 'banquette', x: -6.8, z: 9.6, seats: 4, radius: 0.68, bookedSlots: [] },

  // Bar Counter (5 stools)
  { id: 51, zone: 'bar-counter', x: 6.0, z: 6.4, seats: 1, radius: 0.35, isBar: true, bookedSlots: ['Tue, 1 Dec|18:30'] },
  { id: 52, zone: 'bar-counter', x: 8.0, z: 6.4, seats: 1, radius: 0.35, isBar: true, bookedSlots: ['Tue, 1 Dec|18:30'] },
  { id: 53, zone: 'bar-counter', x: 10.0, z: 6.4, seats: 1, radius: 0.35, isBar: true, bookedSlots: ['Tue, 1 Dec|18:30'] },
  { id: 54, zone: 'bar-counter', x: 12.0, z: 6.4, seats: 1, radius: 0.35, isBar: true, bookedSlots: ['Tue, 1 Dec|18:30'] },
  { id: 55, zone: 'bar-counter', x: 14.0, z: 6.4, seats: 1, radius: 0.35, isBar: true, bookedSlots: ['Tue, 1 Dec|18:30'] },
];

/**
 * Pure geometry generator for place settings on a round table (shared with check-place-settings.mjs).
 */
export function computePlaceSettingsLayout(tableRadius, seatCount) {
  const items = [];
  const settingRadius = tableRadius - 0.24;
  for (let i = 0; i < seatCount; i++) {
    const angle = (i / seatCount) * Math.PI * 2 + Math.PI / 4;
    const cx = Math.cos(angle) * settingRadius;
    const cz = Math.sin(angle) * settingRadius;
    const tangentX = -Math.sin(angle);
    const tangentZ = Math.cos(angle);
    const inwardX = -Math.cos(angle);
    const inwardZ = -Math.sin(angle);

    items.push({
      seatIndex: i + 1,
      angle,
      plate: { x: cx, z: cz, r: 0.12 },
      glass: {
        x: cx + inwardX * 0.14 + tangentX * 0.1,
        z: cz + inwardZ * 0.14 + tangentZ * 0.1,
        r: 0.045,
      },
      fork: {
        x: cx - tangentX * 0.16,
        z: cz - tangentZ * 0.16,
        r: 0.03,
      },
      knife: {
        x: cx + tangentX * 0.16,
        z: cz + tangentZ * 0.16,
        r: 0.03,
      },
    });
  }
  return { centerLamp: { x: 0, z: 0, r: 0.11 }, items };
}

export function buildFurniture(scene) {
  const group = new THREE.Group();
  group.name = 'furniture-and-tables';

  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x4a2a17, roughness: 0.55 });
  const caneMat = new THREE.MeshStandardMaterial({ color: 0xb98c57, roughness: 0.78 });
  const oliveVelvetMat = new THREE.MeshStandardMaterial({ color: 0x5c6838, roughness: 0.92, metalness: 0 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xcba052, metalness: 0.82, roughness: 0.3 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x7c3e23, roughness: 0.6 });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.25 });
  const napkinMat = new THREE.MeshStandardMaterial({ color: 0xdcccb6, roughness: 0.85 });
  const cutleryMat = new THREE.MeshStandardMaterial({ color: 0xd5d8dc, metalness: 0.85, roughness: 0.2 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.45,
    roughness: 0.05,
  });
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d4,
    emissive: 0xffb75c,
    emissiveIntensity: 1.4,
    roughness: 0.5,
  });

  const interactiveMeshes = [];
  const tableRecords = [];

  TABLE_SPECS.forEach((spec) => {
    const zoneInfo = ZONES.find((z) => z.id === spec.zone);
    const tableGroup = new THREE.Group();
    tableGroup.position.set(spec.x, 0, spec.z);

    // Floor-plan availability ring (toggled visible in Floor plan mode)
    const ringGeo = new THREE.RingGeometry(spec.radius + 0.35, spec.radius + 0.52, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xe2b86d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.03;
    ringMesh.visible = false;
    tableGroup.add(ringMesh);

    if (spec.isBar) {
      // Bar stool
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.74, 10), brassMat);
      stem.position.y = 0.37;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 14), brassMat);
      base.position.y = 0.02;
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.09, 14), leatherMat);
      seat.position.y = 0.76;
      seat.castShadow = true;
      seat.userData = { tableId: spec.id, seatNumber: 1 };
      interactiveMeshes.push(seat);
      tableGroup.add(stem, base, seat);

      tableRecords.push({
        ...spec,
        zoneInfo,
        ringMesh,
        seatViews: [
          {
            seatNumber: 1,
            eye: new THREE.Vector3(spec.x, 1.25, spec.z - 0.15),
            target: new THREE.Vector3(spec.x, 1.2, spec.z + 3.0),
          },
        ],
      });
      group.add(tableGroup);
      return;
    }

    // Round walnut table
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.74, 12), walnutMat);
    pedestal.position.y = 0.37;
    pedestal.castShadow = true;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(spec.radius, spec.radius, 0.05, 24), walnutMat);
    top.position.y = 0.75;
    top.castShadow = true;
    top.receiveShadow = true;
    top.userData = { tableId: spec.id, seatNumber: 1 };
    interactiveMeshes.push(top);
    tableGroup.add(pedestal, top);

    addBoxCollider(
      spec.x - spec.radius * 0.85,
      spec.x + spec.radius * 0.85,
      spec.z - spec.radius * 0.85,
      spec.z + spec.radius * 0.85
    );

    // Center flower-shade table lamp
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.22, 8), walnutMat);
    lampStem.position.y = 0.88;
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.14, 12), lampShadeMat);
    lampShade.position.y = 1.02;
    tableGroup.add(lampStem, lampShade);

    // Place settings & chairs
    const layout = computePlaceSettingsLayout(spec.radius, spec.seats);
    const seatViews = [];

    layout.items.forEach((item) => {
      // Plate, napkin, cutlery & wine glass
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.015, 14), plateMat);
      plate.position.set(item.plate.x, 0.78, item.plate.z);
      const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.11), napkinMat);
      napkin.position.set(item.plate.x, 0.795, item.plate.z);
      napkin.rotation.y = -item.angle;
      const fork = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, 0.14), cutleryMat);
      fork.position.set(item.fork.x, 0.782, item.fork.z);
      fork.rotation.y = -item.angle;
      const knife = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.15), cutleryMat);
      knife.position.set(item.knife.x, 0.782, item.knife.z);
      knife.rotation.y = -item.angle;
      const wineGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.018, 0.14, 10), glassMat);
      wineGlass.position.set(item.glass.x, 0.85, item.glass.z);
      tableGroup.add(plate, napkin, fork, knife, wineGlass);

      // Chair positioned slightly outside table radius (skip back-side chairs on banquette tables)
      const chairDist = spec.radius + 0.42;
      const chX = Math.cos(item.angle) * chairDist;
      const chZ = Math.sin(item.angle) * chairDist;
      const isBanquetteSide = spec.zone === 'banquette' && chZ > 0.2;

      if (!isBanquetteSide) {
        const chairGroup = new THREE.Group();
        chairGroup.position.set(chX, 0, chZ);
        chairGroup.lookAt(0, 0, 0);

        const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), oliveVelvetMat);
        seatCushion.position.y = 0.45;
        seatCushion.castShadow = true;
        seatCushion.userData = { tableId: spec.id, seatNumber: item.seatIndex };
        interactiveMeshes.push(seatCushion);

        const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.06), caneMat);
        backRest.position.set(0, 0.68, -0.2);
        backRest.castShadow = true;
        backRest.userData = { tableId: spec.id, seatNumber: item.seatIndex };
        interactiveMeshes.push(backRest);

        const legGeo = new THREE.CylinderGeometry(0.022, 0.018, 0.44, 6);
        [
          [-0.19, -0.19],
          [0.19, -0.19],
          [-0.19, 0.19],
          [0.19, 0.19],
        ].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(legGeo, walnutMat);
          leg.position.set(lx, 0.22, lz);
          chairGroup.add(leg);
        });

        chairGroup.add(seatCushion, backRest);
        tableGroup.add(chairGroup);
      }

      // Seated eye view looking across the table center toward the opposite side
      const worldChairX = spec.x + chX;
      const worldChairZ = spec.z + chZ;
      seatViews.push({
        seatNumber: item.seatIndex,
        eye: new THREE.Vector3(worldChairX, 1.18, worldChairZ),
        target: new THREE.Vector3(spec.x - chX * 1.4, 0.92, spec.z - chZ * 1.4),
      });
    });

    tableRecords.push({
      ...spec,
      zoneInfo,
      ringMesh,
      seatViews,
    });
    group.add(tableGroup);
  });

  scene.add(group);
  return { group, interactiveMeshes, tableRecords };
}
