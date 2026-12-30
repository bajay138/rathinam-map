import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronLeft,
  Compass,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import { CAMPUS_LOCATIONS, LOCATION_BY_ID } from '../data/campusLocations';
import { ComputedRoute, Language, VirtualWalkStatus } from '../types/campus';

interface NavigationPanelProps {
  open: boolean;
  onClose: () => void;
  fromId: string;
  toId: string;
  activeRoute: ComputedRoute | null;
  routeError: string | null;
  virtualWalk: VirtualWalkStatus;
  language: Language;
  onFromChange: (id: string) => void;
  onToChange: (id: string) => void;
  onSwap: () => void;
  onFindRoute: () => void;
  onReverseRoute: () => void;
  onRecenterRoute: () => void;
  onClearRoute: () => void;
  onStartVirtualWalk: () => void;
  onPauseResumeVirtualWalk: () => void;
  onStopVirtualWalk: () => void;
}

export const NavigationPanel: React.FC<NavigationPanelProps> = ({
  open,
  onClose,
  fromId,
  toId,
  activeRoute,
  routeError,
  virtualWalk,
  language,
  onFromChange,
  onToChange,
  onSwap,
  onFindRoute,
  onReverseRoute,
  onRecenterRoute,
  onClearRoute,
  onStartVirtualWalk,
  onPauseResumeVirtualWalk,
  onStopVirtualWalk,
}) => {
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  const fromOptions = useMemo(() => {
    const q = filterFrom.trim().toLowerCase();
    if (!q) return CAMPUS_LOCATIONS;
    return CAMPUS_LOCATIONS.filter(
      (l) =>
        l.id === fromId ||
        l.name.toLowerCase().includes(q) ||
        l.shortName.toLowerCase().includes(q) ||
        l.aliases.some((a) => a.toLowerCase().includes(q))
    );
  }, [filterFrom, fromId]);

  const toOptions = useMemo(() => {
    const q = filterTo.trim().toLowerCase();
    if (!q) return CAMPUS_LOCATIONS;
    return CAMPUS_LOCATIONS.filter(
      (l) =>
        l.id === toId ||
        l.name.toLowerCase().includes(q) ||
        l.shortName.toLowerCase().includes(q) ||
        l.aliases.some((a) => a.toLowerCase().includes(q))
    );
  }, [filterTo, toId]);

  if (!open) return null;

  const destinationLoc = activeRoute ? LOCATION_BY_ID[activeRoute.toId] : null;

  return (
    <aside
      aria-label="Campus route planner and directions"
      className="fixed top-[62px] sm:top-[68px] left-3 bottom-12 z-30 lg:z-20 w-[min(324px,calc(100vw-24px))] rounded-xl hud-surface flex flex-col overflow-hidden animate-panel-in"
    >
      <div className="px-4 pt-3.5 pb-2.5 border-b border-slate-700/60 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-50">
            {language === 'ta' ? 'வளாக வழித்தடம்' : 'Directions & Routes'}
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {language === 'ta'
              ? 'ரயில் பாதையைத் தவிர்க்கும் மாதிரி பாதை'
              : 'Shortest walkway · illustrative estimates'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close directions panel"
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Start & Destination Searchable Pickers */}
      <div className="p-3.5 space-y-2.5 border-b border-slate-700/50">
        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {language === 'ta' ? 'தொடக்க இடம்' : 'Starting Location'}
          </label>
          <input
            type="text"
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
            placeholder={language === 'ta' ? 'தொடக்க இடத்தை வடிகட்டு...' : 'Filter start...'}
            className="w-full mb-1 px-2.5 py-1 rounded-md bg-slate-950/70 border border-slate-800 text-[11px] text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
          />
          <select
            value={fromId}
            onChange={(e) => onFromChange(e.target.value)}
            className="w-full px-2.5 py-2 rounded-lg bg-slate-900/95 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            {fromOptions.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {language === 'ta' ? loc.nameTa : loc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={onSwap}
            aria-label="Swap start and destination"
            title="Swap endpoints"
            className="px-2.5 py-1 rounded-md bg-slate-800/90 hover:bg-slate-700 text-cyan-300 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3 h-3 rotate-90" />
            <span>{language === 'ta' ? 'மாற்று' : 'Swap'}</span>
          </button>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-300 mb-1">
            {language === 'ta' ? 'செல்லும் இடம்' : 'Destination'}
          </label>
          <input
            type="text"
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
            placeholder={language === 'ta' ? 'சேருமிடத்தை வடிகட்டு...' : 'Filter destination...'}
            className="w-full mb-1 px-2.5 py-1 rounded-md bg-slate-950/70 border border-slate-800 text-[11px] text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
          />
          <select
            value={toId}
            onChange={(e) => onToChange(e.target.value)}
            className="w-full px-2.5 py-2 rounded-lg bg-slate-900/95 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
          >
            {toOptions.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {language === 'ta' ? loc.nameTa : loc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onFindRoute}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>{language === 'ta' ? 'பாதை காட்டு' : 'Find Route'}</span>
          </button>
          {activeRoute && (
            <button
              type="button"
              onClick={onClearRoute}
              aria-label="Clear route"
              title="Clear route"
              className="px-2.5 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {activeRoute && (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onReverseRoute}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-[11px] font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3 h-3 text-cyan-300" />
              <span>{language === 'ta' ? 'தலைகீழ்' : 'Reverse'}</span>
            </button>
            <button
              type="button"
              onClick={onRecenterRoute}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-[11px] font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <Compass className="w-3 h-3 text-teal-300" />
              <span>{language === 'ta' ? 'மையப்படுத்து' : 'Recenter'}</span>
            </button>
          </div>
        )}

        {routeError && (
          <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-lg px-2.5 py-1.5">
            {routeError}
          </p>
        )}
      </div>

      {/* Virtual Walk & Route Steps */}
      <div className="flex-1 overflow-y-auto campus-scroll p-3.5 space-y-3.5">
        {!activeRoute ? (
          <p className="text-xs text-slate-400 leading-relaxed">
            {language === 'ta'
              ? 'தொடக்க மற்றும் சேருமிடங்களைத் தேர்ந்தெடுத்து, 3D வளாகத்தில் குறுகிய பாதையைக் காண்க. தூரம் மற்றும் நேரம் மாதிரி மதிப்பீடுகளாகும்.'
              : 'Select a starting point and destination to highlight the shortest internal campus walkway. All distances and times are illustrative estimates.'}
          </p>
        ) : (
          <>
            {/* Distance & Walking Time Summary */}
            <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-700/60">
              <div>
                <p className="text-[11px] text-slate-400">
                  {language === 'ta' ? 'தோராய தூரம்' : 'Approx. Distance'}
                </p>
                <p className="text-lg font-bold font-mono tabular-nums text-cyan-300 mt-0.5">
                  {activeRoute.totalDistanceMeters} m
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">
                  {language === 'ta' ? 'நடை நேரம்' : 'Est. Walk Time'}
                </p>
                <p className="text-lg font-bold font-mono tabular-nums text-teal-300 mt-0.5">
                  ~{activeRoute.estimatedMinutes} min
                </p>
              </div>
            </div>

            {/* Virtual Walk Mode Box */}
            <div className="rounded-lg bg-slate-900/90 border border-cyan-400/25 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-cyan-200">
                  {language === 'ta' ? 'மெய்நிகர் நடைப் பயணம்' : 'Virtual Walk Preview'}
                </span>
                {virtualWalk.active && (
                  <span className="text-[10px] font-mono tabular-nums text-slate-300">
                    {Math.round(virtualWalk.progress * 100)}%
                  </span>
                )}
              </div>

              {virtualWalk.active && (
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-400 truncate">
                    {language === 'ta' ? 'இலக்கு: ' : 'Toward: '}
                    <span className="text-slate-200">
                      {destinationLoc
                        ? language === 'ta'
                          ? destinationLoc.nameTa
                          : destinationLoc.name
                        : virtualWalk.destinationName}
                    </span>
                  </p>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 transition-[width] duration-150"
                      style={{ width: `${Math.min(100, virtualWalk.progress * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                {!virtualWalk.active ? (
                  <button
                    type="button"
                    onClick={onStartVirtualWalk}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 border border-teal-400/40 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{language === 'ta' ? 'நடையைத் தொடங்கு' : 'Start Virtual Walk'}</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onPauseResumeVirtualWalk}
                      className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {virtualWalk.paused ? (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>{language === 'ta' ? 'தொடர்க' : 'Resume'}</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>{language === 'ta' ? 'நிறுத்து' : 'Pause'}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onStopVirtualWalk}
                      className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                      aria-label="Stop virtual walk"
                    >
                      <Square className="w-3 h-3" />
                      <span>{language === 'ta' ? 'வெளியேறு' : 'Exit'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Step-by-step instructions */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-200">
                {language === 'ta' ? 'வழிமுறை படிகள்' : 'Step-by-step Directions'}
              </h3>
              <ol className="space-y-1.5">
                {activeRoute.steps.map((step, idx) => (
                  <li
                    key={`${step.nodeId}-${idx}`}
                    className="flex items-start gap-2.5 pb-2 border-b border-slate-800/70 last:border-b-0"
                  >
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-slate-800 text-[10px] font-mono tabular-nums text-cyan-300 flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-100 leading-snug">
                        {language === 'ta' ? step.instructionTa : step.instruction}
                      </p>
                      {step.distanceMeters > 0 && (
                        <p className="text-[10px] font-mono tabular-nums text-slate-400 mt-0.5">
                          ~{step.distanceMeters} m
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
