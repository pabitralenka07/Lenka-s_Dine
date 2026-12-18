import * as THREE from 'three';

function createTowerFacadeTexture(seed) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = seed % 2 === 0 ? '#2b2a2d' : '#35312c';
  ctx.fillRect(0, 0, 256, 512);

  const cols = 6;
  const rows = 14;
  const padX = 10;
  const padY = 10;
  const w = (256 - padX * (cols + 1)) / cols;
  const h = (512 - padY * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hash = Math.sin((r + 1) * 17.3 + (c + 1) * 31.7 + seed * 9.1) * 10000;
      const lit = hash - Math.floor(hash) > 0.42;
      ctx.fillStyle = lit ? '#f7d49b' : '#1b1d22';
      ctx.fillRect(padX + c * (w + padX), padY + r * (h + padY), w, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAwningTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#d8643a' : '#f4ebdc';
    ctx.fillRect(i * 16, 0, 16, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildStreetAndBeach(scene) {
  const group = new THREE.Group();
  group.name = 'street-and-beach';

  // 14 hotel towers flanking the strip
  const facadeTexA = createTowerFacadeTexture(1);
  const facadeTexB = createTowerFacadeTexture(2);
  const towerMats = [
    new THREE.MeshStandardMaterial({
      map: facadeTexA,
      emissive: 0xffc677,
      emissiveMap: facadeTexA,
      emissiveIntensity: 0.45,
      roughness: 0.55,
    }),
    new THREE.MeshStandardMaterial({
      map: facadeTexB,
      emissive: 0xffc677,
      emissiveMap: facadeTexB,
      emissiveIntensity: 0.45,
      roughness: 0.55,
    }),
  ];

  const towerPositions = [
    [-28, 16, 22, 10, 28, 12],
    [-40, 18, 22, 12, 34, 12],
    [-54, 14, 22, 11, 24, 11],
    [-68, 20, 24, 13, 38, 12],
    [-30, -4, 22, 10, 24, 10],
    [-46, -6, 22, 11, 30, 11],
    [-62, -2, 22, 12, 26, 12],
    [28, 16, 22, 10, 30, 12],
    [42, 18, 22, 12, 36, 12],
    [56, 14, 22, 11, 26, 11],
    [70, 19, 24, 13, 34, 12],
    [32, -4, 22, 10, 26, 10],
    [48, -6, 22, 11, 32, 11],
    [64, -2, 22, 12, 24, 12],
  ];

  towerPositions.forEach(([x, z, _unused, w, h, d], idx) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMats[idx % 2]);
    mesh.position.set(x, h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  // Neighboring cafés with striped awnings
  const awningMat = new THREE.MeshStandardMaterial({
    map: createAwningTexture(),
    roughness: 0.75,
  });
  const shopfrontMat = new THREE.MeshStandardMaterial({
    color: 0xffd79e,
    emissive: 0xffaa44,
    emissiveIntensity: 0.7,
    roughness: 0.3,
  });

  [-26, -38, 26, 38].forEach((x) => {
    const cafe = new THREE.Mesh(
      new THREE.BoxGeometry(9, 4.2, 7),
      new THREE.MeshStandardMaterial({ color: 0xc2ab8e, roughness: 0.85 })
    );
    cafe.position.set(x, 2.1, 14);
    cafe.castShadow = true;
    group.add(cafe);

    const windowGlow = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.4), shopfrontMat);
    windowGlow.position.set(x, 1.8, 17.52);
    group.add(windowGlow);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.15, 2.2), awningMat);
    awning.position.set(x, 3.4, 18.4);
    awning.rotation.x = 0.28;
    group.add(awning);
  });

  // Instanced Palm Trees along promenade & beach
  const palmCoords = [];
  for (let x = -56; x <= 56; x += 11) {
    if (Math.abs(x) > 8) palmCoords.push([x, 24.5, 1]);
  }
  for (let x = -55; x <= 55; x += 12) {
    if (Math.abs(x) > 17) palmCoords.push([x, -28 + (Math.abs(x) % 5), 1.1]);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.28, 6.2, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6a4b32, roughness: 0.9 });
  const frondGeo = new THREE.ConeGeometry(2.3, 1.6, 6);
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x2f5a2b, roughness: 0.8 });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmCoords.length);
  const crowns = new THREE.InstancedMesh(frondGeo, frondMat, palmCoords.length);
  trunks.castShadow = true;
  crowns.castShadow = true;

  const dummy = new THREE.Object3D();
  palmCoords.forEach(([x, z, s], i) => {
    dummy.position.set(x, 3.1 * s, z);
    dummy.rotation.set(0.05 * Math.sin(x), i * 0.8, 0.04 * Math.cos(z));
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 0.12, 6.2 * s, z);
    dummy.rotation.set(0, i * 0.8, 0);
    dummy.scale.set(s * 1.1, s * 0.9, s * 1.1);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  });
  group.add(trunks, crowns);

  // Street lamps along the promenade
  const poleGeo = new THREE.CylinderGeometry(0.07, 0.09, 4.4, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x22201e, metalness: 0.6, roughness: 0.4 });
  const bulbGeo = new THREE.SphereGeometry(0.22, 10, 8);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe4b3,
    emissive: 0xffb85c,
    emissiveIntensity: 1.5,
  });

  const lampXs = [-45, -30, -15, -6, 6, 15, 30, 45];
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampXs.length);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampXs.length);
  lampXs.forEach((x, i) => {
    dummy.position.set(x, 2.2, 26.5);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 4.45, 26.5);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  });
  group.add(poles, bulbs);

  // Instanced Beach Umbrellas & Loungers on sand strip
  const umbrellaSpots = [];
  for (let x = -48; x <= 48; x += 8) {
    if (Math.abs(x) < 16) continue;
    umbrellaSpots.push([x, -34]);
    umbrellaSpots.push([x + 3, -39]);
  }
  const umbPoleGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.3, 6);
  const umbTopGeo = new THREE.ConeGeometry(1.75, 0.65, 8);
  const umbTopMat = new THREE.MeshStandardMaterial({ color: 0xe9dec9, roughness: 0.85 });
  const loungerGeo = new THREE.BoxGeometry(0.85, 0.25, 2.0);
  const loungerMat = new THREE.MeshStandardMaterial({ color: 0x9b6b3f, roughness: 0.75 });

  const umbPoles = new THREE.InstancedMesh(umbPoleGeo, poleMat, umbrellaSpots.length);
  const umbTops = new THREE.InstancedMesh(umbTopGeo, umbTopMat, umbrellaSpots.length);
  const loungers = new THREE.InstancedMesh(loungerGeo, loungerMat, umbrellaSpots.length);
  umbTops.castShadow = true;

  umbrellaSpots.forEach(([x, z], i) => {
    dummy.position.set(x, 1.15, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    umbPoles.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 2.35, z);
    dummy.updateMatrix();
    umbTops.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 1.1, 0.12, z);
    dummy.rotation.set(-0.08, 0, 0);
    dummy.updateMatrix();
    loungers.setMatrixAt(i, dummy.matrix);
  });
  group.add(umbPoles, umbTops, loungers);

  scene.add(group);
  return group;
}
