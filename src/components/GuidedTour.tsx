import React from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, X } from 'lucide-react';
import { Language, TourStop } from '../types/campus';

interface GuidedTourProps {
  stops: TourStop[];
  currentIndex: number;
  paused: boolean;
  progress: number;
  language: Language;
  onPrev: () => void;
  onNext: () => void;
  onTogglePause: () => void;
  onSpeakStop: () => void;
  onExit: () => void;
}

export const GuidedTour: React.FC<GuidedTourProps> = ({
  stops,
  currentIndex,
  paused,
  progress,
  language,
  onPrev,
  onNext,
  onTogglePause,
  onSpeakStop,
  onExit,
}) => {
  const stop = stops[currentIndex];
  if (!stop) return null;

  const isFirst = currentIndex === 0;
  const isLast = currentIndex === stops.length - 1;

  return (
    <section
      aria-label="Guided campus tour"
      className="fixed left-1/2 -translate-x-1/2 bottom-20 z-30 w-[min(600px,calc(100vw-24px))] rounded-xl hud-surface overflow-hidden animate-panel-in"
    >
      {/* Top thin progress track */}
      <div className="h-1 w-full bg-slate-800">
        <div
          className="h-full bg-cyan-400 transition-[width] duration-150 ease-linear"
          style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
        />
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-mono tabular-nums text-cyan-300">
              {language === 'ta'
                ? `நிறுத்தம் ${stop.stopNumber} / ${stops.length}`
                : `Stop ${stop.stopNumber} of ${stops.length}`}
              {' · '}
              {paused
                ? language === 'ta'
                  ? 'இடைநிறுத்தப்பட்டது'
                  : 'Paused'
                : language === 'ta'
                  ? 'தானியங்கி சுற்றுலா'
                  : 'Auto-advancing'}
            </p>
            <h3 className="text-base md:text-lg font-bold text-slate-50 mt-0.5">
              {language === 'ta' ? stop.titleTa : stop.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit guided tour"
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{language === 'ta' ? 'வெளியேறு' : 'Exit Tour'}</span>
          </button>
        </div>

        <p className="text-xs md:text-sm leading-relaxed text-slate-300">
          {language === 'ta' ? stop.narrationTa : stop.narration}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {/* Stop indicator dots */}
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {stops.map((s, idx) => (
              <span
                key={s.id}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentIndex
                    ? 'w-6 bg-cyan-400'
                    : idx < currentIndex
                      ? 'w-2 bg-teal-400/70'
                      : 'w-2 bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onSpeakStop}
              aria-label="Read narration aloud"
              className="p-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-cyan-300 transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onPrev}
              disabled={isFirst}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-slate-100 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{language === 'ta' ? 'முந்தைய' : 'Previous'}</span>
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-xs font-medium text-slate-100 transition-colors cursor-pointer"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>
                {paused
                  ? language === 'ta'
                    ? 'தொடர்'
                    : 'Resume'
                  : language === 'ta'
                    ? 'நிறுத்து'
                    : 'Pause'}
              </span>
            </button>
            <button
              type="button"
              onClick={onNext}
              className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-xs font-semibold text-slate-950 transition-colors cursor-pointer"
            >
              <span>
                {isLast
                  ? language === 'ta'
                    ? 'முடிக்கவும்'
                    : 'Finish'
                  : language === 'ta'
                    ? 'அடுத்தது'
                    : 'Next'}
              </span>
              {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
