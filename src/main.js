import * as THREE from 'three';
import './styles/main.css';
import { buildBaseGround } from './scene/layout.js';
import { buildStreetAndBeach } from './scene/street.js';
import { buildBuildingAndWater } from './scene/building.js';
import { buildInteriorDetails } from './scene/interior.js';
import { buildFurniture } from './scene/furniture.js';
import { buildLighting } from './scene/lighting.js';
import { createWalkController } from './controls/walk.js';
import { initBookingUI } from './ui/booking.js';

const container = document.getElementById('canvas-wrap');

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 400);

const baseGround = buildBaseGround(scene);
buildStreetAndBeach(scene);
const waterHandles = buildBuildingAndWater(scene);
buildInteriorDetails(scene);
const { interactiveMeshes, tableRecords } = buildFurniture(scene);
const lighting = buildLighting(scene, waterHandles);
const walkCtrl = createWalkController(camera, renderer.domElement, [baseGround, waterHandles.group]);

const bookingUI = initBookingUI({
  camera,
  renderer,
  tableRecords,
  interactiveMeshes,
  walkCtrl,
  lighting,
});

// Pre-compile shaders before first frame to avoid first-frame stutter
renderer.compile(scene, camera);

// Test & verification hooks (recreation-prompts Step 14)
window.app = {
  setPreset(mood) {
    document.querySelectorAll('.mood-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.mood === mood);
    });
    lighting.setMood(mood);
  },
  skip() {
    walkCtrl.moveTo(new THREE.Vector3(0, 1.65, 5.5), new THREE.Vector3(0, 1.4, -12), 'walk');
    document.getElementById('entrance-cue')?.classList.add('is-hidden');
  },
  view(pos, target) {
    walkCtrl.moveTo(new THREE.Vector3(...pos), new THREE.Vector3(...target), 'walk');
  },
  seat(tableId) {
    bookingUI.selectTableById(tableId);
  },
  plan() {
    bookingUI.toggleFloorPlan(true);
  },
};

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  walkCtrl.update(dt);
  lighting.update(elapsed, camera.position);
  bookingUI.updateMarkers();
  renderer.render(scene, camera);
}
animate();
