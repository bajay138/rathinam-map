import React from 'react';
import { ArrowRight, Compass, X } from 'lucide-react';
import { CAMPUS_CATEGORIES, CAMPUS_LOCATIONS, LOCATION_BY_ID } from '../data/campusLocations';
import { ROUTE_EDGES } from '../data/campusRoutes';
import { CampusLocation, Language } from '../types/campus';

interface ExplorePanelProps {
  open: boolean;
  language: Language;
  onClose: () => void;
  onSelectLocation: (loc: CampusLocation) => void;
}

const FEATURED_IDS = [
  'rathinam-college',
  'tech-park',
  'grand-hall',
  'international-school',
  'aic-raise',
];

const LEGEND_ITEMS = [
  { color: '#38bdf8', label: 'Academic Blocks', labelTa: 'கல்வி வளாகங்கள்' },
  { color: '#06b6d4', label: 'Tech Park & Incubator', labelTa: 'டெக் பார்க் & மையம்' },
  { color: '#818cf8', label: 'Event Venue', labelTa: 'கலையரங்கம்' },
  { color: '#10b981', label: 'Sports & Turf', labelTa: 'விளையாட்டு திடல்கள்' },
  { color: '#f59e0b', label: 'Parking & Amenities', labelTa: 'நிறுத்துமிடம் & வசதி' },
  { color: '#94a3b8', label: 'Railway Corridor (no crossing)', labelTa: 'ரயில் பாதை' },
  { color: '#22d3ee', label: 'Active Walking Route', labelTa: 'நடை பாதை' },
];

export const ExplorePanel: React.FC<ExplorePanelProps> = ({
  open,
  language,
  onClose,
  onSelectLocation,
}) => {
  if (!open) return null;

  const featuredLocations = FEATURED_IDS.map((id) => LOCATION_BY_ID[id]).filter(
    (l): l is CampusLocation => Boolean(l)
  );

  // Derived real counts from the local campus dataset — zero invented institutional stats
  const totalMapped = CAMPUS_LOCATIONS.length;
  const academicCount = CAMPUS_LOCATIONS.filter((l) => l.category === 'Academic').length;
  const categoryCount = CAMPUS_CATEGORIES.length;
  const walkwayEdges = ROUTE_EDGES.length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label="Explore campus landmarks and overview"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] rounded-2xl hud-surface flex flex-col overflow-hidden shadow-2xl animate-panel-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-700/70 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center">
              <Compass className="w-4 h-4 text-cyan-300" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-50">
                {language === 'ta' ? 'முக்கிய வளாக இடங்கள் & வசதிகள்' : 'Explore Landmarks & Overview'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {language === 'ta'
                  ? 'தேர்ந்தெடுக்கப்பட்ட மாதிரி வளாக அமைப்பு · சரிபார்க்கப்படாத தோராய தகவல்கள்'
                  : 'Curated campus highlights · illustrative sample dataset'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close explore panel"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto campus-scroll p-5 space-y-6">
          {/* Campus Overview strip (real computed dataset counts) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-900/80 border border-slate-700/60 p-3">
              <p className="text-[11px] text-slate-400">
                {language === 'ta' ? 'வரைபட இடங்கள்' : 'Mapped Locations'}
              </p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-cyan-300">
                {totalMapped}
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-700/60 p-3">
              <p className="text-[11px] text-slate-400">
                {language === 'ta' ? 'கல்வி கட்டிடங்கள்' : 'Academic Locations'}
              </p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-sky-300">
                {academicCount}
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-700/60 p-3">
              <p className="text-[11px] text-slate-400">
                {language === 'ta' ? 'வகைகள்' : 'Categories'}
              </p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-teal-300">
                {categoryCount}
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/80 border border-slate-700/60 p-3">
              <p className="text-[11px] text-slate-400">
                {language === 'ta' ? 'நடை பாதை இணைப்புகள்' : 'Walkway Links'}
              </p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-indigo-300">
                {walkwayEdges}
              </p>
            </div>
          </div>

          {/* Curated Landmark Cards */}
          <div>
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">
              {language === 'ta' ? 'முக்கிய அடையாளங்கள்' : 'Featured Landmarks'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {featuredLocations.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    onSelectLocation(loc);
                    onClose();
                  }}
                  className="group text-left rounded-xl bg-slate-900/80 border border-slate-700/70 hover:border-cyan-400/50 overflow-hidden transition-colors flex flex-col cursor-pointer"
                >
                  {loc.previewImage ? (
                    <div className="relative h-28 w-full bg-slate-950 overflow-hidden">
                      <img
                        src={loc.previewImage}
                        alt={loc.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                    </div>
                  ) : (
                    <div
                      className="h-20 w-full flex items-end p-3"
                      style={{
                        background: `linear-gradient(135deg, ${loc.accentColor}22, #0f172a)`,
                      }}
                    >
                      <span className="text-[10px] font-mono text-slate-300 uppercase tracking-wide">
                        {loc.category}
                      </span>
                    </div>
                  )}
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-100 group-hover:text-cyan-200 transition-colors">
                        {language === 'ta' ? loc.nameTa : loc.name}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">
                        {language === 'ta' ? loc.descriptionTa : loc.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-cyan-300 pt-1">
                      <span>{loc.locationLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Map Legend */}
          <div className="rounded-xl bg-slate-900/75 border border-slate-700/60 p-4">
            <h3 className="text-xs font-semibold text-slate-200 mb-2.5">
              {language === 'ta' ? 'வரைபட குறிப்பு' : 'Map Legend'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {LEGEND_ITEMS.map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-xs text-slate-300">
                  <span
                    className="w-3 h-3 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">
                    {language === 'ta' ? item.labelTa : item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
