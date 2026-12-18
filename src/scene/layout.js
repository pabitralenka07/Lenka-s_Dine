/**
 * FLOOR PLAN MEASUREMENTS (meters, Y-up, -Z faces the ocean & sunset)
 *
 *  Z = -180..-44 : Sea (animated water surface)
 *  Z = -44..-26  : Sand beach strip (loungers, umbrellas, palms)
 *  Z = -26..-17  : Sunset Deck & Beach Cabanas (X = -18..+18)
 *  Z = -17..-8   : Ocean Terrace (X = -18..+18) + Plunge Pool (X = -12..+12, Z = -14.5..-11.8)
 *  Z = -8..+12   : Main Dining Hall (36 m wide: X = -18..+18, 20 m deep, 4.5 m ceiling)
 *                  - Window Tables: Z = -7..-4.5
 *                  - Dining Room:   Z = -3.5..+3.5
 *                  - Banquette Lounge: X = -17..-4, Z = +5.5..+11
 *                  - Bar Counter:      X = +4..+16, Z = +4.5..+10.5
 *  Z = +12..+22  : Forecourt & Entrance (doors at X = -3.2..+3.2, Z = +12)
 *  Z = +22..+28  : Promenade sidewalk & street lamps
 *  Z = +28..+36  : Commercial beach road + pedestrian crossing at X = 0
 *  X < -20 / >20 : Neighboring hotel towers & cafés
 */
import * as THREE from 'three';

export const LAYOUT = {
  hallWidth: 36,
  hallDepth: 20,
  hallHeight: 4.5,
  hallZMin: -8,
  hallZMax: 12,
  terraceZMin: -17,
  deckZMin: -26,
  beachZMin: -44,
  roadZMin: 28,
  roadZMax: 36,
  entranceZ: 12,
  doorHalfWidth: 3.0,
};

/**
 * Axis-aligned collision boxes [minX, maxX, minZ, maxZ] used by the walking camera.
 */
export const COLLIDERS = [
  // Side walls of the dining hall
  { minX: -18.4, maxX: -17.6, minZ: -8.2, maxZ: 12.2 },
  { minX: 17.6, maxX: 18.4, minZ: -8.2, maxZ: 12.2 },
  // Front facade walls either side of the central sliding doors
  { minX: -18.2, maxX: -3.1, minZ: 11.6, maxZ: 12.4 },
  { minX: 3.1, maxX: 18.2, minZ: 11.6, maxZ: 12.4 },
  // Sea-side glass wall (openings at X = -4..+4 and side terrace steps)
  { minX: -18.0, maxX: -4.2, minZ: -8.3, maxZ: -7.7 },
  { minX: 4.2, maxX: 18.0, minZ: -8.3, maxZ: -7.7 },
  // Bar counter body
  { minX: 4.2, maxX: 16.0, minZ: 6.2, maxZ: 8.6 },
  // Banquette lounge bench
  { minX: -16.6, maxX: -4.4, minZ: 10.6, maxZ: 11.8 },
  // Plunge pool basins flanking the central stepping-stone bridge (X = -2..+2)
  { minX: -12.0, maxX: -2.0, minZ: -14.6, maxZ: -11.7 },
  { minX: 2.0, maxX: 12.0, minZ: -14.6, maxZ: -11.7 },
];

export function addBoxCollider(minX, maxX, minZ, maxZ) {
  COLLIDERS.push({ minX, maxX, minZ, maxZ });
}

export function buildBaseGround(scene) {
  const group = new THREE.Group();
  group.name = 'base-layout';

  // Sand terrain extending across beach and behind neighbors
  const sandGeo = new THREE.PlaneGeometry(240, 140);
  const sandMat = new THREE.MeshStandardMaterial({
    color: 0xc29b6c,
    roughness: 0.92,
    metalness: 0.02,
  });
  const sand = new THREE.Mesh(sandGeo, sandMat);
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(0, -0.08, -10);
  sand.receiveShadow = true;
  group.add(sand);

  // Promenade & forecourt stone ground
  const promGeo = new THREE.PlaneGeometry(180, 16);
  const promMat = new THREE.MeshStandardMaterial({
    color: 0x6f5d49,
    roughness: 0.85,
  });
  const promenade = new THREE.Mesh(promGeo, promMat);
  promenade.rotation.x = -Math.PI / 2;
  promenade.position.set(0, 0, 20);
  promenade.receiveShadow = true;
  group.add(promenade);

  // Asphalt road
  const roadGeo = new THREE.PlaneGeometry(200, 8.5);
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x2a292b,
    roughness: 0.88,
  });
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.01, 32);
  road.receiveShadow = true;
  group.add(road);

  // Pedestrian crosswalk stripes at X = 0
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd3,
    roughness: 0.7,
  });
  const stripeGeo = new THREE.PlaneGeometry(0.65, 5.4);
  for (let i = -3; i <= 3; i++) {
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(i * 1.15, 0.02, 32);
    group.add(stripe);
  }

  // Flagstone walkway from promenade to entrance doors
  const pathGeo = new THREE.BoxGeometry(6.6, 0.06, 16);
  const pathMat = new THREE.MeshStandardMaterial({
    color: 0x85715c,
    roughness: 0.78,
  });
  const path = new THREE.Mesh(pathGeo, pathMat);
  path.position.set(0, 0.01, 20);
  path.receiveShadow = true;
  group.add(path);

  scene.add(group);
  return group;
}
