import React from 'react';
import { Info, Keyboard, MapPin, X } from 'lucide-react';
import { Language } from '../types/campus';

interface AboutModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'R', desc: 'Reset camera to aerial north view', descTa: 'கேமராவை மீட்டமை' },
  { key: 'N', desc: 'Toggle Day / Night lighting', descTa: 'பகல் / இரவு மாற்றம்' },
  { key: 'M', desc: 'Toggle 2D Mini-Map overlay', descTa: 'சிறிய வரைபடத்தைக் காட்டு/மறை' },
  { key: 'H', desc: 'Hide or show interface panels', descTa: 'இடைமுகத்தை மறை/காட்டு' },
  { key: 'ESC', desc: 'Exit walking mode or close modal', descTa: 'வெளியேறு' },
];

export const AboutModal: React.FC<AboutModalProps> = ({
  open,
  language,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70"
      role="dialog"
      aria-modal="true"
      aria-label="About Rathinam 3D Smart Campus"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl hud-surface overflow-hidden shadow-2xl animate-panel-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-700/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-cyan-300" />
            <h2 className="text-base font-bold text-slate-50">
              {language === 'ta' ? 'ரத்தினம் 3D ஸ்மார்ட் கேம்பஸ் பற்றி' : 'About Rathinam 3D Smart Campus'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed max-h-[75vh] overflow-y-auto campus-scroll">
          <p>
            {language === 'ta'
              ? 'ரத்தினம் 3D ஸ்மார்ட் கேம்பஸ் என்பது மாணவர்கள், பெற்றோர்கள் மற்றும் பார்வையாளர்கள் வளாகத்தை ஊடாடும் 3D வடிவில் ஆராய உதவும் வழிகாட்டித் தளமாகும்.'
              : 'Rathinam 3D Smart Campus is an interactive 3D campus exploration and wayfinding platform designed to help students, parents, and visitors locate buildings, facilities, and walking paths.'}
          </p>

          <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3.5 text-xs text-amber-100/95 flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-200">
                {language === 'ta' ? 'மாதிரி அமைப்பு அறிவிப்பு' : 'Illustrative Model Disclaimer'}
              </p>
              <p className="mt-1 text-amber-100/85">
                {language === 'ta'
                  ? 'கட்டிட நிலைகள், உயரங்கள், நடை தூரங்கள் மற்றும் விளக்கங்கள் மாதிரி மற்றும் செயல்முறை விளக்கத்திற்காக உருவாக்கப்பட்டவை; இவை சரிபார்க்கப்பட்ட GPS அளவீடுகள் அல்ல.'
                  : 'All 3D building footprints, heights, road positions, walking distances, times, and sample preview images are illustrative demonstration data inspired by campus reference views — not surveyed GPS coordinates or verified institutional records. Architectural .glb/.gltf models can be loaded per building.'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5 text-cyan-300" />
              <span>{language === 'ta' ? 'விசைப்பலகை குறுக்குவழிகள்' : 'Keyboard Shortcuts'}</span>
            </h3>
            <ul className="space-y-1.5">
              {SHORTCUTS.map((s) => (
                <li
                  key={s.key}
                  className="flex items-center justify-between gap-3 py-1 border-b border-slate-800/80 last:border-b-0 text-xs"
                >
                  <span className="text-slate-300">
                    {language === 'ta' ? s.descTa : s.desc}
                  </span>
                  <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-200 shrink-0">
                    {s.key}
                  </kbd>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
