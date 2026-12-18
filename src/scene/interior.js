import * as THREE from 'three';

function createPaintingTexture(hueA, hueB) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 128, 160);
  grad.addColorStop(0, hueA);
  grad.addColorStop(1, hueB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 160);
  ctx.fillStyle = 'rgba(255,220,160,0.45)';
  ctx.beginPath();
  ctx.arc(64, 68, 28, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildInteriorDetails(scene) {
  const group = new THREE.Group();
  group.name = 'interior-details';

  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x4b2a17, roughness: 0.55 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xcba052, metalness: 0.82, roughness: 0.28 });
  // Velvet must not use a roughness map (see recreation-prompts Step 5)
  const rustVelvetMat = new THREE.MeshStandardMaterial({
    color: 0x9b4528,
    roughness: 0.92,
    metalness: 0.0,
  });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0xd9a74a, roughness: 0.88 });
  const nicheGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd296,
    emissive: 0xffa64a,
    emissiveIntensity: 1.1,
    roughness: 0.6,
  });

  // --- Bar Counter (East Wing: X = +4.5..+15.5, Z = +7.5) ---
  const barBody = new THREE.Mesh(new THREE.BoxGeometry(11.2, 1.08, 1.1), walnutMat);
  barBody.position.set(10.0, 0.54, 7.5);
  barBody.castShadow = true;
  barBody.receiveShadow = true;
  group.add(barBody);

  const barTop = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 0.08, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x351e10, roughness: 0.35 })
  );
  barTop.position.set(10.0, 1.1, 7.5);
  barTop.castShadow = true;
  group.add(barTop);

  const footRail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 11.2, 10), brassMat);
  footRail.rotation.z = Math.PI / 2;
  footRail.position.set(10.0, 0.18, 6.82);
  group.add(footRail);

  // Back-lit arched bottle niches behind the bar
  const bottlePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.045, 0),
    new THREE.Vector2(0.045, 0.18),
    new THREE.Vector2(0.02, 0.25),
    new THREE.Vector2(0.02, 0.33),
    new THREE.Vector2(0, 0.33),
  ];
  const bottleGeo = new THREE.LatheGeometry(bottlePts, 10);
  const bottleMat = new THREE.MeshStandardMaterial({
    color: 0x628c45,
    roughness: 0.2,
    metalness: 0.1,
  });
  const bottleMatrices = [];
  const dummy = new THREE.Object3D();

  [5.8, 8.6, 11.4, 14.2].forEach((nx) => {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.5), nicheGlowMat);
    back.position.set(nx, 2.1, 11.7);
    back.rotation.y = Math.PI;
    group.add(back);

    const archFrame = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 20, Math.PI), walnutMat);
    archFrame.position.set(nx, 3.0, 11.65);
    group.add(archFrame);

    for (let s = 0; s < 3; s++) {
      const sy = 1.45 + s * 0.62;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.05, 0.35), walnutMat);
      shelf.position.set(nx, sy, 11.5);
      group.add(shelf);
      for (let b = -3; b <= 3; b++) {
        dummy.position.set(nx + b * 0.22, sy + 0.03, 11.5);
        dummy.scale.setScalar(0.95 + ((b + s) % 2) * 0.15);
        dummy.updateMatrix();
        bottleMatrices.push(dummy.matrix.clone());
      }
    }

    // Hanging brass wine-glass rack over the bar
    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.04, 0.55), brassMat);
    rack.position.set(nx, 3.15, 7.5);
    group.add(rack);
  });

  const bottles = new THREE.InstancedMesh(bottleGeo, bottleMat, bottleMatrices.length);
  bottleMatrices.forEach((m, i) => bottles.setMatrixAt(i, m));
  group.add(bottles);

  // --- Banquette Lounge (West Wing: X = -16.5..-4.5, Z = +11.1) ---
  const loungeWall = new THREE.Mesh(new THREE.BoxGeometry(12.6, 3.2, 0.18), walnutMat);
  loungeWall.position.set(-10.5, 1.6, 11.68);
  group.add(loungeWall);

  const banquetteBase = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.45, 0.85), rustVelvetMat);
  banquetteBase.position.set(-10.5, 0.24, 11.1);
  banquetteBase.castShadow = true;
  banquetteBase.receiveShadow = true;
  group.add(banquetteBase);

  const banquetteBack = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.72, 0.24), rustVelvetMat);
  banquetteBack.position.set(-10.5, 0.72, 11.45);
  banquetteBack.castShadow = true;
  group.add(banquetteBack);

  for (let x = -15.2; x <= -5.8; x += 1.55) {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, 0.16), cushionMat);
    cushion.position.set(x, 0.65, 11.24);
    cushion.rotation.z = (x % 2 === 0 ? 1 : -1) * 0.08;
    group.add(cushion);
  }

  // Framed artworks with picture lights on lounge wall & side walls
  const palettes = [
    ['#d47338', '#442014'],
    ['#2c5b6e', '#d6a360'],
    ['#8d3b2d', '#241815'],
    ['#546b44', '#c99b56'],
  ];
  [-14.5, -11.8, -9.1, -6.4].forEach((x, idx) => {
    const [a, b] = palettes[idx % palettes.length];
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.06), walnutMat);
    frame.position.set(x, 2.05, 11.55);
    group.add(frame);

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 1.22),
      new THREE.MeshStandardMaterial({ map: createPaintingTexture(a, b), roughness: 0.65 })
    );
    art.position.set(x, 2.05, 11.51);
    art.rotation.y = Math.PI;
    group.add(art);
  });

  // Wall-mounted TVs on solid side walls (leaving sea glass unobstructed)
  [-17.7, 17.7].forEach((x, i) => {
    const tv = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.45, 2.55),
      new THREE.MeshStandardMaterial({
        color: 0x111318,
        emissive: i === 0 ? 0x2f4d6d : 0x5c3e26,
        emissiveIntensity: 0.55,
        roughness: 0.25,
      })
    );
    tv.position.set(x, 2.1, 1.5);
    group.add(tv);
  });

  // Terracotta Olive Trees flanking the central sea vista
  const potGeo = new THREE.CylinderGeometry(0.55, 0.38, 0.78, 12);
  const potMat = new THREE.MeshStandardMaterial({ color: 0xa25a37, roughness: 0.85 });
  const canopyGeo = new THREE.IcosahedronGeometry(1.05, 1);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x597043, roughness: 0.8 });

  [-3.8, 3.8].forEach((x) => {
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.set(x, 0.39, -6.5);
    pot.castShadow = true;
    group.add(pot);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.5, 7), walnutMat);
    trunk.position.set(x, 1.3, -6.5);
    trunk.castShadow = true;
    group.add(trunk);

    const foliage = new THREE.Mesh(canopyGeo, leafMat);
    foliage.position.set(x, 2.25, -6.5);
    foliage.scale.set(1.15, 0.85, 1.1);
    foliage.castShadow = true;
    group.add(foliage);
  });

  // Woven Bamboo Pendant Lamps across dining hall
  const shadeGeo = new THREE.SphereGeometry(0.42, 12, 10);
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xc28a45,
    emissive: 0xff9f38,
    emissiveIntensity: 0.9,
    roughness: 0.75,
    wireframe: false,
  });
  const pendantCoords = [
    [-10, -2],
    [-4, -2],
    [4, -2],
    [10, -2],
    [-6, 3.5],
    [0, 3.5],
    [6, 3.5],
  ];
  pendantCoords.forEach(([x, z]) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 6), walnutMat);
    cord.position.set(x, 3.85, z);
    group.add(cord);

    const shade = new THREE.Mesh(shadeGeo, shadeMat);
    shade.position.set(x, 3.05, z);
    shade.scale.set(1.0, 0.76, 1.0);
    group.add(shade);
  });

  scene.add(group);
  return group;
}
