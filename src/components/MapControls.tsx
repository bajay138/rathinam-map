import React from 'react';
import {
  Camera,
  Compass,
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  RotateCcw,
  RotateCw,
  Tag,
  Crosshair,
} from 'lucide-react';
import { MapMode } from '../types/campus';

interface MapControlsProps {
  mapMode: MapMode;
  labelsVisible: boolean;
  isFullscreen: boolean;
  compassDeg: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onResetCamera: () => void;
  onToggleMapMode: () => void;
  onToggleLabels: () => void;
  onCaptureScreenshot: () => void;
  onToggleFullscreen: () => void;
}

export const MapControls: React.FC<MapControlsProps> = ({
  mapMode,
  labelsVisible,
  isFullscreen,
  compassDeg,
  onZoomIn,
  onZoomOut,
  onRotateLeft,
  onRotateRight,
  onResetCamera,
  onToggleMapMode,
  onToggleLabels,
  onCaptureScreenshot,
  onToggleFullscreen,
}) => {
  const btnClass =
    'w-9 h-9 rounded-lg flex items-center justify-center text-slate-200 hover:text-cyan-200 hover:bg-slate-800/90 transition-colors cursor-pointer';

  return (
    <div
      aria-label="Map controls"
      className="fixed top-[68px] right-2.5 sm:right-3 z-20 flex flex-col items-center gap-1.5"
    >
      {/* Compass Rose */}
      <button
        type="button"
        onClick={onResetCamera}
        title="Compass · Click to reset north view (R)"
        aria-label="Reset camera to north view"
        className="w-10 h-10 rounded-full hud-surface flex items-center justify-center hover:border-cyan-400/50 transition-colors cursor-pointer"
      >
        <div
          className="relative w-7 h-7 flex items-center justify-center transition-transform duration-100"
          style={{ transform: `rotate(${-compassDeg}deg)` }}
        >
          <Compass className="w-5 h-5 text-cyan-300" />
          <span className="absolute -top-0.5 text-[7px] font-bold text-rose-400 leading-none">
            N
          </span>
        </div>
      </button>

      {/* Primary Control Stack */}
      <div className="p-1 rounded-xl hud-surface flex flex-col items-center gap-0.5">
        <button
          type="button"
          onClick={onToggleMapMode}
          title={mapMode === '3d' ? 'Switch to 2D Top-Down View' : 'Switch to 3D View'}
          aria-label={mapMode === '3d' ? 'Switch to 2D view' : 'Switch to 3D view'}
          className={`w-9 h-9 rounded-lg flex items-center justify-center text-[11px] font-bold font-mono transition-colors cursor-pointer ${
            mapMode === '2d'
              ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/45'
              : 'text-slate-100 hover:bg-slate-800/90 hover:text-cyan-200'
          }`}
        >
          {mapMode === '3d' ? '2D' : '3D'}
        </button>

        <span className="w-6 h-px bg-slate-700/80 my-0.5" />

        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom in"
          aria-label="Zoom in"
          className={btnClass}
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom out"
          aria-label="Zoom out"
          className={btnClass}
        >
          <Minus className="w-4 h-4" />
        </button>

        <span className="w-6 h-px bg-slate-700/80 my-0.5" />

        <button
          type="button"
          onClick={onRotateLeft}
          title="Rotate left"
          aria-label="Rotate left"
          className={btnClass}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onRotateRight}
          title="Rotate right"
          aria-label="Rotate right"
          className={btnClass}
        >
          <RotateCw className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onResetCamera}
          title="Reset camera (R)"
          aria-label="Reset camera"
          className={btnClass}
        >
          <Crosshair className="w-4 h-4" />
        </button>

        <span className="w-6 h-px bg-slate-700/80 my-0.5" />

        <button
          type="button"
          onClick={onToggleLabels}
          title={labelsVisible ? 'Hide building labels' : 'Show building labels'}
          aria-label={labelsVisible ? 'Hide building labels' : 'Show building labels'}
          className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
            labelsVisible
              ? 'text-cyan-300 bg-cyan-500/15 hover:bg-cyan-500/25'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/90'
          }`}
        >
          <Tag className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onCaptureScreenshot}
          title="Save screenshot PNG"
          aria-label="Save screenshot PNG"
          className={`${btnClass} hidden sm:flex`}
        >
          <Camera className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className={`${btnClass} hidden sm:flex`}
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};
