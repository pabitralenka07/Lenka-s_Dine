import * as THREE from 'three';

const MOOD_PRESETS = {
  day: {
    zenith: new THREE.Color(0x3a7ec4),
    horizon: new THREE.Color(0xcce2f2),
    sunColor: new THREE.Color(0xfff5e0),
    sunIntensity: 2.8,
    sunPos: new THREE.Vector3(-18, 42, -55),
    hemiSky: new THREE.Color(0x9fc9eb),
    hemiGround: new THREE.Color(0x6e5945),
    hemiIntensity: 1.05,
    interiorIntensity: 0.45,
    fogColor: new THREE.Color(0xc6dce8),
    fogDensity: 0.0032,
    seaDeep: new THREE.Color(0x0b5a78),
    seaSun: new THREE.Color(0xdaf0fa),
    poolSky: new THREE.Color(0x8bc2d8),
  },
  sunset: {
    zenith: new THREE.Color(0x283654),
    horizon: new THREE.Color(0xe88d4f),
    sunColor: new THREE.Color(0xff9e4d),
    sunIntensity: 3.1,
    sunPos: new THREE.Vector3(-6, 13, -75),
    hemiSky: new THREE.Color(0xe49868),
    hemiGround: new THREE.Color(0x3b2619),
    hemiIntensity: 0.85,
    interiorIntensity: 1.35,
    fogColor: new THREE.Color(0x9c6548),
    fogDensity: 0.0042,
    seaDeep: new THREE.Color(0x0d384c),
    seaSun: new THREE.Color(0xff9c4a),
    poolSky: new THREE.Color(0x6fa7b8),
  },
  night: {
    zenith: new THREE.Color(0x060b18),
    horizon: new THREE.Color(0x162540),
    sunColor: new THREE.Color(0x8cb4ff),
    sunIntensity: 0.75,
    sunPos: new THREE.Vector3(14, 28, -70),
    hemiSky: new THREE.Color(0x22365c),
    hemiGround: new THREE.Color(0x1c140e),
    hemiIntensity: 0.48,
    interiorIntensity: 2.1,
    fogColor: new THREE.Color(0x0b1220),
    fogDensity: 0.0055,
    seaDeep: new THREE.Color(0x051424),
    seaSun: new THREE.Color(0x527ab5),
    poolSky: new THREE.Color(0x1d3b4c),
  },
};

export function buildLighting(scene, waterHandles) {
  const skyUniforms = {
    uZenith: { value: MOOD_PRESETS.sunset.zenith.clone() },
    uHorizon: { value: MOOD_PRESETS.sunset.horizon.clone() },
    uSunDir: { value: MOOD_PRESETS.sunset.sunPos.clone().normalize() },
    uSunColor: { value: MOOD_PRESETS.sunset.sunColor.clone() },
  };

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(260, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        varying vec3 vWorldDir;
        void main() {
          float h = clamp(vWorldDir.y, 0.0, 1.0);
          vec3 sky = mix(uHorizon, uZenith, pow(h, 0.55));
          float sunDot = max(dot(normalize(vWorldDir), normalize(uSunDir)), 0.0);
          float disc = smoothstep(0.9965, 0.9992, sunDot);
          float glow = pow(sunDot, 22.0) * 0.55;
          sky += uSunColor * (disc * 1.4 + glow);
          gl_FragColor = vec4(sky, 1.0);
        }
      `,
    })
  );
  scene.add(skyDome);

  const sunLight = new THREE.DirectionalLight(0xff9e4d, 3.1);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 140;
  const d = 28;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight(0xe49868, 0x3b2619, 0.85);
  scene.add(hemiLight);

  // Warm interior lights (pendant pools, bar back-glow, terrace festoon fill)
  const interiorLights = [];
  const lightPositions = [
    [-9, 3.1, -1.5],
    [0, 3.1, -1.5],
    [9, 3.1, -1.5],
    [-10, 2.8, 9.0],
    [10, 2.8, 8.2],
    [0, 3.0, -18.0],
  ];
  lightPositions.forEach(([x, y, z]) => {
    const pt = new THREE.PointLight(0xffb463, 1.35, 16, 1.6);
    pt.position.set(x, y, z);
    scene.add(pt);
    interiorLights.push(pt);
  });

  scene.fog = new THREE.FogExp2(0x9c6548, 0.0042);

  let currentMood = 'sunset';
  let activeSunDir = MOOD_PRESETS.sunset.sunPos.clone().normalize();

  function setMood(mood) {
    const preset = MOOD_PRESETS[mood] || MOOD_PRESETS.sunset;
    currentMood = mood;

    skyUniforms.uZenith.value.copy(preset.zenith);
    skyUniforms.uHorizon.value.copy(preset.horizon);
    skyUniforms.uSunColor.value.copy(preset.sunColor);
    activeSunDir.copy(preset.sunPos).normalize();
    skyUniforms.uSunDir.value.copy(activeSunDir);

    sunLight.color.copy(preset.sunColor);
    sunLight.intensity = preset.sunIntensity;
    hemiLight.color.copy(preset.hemiSky);
    hemiLight.groundColor.copy(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;

    interiorLights.forEach((pt) => {
      pt.intensity = preset.interiorIntensity;
    });

    scene.fog.color.copy(preset.fogColor);
    scene.fog.density = preset.fogDensity;

    if (waterHandles) {
      waterHandles.seaUniforms.uDeep.value.copy(preset.seaDeep);
      waterHandles.seaUniforms.uSunColor.value.copy(preset.seaSun);
      waterHandles.poolWaterUniforms.uSky.value.copy(preset.poolSky);
    }
  }

  setMood('sunset');

  function update(elapsed, cameraPos) {
    // Keep shadow frustum centered near camera & texel-snapped to prevent shimmer
    const snap = 0.25;
    const tx = Math.round(cameraPos.x / snap) * snap;
    const tz = Math.round((cameraPos.z - 10) / snap) * snap;
    sunLight.target.position.set(tx, 0, tz);
    sunLight.position.copy(sunLight.target.position).addScaledVector(activeSunDir, 65);
    sunLight.target.updateMatrixWorld();

    if (waterHandles) {
      waterHandles.seaUniforms.uTime.value = elapsed;
      waterHandles.poolWaterUniforms.uTime.value = elapsed;
    }
  }

  return {
    setMood,
    getMood: () => currentMood,
    update,
  };
}
