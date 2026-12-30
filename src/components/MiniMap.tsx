import React from 'react';
import { CAMPUS_LOCATIONS } from '../data/campusLocations';
import { CampusLocation, ComputedRoute, WalkerState } from '../types/campus';

interface MiniMapProps {
  visible: boolean;
  selectedLocationId: string | null;
  activeRoute: ComputedRoute | null;
  walkerState: WalkerState | null;
  isWalking: boolean;
  fullFallback?: boolean;
  onSelectLocation: (loc: CampusLocation) => void;
}

const WORLD_MIN_X = -170;
const WORLD_MAX_X = 104;
const WORLD_MIN_Z = -112;
const WORLD_MAX_Z = 98;

const mapX = (x: number) => ((x - WORLD_MIN_X) / (WORLD_MAX_X - WORLD_MIN_X)) * 100;
const mapZ = (z: number) => ((z - WORLD_MIN_Z) / (WORLD_MAX_Z - WORLD_MIN_Z)) * 100;

export const MiniMap: React.FC<MiniMapProps> = ({
  visible,
  selectedLocationId,
  activeRoute,
  walkerState,
  isWalking,
  fullFallback = false,
  onSelectLocation,
}) => {
  if (!visible) return null;

  const routePoints = activeRoute
    ? activeRoute.pathNodes.map((n) => `${mapX(n.x)},${mapZ(n.z)}`).join(' ')
    : '';

  return (
    <div
      aria-label="Interactive 2D campus mini-map"
      className={
        fullFallback
          ? 'w-full h-full flex items-center justify-center p-6 bg-[#07111f]'
          : 'hidden sm:block fixed bottom-11 right-3 z-20 w-52 md:w-56 rounded-xl hud-surface p-2 animate-panel-in'
      }
    >
      <div className={fullFallback ? 'w-full max-w-4xl hud-surface rounded-2xl p-5' : 'w-full'}>
        <div className="flex items-center justify-between mb-1 px-1">
          <span className="text-[10px] font-semibold text-slate-200">
            {fullFallback ? 'Interactive 2D Campus Map (WebGL Fallback)' : 'Mini-Map · N ↑'}
          </span>
          <span className="text-[9px] text-slate-400">Illustrative</span>
        </div>

        <svg
          viewBox="0 0 100 100"
          className={`w-full rounded-lg bg-[#0a192c] border border-slate-700/60 ${
            fullFallback ? 'aspect-[4/3]' : 'h-36 md:h-40'
          }`}
        >
          {/* Diagonal green railway corridor (west of Liora, Bus Parking & Grand Hall) */}
          <line
            x1={mapX(-194)}
            y1={mapZ(104)}
            x2={mapX(-92)}
            y2={mapZ(-158)}
            stroke="#1f6f4a"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <line
            x1={mapX(-194)}
            y1={mapZ(104)}
            x2={mapX(-92)}
            y2={mapZ(-158)}
            stroke="#94a3b8"
            strokeWidth="0.65"
            strokeDasharray="1.8 1.5"
          />

          {/* NH 948 Main Highway (East edge) */}
          <line
            x1={mapX(84)}
            y1={mapZ(-112)}
            x2={mapX(84)}
            y2={mapZ(98)}
            stroke="#475569"
            strokeWidth="3.2"
          />
          <text
            x={mapX(91)}
            y={mapZ(36)}
            fill="#94a3b8"
            fontSize="2.7"
            fontWeight="600"
            transform={`rotate(90 ${mapX(91)} ${mapZ(36)})`}
          >
            NH 948
          </text>

          {/* Main Entrance Avenue + Rathinam College Rd + Tech Park branch */}
          <line
            x1={mapX(84)}
            y1={mapZ(-4)}
            x2={mapX(22)}
            y2={mapZ(-6)}
            stroke="#334155"
            strokeWidth="1.9"
          />
          <polyline
            points={`${mapX(46)},${mapZ(-12)} ${mapX(48)},${mapZ(-56)} ${mapX(14)},${mapZ(-60)}`}
            fill="none"
            stroke="#334155"
            strokeWidth="1.4"
          />
          <polyline
            points={`${mapX(44)},${mapZ(14)} ${mapX(56)},${mapZ(26)} ${mapX(44)},${mapZ(50)}`}
            fill="none"
            stroke="#334155"
            strokeWidth="1.3"
          />
          <polyline
            points={`${mapX(22)},${mapZ(-6)} ${mapX(-24)},${mapZ(-4)} ${mapX(-72)},${mapZ(-42)} ${mapX(-102)},${mapZ(-56)}`}
            fill="none"
            stroke="#334155"
            strokeWidth="1.6"
          />
          <polyline
            points={`${mapX(-72)},${mapZ(-42)} ${mapX(-24)},${mapZ(-60)} ${mapX(-54)},${mapZ(-78)}`}
            fill="none"
            stroke="#334155"
            strokeWidth="1.4"
          />

          {/* Active Dijkstra Route Overlay */}
          {routePoints && (
            <polyline
              points={routePoints}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="1.9"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray="2.5 1.2"
            />
          )}

          {/* Building footprints (clickable) */}
          {CAMPUS_LOCATIONS.map((loc) => {
            const cx = mapX(loc.position[0]);
            const cy = mapZ(loc.position[2]);
            const bw = Math.max(4.4, (loc.bounds.width / (WORLD_MAX_X - WORLD_MIN_X)) * 100);
            const bh = Math.max(3.6, (loc.bounds.depth / (WORLD_MAX_Z - WORLD_MIN_Z)) * 100);
            const selected = loc.id === selectedLocationId;
            return (
              <g
                key={loc.id}
                className="cursor-pointer"
                onClick={() => onSelectLocation(loc)}
              >
                <rect
                  x={cx - bw / 2}
                  y={cy - bh / 2}
                  width={bw}
                  height={bh}
                  rx={loc.id === 'chill-yard' ? 5 : 1.0}
                  fill={selected ? '#22d3ee' : loc.accentColor}
                  fillOpacity={selected ? 0.94 : 0.48}
                  stroke={selected ? '#e0f2fe' : loc.accentColor}
                  strokeWidth={selected ? 0.85 : 0.4}
                />
                {(fullFallback ||
                  selected ||
                  loc.id === 'tech-park' ||
                  loc.id === 'global-university' ||
                  loc.id === 'grand-hall' ||
                  loc.id === 'sports-ground') && (
                  <text
                    x={cx}
                    y={cy + bh / 2 + 2.8}
                    textAnchor="middle"
                    fill={selected ? '#e0f2fe' : '#cbd5e1'}
                    fontSize={fullFallback ? '2.4' : '2.7'}
                    fontWeight="600"
                  >
                    {loc.shortName}
                  </text>
                )}
              </g>
            );
          })}

          {/* Live Walking User Marker */}
          {isWalking && walkerState && (
            <g transform={`translate(${mapX(walkerState.x)}, ${mapZ(walkerState.z)})`}>
              <g transform={`rotate(${(-walkerState.yaw * 180) / Math.PI})`}>
                <polygon points="0,-5.5 -2.6,0 2.6,0" fill="#f59e0b" fillOpacity="0.7" />
              </g>
              <circle r="2.2" fill="#f59e0b" stroke="#081221" strokeWidth="0.8" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
