import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export interface CameraTransitionController {
  setGoal: (
    position: [number, number, number],
    target: [number, number, number]
  ) => void;
  cancel: () => void;
  update: (delta: number, isLanding: boolean) => void;
  isTransitioning: () => boolean;
}

/**
 * Smooth frame-rate independent camera transition controller layered over OrbitControls.
 * Cancels scripted transitions immediately when the user grabs or scrolls the controls.
 */
export function createCameraController(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls
): CameraTransitionController {
  const goalPos = new THREE.Vector3();
  const goalTarget = new THREE.Vector3();
  let active = false;

  const cancel = () => {
    active = false;
  };

  // Stop scripted flights as soon as the user manually manipulates the camera
  controls.addEventListener('start', cancel);

  const setGoal = (
    position: [number, number, number],
    target: [number, number, number]
  ) => {
    goalPos.set(position[0], position[1], position[2]);
    goalTarget.set(target[0], target[1], target[2]);
    active = true;
  };

  const update = (delta: number, isLanding: boolean) => {
    controls.autoRotate = isLanding && !active;
    controls.autoRotateSpeed = 0.55;

    if (!active) return;

    const lambda = 4.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, goalPos.x, lambda, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, goalPos.y, lambda, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, goalPos.z, lambda, delta);

    controls.target.x = THREE.MathUtils.damp(controls.target.x, goalTarget.x, lambda, delta);
    controls.target.y = THREE.MathUtils.damp(controls.target.y, goalTarget.y, lambda, delta);
    controls.target.z = THREE.MathUtils.damp(controls.target.z, goalTarget.z, lambda, delta);

    const posDist = camera.position.distanceTo(goalPos);
    const tgtDist = controls.target.distanceTo(goalTarget);
    if (posDist < 0.25 && tgtDist < 0.2) {
      camera.position.copy(goalPos);
      controls.target.copy(goalTarget);
      active = false;
    }
  };

  return {
    setGoal,
    cancel,
    update,
    isTransitioning: () => active,
  };
}
