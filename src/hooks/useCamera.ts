import { useCallback, useState } from 'react';
import { CameraPreset, CampusLocation } from '../types/campus';

export interface CameraTarget {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

export const CAMERA_PRESETS: Record<CameraPreset, { position: [number, number, number]; target: [number, number, number] }> = {
  aerial: {
    position: [110, 96, 118],
    target: [-8, 0, -4],
  },
  entrance: {
    position: [112, 16, 12],
    target: [32, 4, -8],
  },
  overview: {
    position: [-8, 152, 118],
    target: [-10, 0, -10],
  },
  courtyard: {
    position: [44, 18, 18],
    target: [22, 2, -6],
  },
};

export function useCamera() {
  const [cameraGoal, setCameraGoal] = useState<CameraTarget>({
    ...CAMERA_PRESETS.aerial,
    nonce: 0,
  });

  const goToPreset = useCallback((preset: CameraPreset) => {
    setCameraGoal({
      ...CAMERA_PRESETS[preset],
      nonce: Date.now() + Math.random(),
    });
  }, []);

  const focusLocation = useCallback(
    (location: CampusLocation, customOffset?: [number, number, number]) => {
      const [bx, by, bz] = location.position;
      const [ox, oy, oz] = customOffset ?? location.cameraOffset;
      const [tx, ty, tz] = location.cameraTargetOffset ?? [0, 3, 0];

      setCameraGoal({
        position: [bx + ox, by + oy, bz + oz],
        target: [bx + tx, by + ty, bz + tz],
        nonce: Date.now() + Math.random(),
      });
    },
    []
  );

  const resetCamera = useCallback(() => {
    goToPreset('aerial');
  }, [goToPreset]);

  return {
    cameraGoal,
    goToPreset,
    focusLocation,
    resetCamera,
  };
}
