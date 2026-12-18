import * as THREE from 'three';
import { LAYOUT } from './layout.js';

function createFlagstoneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#53473c';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 64; i++) {
    const x = (i % 8) * 64 + ((Math.floor(i / 8) % 2) * 20);
    const y = Math.floor(i / 8) * 64;
    const tone = 82 + ((i * 23) % 28);
    ctx.fillStyle = `rgb(${tone + 14}, ${tone + 4}, ${tone - 8})`;
    ctx.strokeStyle = '#3a3028';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x % 512, y, 60, 60, 8);
    ctx.fill();
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignageTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#c89b54';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, 480, 224);

  ctx.fillStyle = '#f3dfc0';
  ctx.textAlign = 'center';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText("LENKA'S", 256, 98);
  ctx.font = '700 84px Georgia, serif';
  ctx.fillText('DINE', 256, 182);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createJaliMesh(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#472a18';
  ctx.fillRect(0, 0, 256, 512);
  ctx.globalCompositeOperation = 'destination-out';
  const step = 32;
  for (let y = 16; y < 512; y += step) {
    for (let x = 16; x < 256; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, y - 10);
      ctx.lineTo(x + 10, y);
      ctx.lineTo(x, y + 10);
      ctx.lineTo(x - 10, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    alphaTest: 0.4,
    transparent: true,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.castShadow = true;
  return mesh;
}

export function buildBuildingAndWater(scene) {
  const group = new THREE.Group();
  group.name = 'building-and-water';

  const flagstoneTex = createFlagstoneTexture();
  const floorMat = new THREE.MeshStandardMaterial({
    map: flagstoneTex,
    roughness: 0.76,
    metalness: 0.05,
  });
  const plasterMat = new THREE.MeshStandardMaterial({
    color: 0xdccbb4,
    roughness: 0.88,
  });
  const stoneFacadeMat = new THREE.MeshStandardMaterial({
    color: 0x9b866e,
    roughness: 0.85,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x452817,
    roughness: 0.58,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe9ee,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.1,
  });

  // Main Dining Hall Floor
  const hallFloor = new THREE.Mesh(
    new THREE.BoxGeometry(LAYOUT.hallWidth, 0.2, LAYOUT.hallDepth),
    floorMat
  );
  hallFloor.position.set(0, -0.05, 2);
  hallFloor.receiveShadow = true;
  group.add(hallFloor);

  // Ocean Terrace + Sunset Deck stone platform
  const terraceFloor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.2, 18), floorMat);
  terraceFloor.position.set(0, -0.08, -17);
  terraceFloor.receiveShadow = true;
  group.add(terraceFloor);

  // Side walls
  [-18, 18].forEach((x) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.45, LAYOUT.hallHeight, LAYOUT.hallDepth), plasterMat);
    wall.position.set(x, LAYOUT.hallHeight / 2, 2);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
  });

  // Front facade walls flanking sliding doors (X = -18..-3.1, +3.1..+18)
  [-10.55, 10.55].forEach((x) => {
    const facade = new THREE.Mesh(new THREE.BoxGeometry(14.9, LAYOUT.hallHeight, 0.5), stoneFacadeMat);
    facade.position.set(x, LAYOUT.hallHeight / 2, LAYOUT.entranceZ);
    facade.castShadow = true;
    facade.receiveShadow = true;
    group.add(facade);
  });

  // Carved timber entrance panel & signage above doors
  const signPanel = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 2.2, 0.45),
    new THREE.MeshStandardMaterial({ map: createSignageTexture(), roughness: 0.55 })
  );
  signPanel.position.set(0, 4.1, LAYOUT.entranceZ + 0.15);
  signPanel.castShadow = true;
  group.add(signPanel);

  // Entrance canopy + glowing strip light underneath
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 2.8), walnutMat);
  canopy.position.set(0, 3.1, LAYOUT.entranceZ + 1.3);
  canopy.castShadow = true;
  group.add(canopy);

  const canopyStrip = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.05, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xffe4b8, emissive: 0xffb960, emissiveIntensity: 2.2 })
  );
  canopyStrip.position.set(0, 2.97, LAYOUT.entranceZ + 1.5);
  group.add(canopyStrip);

  // Open glass sliding doors (partially parted for clear walk-in)
  [-2.3, 2.3].forEach((x) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.9, 0.08), glassMat);
    door.position.set(x, 1.45, LAYOUT.entranceZ);
    group.add(door);
  });

  // Ceiling + dark walnut beams + cove light
  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(LAYOUT.hallWidth + 0.6, 0.25, LAYOUT.hallDepth + 0.6),
    new THREE.MeshStandardMaterial({ color: 0x624328, roughness: 0.8 })
  );
  ceiling.position.set(0, LAYOUT.hallHeight + 0.1, 2);
  ceiling.receiveShadow = true;
  group.add(ceiling);

  for (let x = -15; x <= 15; x += 5) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, LAYOUT.hallDepth), walnutMat);
    beam.position.set(x, LAYOUT.hallHeight - 0.16, 2);
    beam.castShadow = true;
    group.add(beam);
  }
  for (let z = -6; z <= 10; z += 4) {
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(LAYOUT.hallWidth, 0.28, 0.28), walnutMat);
    crossBeam.position.set(0, LAYOUT.hallHeight - 0.14, z);
    crossBeam.castShadow = true;
    group.add(crossBeam);
  }

  // Sea-side full-height walnut mullions + glass + jali screens
  for (let x = -18; x <= 18; x += 4.5) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.22, LAYOUT.hallHeight, 0.24), walnutMat);
    mullion.position.set(x, LAYOUT.hallHeight / 2, LAYOUT.hallZMin);
    mullion.castShadow = true;
    group.add(mullion);
  }

  [-11.25, 11.25].forEach((x) => {
    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(13.2, LAYOUT.hallHeight, 0.06), glassMat);
    glassPane.position.set(x, LAYOUT.hallHeight / 2, LAYOUT.hallZMin);
    group.add(glassPane);
  });

  // Carved walnut jali screens flanking the center sea vista
  [-11.5, -5.8, 5.8, 11.5].forEach((x) => {
    const jali = createJaliMesh(2.2, 4.1);
    jali.position.set(x, 2.05, LAYOUT.hallZMin + 0.35);
    group.add(jali);
  });

  // Plunge Pool (dark clear water with subtle sky reflection clamping & ripples)
  const poolBasin = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.5, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x0d2124, roughness: 0.4 })
  );
  poolBasin.position.set(0, -0.26, -13.2);
  group.add(poolBasin);

  const poolWaterUniforms = {
    uTime: { value: 0 },
    uTint: { value: new THREE.Color(0x164c56) },
    uSky: { value: new THREE.Color(0x88b3c4) },
  };
  const poolMat = new THREE.ShaderMaterial({
    uniforms: poolWaterUniforms,
    transparent: true,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTint;
      uniform vec3 uSky;
      varying vec2 vUv;
      void main() {
        float w = sin(vUv.x * 46.0 + uTime * 1.8) * cos(vUv.y * 18.0 - uTime * 1.4);
        float ripple = smoothstep(0.55, 0.95, w) * 0.25;
        vec3 col = mix(uTint, uSky, 0.18 + ripple);
        gl_FragColor = vec4(col, 0.88);
      }
    `,
  });
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(23.6, 2.5), poolMat);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(0, 0.01, -13.2);
  group.add(poolWater);

  // Central stone bridge crossing the plunge pool to the Sunset Deck
  [-0.95, 0.95].forEach((bx) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 3.1), floorMat);
    slab.position.set(bx, 0.02, -13.2);
    slab.receiveShadow = true;
    slab.castShadow = true;
    group.add(slab);
  });

  // Small rock waterfall feeding the west end of the plunge pool
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x4f4740, roughness: 0.92 });
  [
    [-12.2, 0.55, -13.4, 0.95],
    [-12.4, 1.05, -13.0, 0.75],
    [-11.8, 0.35, -12.6, 0.65],
  ].forEach(([rx, ry, rz, rs]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 1), rockMat);
    rock.position.set(rx, ry, rz);
    rock.castShadow = true;
    group.add(rock);
  });
  const waterfallRibbon = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 1.1),
    new THREE.MeshStandardMaterial({
      color: 0xd9edf2,
      emissive: 0x5d8d9c,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.78,
      roughness: 0.15,
      side: THREE.DoubleSide,
    })
  );
  waterfallRibbon.position.set(-11.45, 0.52, -13.2);
  waterfallRibbon.rotation.y = Math.PI / 2;
  waterfallRibbon.rotation.x = 0.22;
  group.add(waterfallRibbon);

  // Festoon string light poles & glowing bulbs over the Sunset Deck
  const festoonPoles = [-15, -5, 5, 15];
  const festoonBulbGeo = new THREE.SphereGeometry(0.08, 8, 6);
  const festoonBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe6ba,
    emissive: 0xffb34d,
    emissiveIntensity: 2.2,
  });
  festoonPoles.forEach((px) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.8, 8), walnutMat);
    pole.position.set(px, 1.9, -20.5);
    pole.castShadow = true;
    group.add(pole);
  });
  for (let i = 0; i < festoonPoles.length - 1; i++) {
    const x1 = festoonPoles[i];
    const x2 = festoonPoles[i + 1];
    const steps = 8;
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const bx = THREE.MathUtils.lerp(x1, x2, t);
      const sag = Math.sin(t * Math.PI) * 0.45;
      const bulb = new THREE.Mesh(festoonBulbGeo, festoonBulbMat);
      bulb.position.set(bx, 3.72 - sag, -20.5);
      group.add(bulb);
    }
  }

  // Draped Beach Cabanas at the far corners of Sunset Deck
  [-14, 14].forEach((x) => {
    const cabanaZ = -22.5;
    const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.9, 8);
    const drapeMat = new THREE.MeshStandardMaterial({ color: 0xf0eae0, roughness: 0.9 });
    [
      [-1.7, -1.7],
      [1.7, -1.7],
      [-1.7, 1.7],
      [1.7, 1.7],
    ].forEach(([dx, dz]) => {
      const post = new THREE.Mesh(postGeo, drapeMat);
      post.position.set(x + dx, 1.45, cabanaZ + dz);
      post.castShadow = true;
      group.add(post);
    });
    const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 3.8), drapeMat);
    canopyTop.position.set(x, 2.9, cabanaZ);
    canopyTop.castShadow = true;
    group.add(canopyTop);
  });

  // Animated Ocean Water (-Z = -44..-240)
  const seaUniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x0d384c) },
    uSunColor: { value: new THREE.Color(0xff9c4a) },
  };
  const seaMat = new THREE.ShaderMaterial({
    uniforms: seaUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x * 0.18 + uTime * 1.1) * 0.18 + cos(p.y * 0.25 + uTime * 0.9) * 0.14;
        p.z += w;
        vWave = w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uSunColor;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float shore = smoothstep(0.0, 0.045, vUv.y);
        float foam = (1.0 - shore) * (0.6 + 0.4 * sin(vUv.x * 90.0 + uTime * 2.2));
        float sunBand = exp(-pow((vUv.x - 0.5) * 7.0, 2.0)) * (0.35 + max(vWave, 0.0) * 1.5);
        vec3 col = mix(uDeep, uSunColor, clamp(sunBand, 0.0, 0.85));
        col = mix(col, vec3(0.95, 0.93, 0.88), clamp(foam, 0.0, 0.85));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(320, 200, 64, 48), seaMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.18, -144);
  group.add(sea);

  // Distant coastal headland / island silhouettes on the horizon
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x2d3242, roughness: 0.95 });
  [
    [-85, 6.5, -210, 42, 13, 18],
    [-42, 4.5, -215, 32, 9, 14],
    [52, 5.5, -212, 36, 11, 16],
    [95, 7.5, -208, 46, 15, 20],
  ].forEach(([hx, hy, hz, hw, hh, hd]) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(hw, hh * 2, 7), hillMat);
    hill.position.set(hx, hy - 2, hz);
    hill.scale.set(1.2, 0.65, 0.4);
    group.add(hill);
  });

  scene.add(group);
  return { group, poolWaterUniforms, seaUniforms };
}
