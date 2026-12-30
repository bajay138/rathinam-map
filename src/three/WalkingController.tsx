import * as THREE from 'three';
import { CAMPUS_LOCATIONS } from '../data/campusLocations';
import { WalkerState } from '../types/campus';

interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const EYE_HEIGHT = 2.1;
const WORLD_LIMIT = 132;
const WALK_SPEED = 14;
const SPRINT_MULT = 1.65;

const COLLISION_BOXES: AABB[] = CAMPUS_LOCATIONS.filter((l) => l.collidable).map((loc) => {
  const pad = 1.3;
  return {
    minX: loc.position[0] - loc.bounds.width / 2 - pad,
    maxX: loc.position[0] + loc.bounds.width / 2 + pad,
    minZ: loc.position[2] - loc.bounds.depth / 2 - pad,
    maxZ: loc.position[2] + loc.bounds.depth / 2 + pad,
  };
});

function isBlocked(x: number, z: number): boolean {
  if (Math.abs(x) > WORLD_LIMIT || Math.abs(z) > WORLD_LIMIT) return true;
  for (const b of COLLISION_BOXES) {
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
      return true;
    }
  }
  return false;
}

export interface WalkingControllerInstance {
  activate: () => void;
  deactivate: () => void;
  update: (delta: number, elapsed: number) => WalkerState | null;
  dispose: () => void;
}

/**
 * First-person campus walking mode with WASD/Arrows movement, Shift sprint,
 * drag-or-pointer-lock look, subtle head-bob, and AABB building collision boundaries.
 */
export function createWalkingController(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  onExitRequested: () => void
): WalkingControllerInstance {
  let active = false;
  let yaw = 0; // looking north (-Z)
  let pitch = -0.02;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let walkPhase = 0;

  const keys = new Set<string>();
  const _forward = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _move = new THREE.Vector3();
  const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

  const onKeyDown = (e: KeyboardEvent) => {
    if (!active) return;
    if (e.code === 'Escape') {
      onExitRequested();
      return;
    }
    keys.add(e.code);
  };

  const onKeyUp = (e: KeyboardEvent) => {
    keys.delete(e.code);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (!active) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!active) return;
    if (document.pointerLockElement === domElement) {
      yaw -= e.movementX * 0.0024;
      pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.002, -0.65, 0.55);
    } else if (dragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw -= dx * 0.0042;
      pitch = THREE.MathUtils.clamp(pitch - dy * 0.0036, -0.65, 0.55);
    }
  };

  const onPointerUp = () => {
    dragging = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  const activate = () => {
    active = true;
    keys.clear();
    // Spawn at NH 948 Main Entrance plaza looking west into Chill Yard & Global University
    camera.position.set(72, EYE_HEIGHT, -4);
    yaw = Math.PI / 2;
    pitch = -0.02;
    _euler.set(pitch, yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(_euler);
  };

  const deactivate = () => {
    active = false;
    dragging = false;
    keys.clear();
    if (document.pointerLockElement === domElement) {
      document.exitPointerLock?.();
    }
  };

  const update = (delta: number, _elapsed: number): WalkerState | null => {
    if (!active) return null;

    let fwd = 0;
    let strafe = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) fwd += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) fwd -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) strafe += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) strafe -= 1;

    const speed = WALK_SPEED * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? SPRINT_MULT : 1);

    _forward.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
    _right.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

    _move.set(0, 0, 0);
    _move.addScaledVector(_forward, fwd);
    _move.addScaledVector(_right, strafe);
    if (_move.lengthSq() > 0) {
      _move.normalize().multiplyScalar(speed * delta);
      walkPhase += delta * (keys.has('ShiftLeft') ? 13 : 9.5);
    }

    const nextX = camera.position.x + _move.x;
    const nextZ = camera.position.z + _move.z;

    // Slide smoothly along building edges
    if (!isBlocked(nextX, camera.position.z)) {
      camera.position.x = nextX;
    }
    if (!isBlocked(camera.position.x, nextZ)) {
      camera.position.z = nextZ;
    }

    const bob = _move.lengthSq() > 0 ? Math.sin(walkPhase) * 0.08 : 0;
    camera.position.y = THREE.MathUtils.damp(camera.position.y, EYE_HEIGHT + bob, 14, delta);

    _euler.set(pitch, yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(_euler);

    return {
      x: camera.position.x,
      z: camera.position.z,
      yaw,
    };
  };

  const dispose = () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    domElement.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
  };

  return {
    activate,
    deactivate,
    update,
    dispose,
  };
}
