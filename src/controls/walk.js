import * as THREE from 'three';
import { COLLIDERS } from '../scene/layout.js';

export function createWalkController(camera, domElement, groundMeshes) {
  const state = {
    mode: 'walk', // 'walk' | 'transition' | 'seated' | 'plan'
    yaw: 0,
    pitch: -0.04,
    eyeHeight: 1.65,
    keys: new Set(),
    isDragging: false,
    dragDistance: 0,
    lastPointer: { x: 0, y: 0 },
    walkTarget: null,
    transition: null,
    savedWalkPos: new THREE.Vector3(0, 1.65, 22),
    savedYaw: 0,
    savedPitch: -0.04,
    onStepInside: null,
  };

  // Start outside on the promenade looking at the restaurant entrance
  camera.position.copy(state.savedWalkPos);
  applyCameraAngles();

  function applyCameraAngles() {
    const euler = new THREE.Euler(state.pitch, state.yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);
  }

  function resolveCollisions(pos) {
    const r = 0.42;
    pos.x = THREE.MathUtils.clamp(pos.x, -42, 42);
    pos.z = THREE.MathUtils.clamp(pos.z, -30, 35);

    for (const box of COLLIDERS) {
      const cx = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
      const cz = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
      const dx = pos.x - cx;
      const dz = pos.z - cz;
      const distSq = dx * dx + dz * dz;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq) || 0.0001;
        const push = r - dist;
        if (distSq === 0) {
          pos.z = box.maxZ + r;
        } else {
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        }
      }
    }
  }

  function moveTo(posVec, lookTargetVec, targetMode = 'transition') {
    const dummyCam = camera.clone();
    dummyCam.position.copy(posVec);
    dummyCam.lookAt(lookTargetVec);
    state.transition = {
      fromPos: camera.position.clone(),
      toPos: posVec.clone(),
      fromQuat: camera.quaternion.clone(),
      toQuat: dummyCam.quaternion.clone(),
      progress: 0,
      duration: 0.75,
      endMode: targetMode,
    };
    state.mode = 'transition';
    state.walkTarget = null;
  }

  function standUp() {
    if (state.mode === 'seated') {
      const standPos = camera.position.clone();
      standPos.y = state.eyeHeight;
      resolveCollisions(standPos);
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      forward.y = 0;
      if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
      forward.normalize();
      moveTo(standPos, standPos.clone().add(forward), 'walk');
      return;
    }
    const standPos = state.savedWalkPos.clone();
    const lookDir = new THREE.Vector3(
      -Math.sin(state.savedYaw),
      Math.sin(state.savedPitch),
      -Math.cos(state.savedYaw)
    );
    moveTo(standPos, standPos.clone().add(lookDir), 'walk');
  }

  function enterFloorPlan() {
    if (state.mode === 'walk') {
      state.savedWalkPos.copy(camera.position);
      state.savedYaw = state.yaw;
      state.savedPitch = state.pitch;
    }
    moveTo(new THREE.Vector3(0, 27, 19), new THREE.Vector3(0, 0, -9), 'plan');
  }

  function stepInsideFromEntrance() {
    if (camera.position.z > 13.5 && state.mode === 'walk') {
      moveTo(new THREE.Vector3(0, 1.65, 6.5), new THREE.Vector3(0, 1.5, -12), 'walk');
      if (state.onStepInside) state.onStepInside();
    }
  }

  // Keyboard handlers
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    state.keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => {
    state.keys.delete(e.code);
  });

  // Pointer drag to look & wheel to scroll inside from entrance
  domElement.addEventListener('pointerdown', (e) => {
    state.isDragging = true;
    state.dragDistance = 0;
    state.lastPointer = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointermove', (e) => {
    if (!state.isDragging) return;
    const dx = e.clientX - state.lastPointer.x;
    const dy = e.clientY - state.lastPointer.y;
    state.dragDistance += Math.abs(dx) + Math.abs(dy);
    state.lastPointer = { x: e.clientX, y: e.clientY };

    if (state.mode === 'walk' || state.mode === 'seated') {
      state.yaw -= dx * 0.0032;
      state.pitch = THREE.MathUtils.clamp(state.pitch - dy * 0.0028, -0.75, 0.75);
      applyCameraAngles();
    } else if (state.mode === 'plan') {
      // Orbit around restaurant center (0, 0, -5)
      const center = new THREE.Vector3(0, 0, -5);
      const offset = camera.position.clone().sub(center);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), -dx * 0.0035);
      camera.position.copy(center).add(offset);
      camera.lookAt(center);
    }
  });

  window.addEventListener('pointerup', () => {
    state.isDragging = false;
  });

  domElement.addEventListener(
    'wheel',
    (e) => {
      if (state.mode === 'walk' && e.deltaY > 15 && camera.position.z > 13.5) {
        stepInsideFromEntrance();
      }
    },
    { passive: true }
  );

  // Click floor to walk
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  function tryClickFloor(clientX, clientY) {
    if (state.mode !== 'walk' || state.dragDistance > 6) return;
    pointerNdc.x = (clientX / window.innerWidth) * 2 - 1;
    pointerNdc.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(groundMeshes, true);
    if (hits.length > 0) {
      const pt = hits[0].point;
      if (pt.y < 0.25) {
        state.walkTarget = new THREE.Vector3(pt.x, state.eyeHeight, pt.z);
      }
    }
  }

  function update(dt) {
    if (state.mode === 'transition' && state.transition) {
      const t = state.transition;
      t.progress = Math.min(1, t.progress + dt / t.duration);
      const ease = 1 - Math.pow(1 - t.progress, 3);
      camera.position.lerpVectors(t.fromPos, t.toPos, ease);
      camera.quaternion.slerpQuaternions(t.fromQuat, t.toQuat, ease);
      if (t.progress >= 1) {
        state.mode = t.endMode;
        const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
        state.yaw = euler.y;
        state.pitch = euler.x;
        if (state.mode === 'walk') {
          state.savedWalkPos.copy(camera.position);
        }
        state.transition = null;
      }
      return;
    }

    if (state.mode !== 'walk') return;

    const speed = state.keys.has('ShiftLeft') || state.keys.has('ShiftRight') ? 7.5 : 4.2;
    const forward = new THREE.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
    const right = new THREE.Vector3(Math.cos(state.yaw), 0, -Math.sin(state.yaw));
    const move = new THREE.Vector3();

    if (state.keys.has('KeyW') || state.keys.has('ArrowUp')) move.add(forward);
    if (state.keys.has('KeyS') || state.keys.has('ArrowDown')) move.sub(forward);
    if (state.keys.has('KeyD')) move.add(right);
    if (state.keys.has('KeyA')) move.sub(right);

    if (state.keys.has('ArrowLeft')) {
      state.yaw += 1.6 * dt;
      applyCameraAngles();
    }
    if (state.keys.has('ArrowRight')) {
      state.yaw -= 1.6 * dt;
      applyCameraAngles();
    }

    if (move.lengthSq() > 0) {
      state.walkTarget = null;
      move.normalize().multiplyScalar(speed * dt);
      camera.position.add(move);
    } else if (state.walkTarget) {
      const toTarget = state.walkTarget.clone().sub(camera.position);
      toTarget.y = 0;
      if (toTarget.length() < 0.25) {
        state.walkTarget = null;
      } else {
        toTarget.normalize().multiplyScalar(speed * dt);
        camera.position.add(toTarget);
      }
    }

    camera.position.y = state.eyeHeight;
    resolveCollisions(camera.position);
    state.savedWalkPos.copy(camera.position);
    state.savedYaw = state.yaw;
    state.savedPitch = state.pitch;
  }

  return {
    state,
    moveTo,
    standUp,
    enterFloorPlan,
    stepInsideFromEntrance,
    tryClickFloor,
    update,
  };
}
