import React, { useRef } from 'react';
import {
  Crosshair,
  MapPin,
  Navigation,
  Share2,
  Star,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { CampusLocation, ComputedRoute, Language } from '../types/campus';

interface LocationPanelProps {
  location: CampusLocation | null;
  language: Language;
  isFavorite: boolean;
  activeRoute: ComputedRoute | null;
  customModelStatus: string | null;
  onClose: () => void;
  onToggleFavorite: (locationId: string) => void;
  onShare: (location: CampusLocation) => void;
  onFocusBuilding: (location: CampusLocation) => void;
  onNavigateHere: (locationId: string) => void;
  onSpeakDetails: (location: CampusLocation) => void;
  onUploadCustomModel: (locationId: string, file: File) => void;
}

export const LocationPanel: React.FC<LocationPanelProps> = ({
  location,
  language,
  isFavorite,
  activeRoute,
  customModelStatus,
  onClose,
  onToggleFavorite,
  onShare,
  onFocusBuilding,
  onNavigateHere,
  onSpeakDetails,
  onUploadCustomModel,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!location) return null;

  const isRouteDestination = activeRoute?.toId === location.id;

  return (
    <section
      aria-label="Selected building details"
      className="fixed bottom-11 inset-x-2.5 max-h-[58vh] md:bottom-auto md:inset-x-auto md:top-[68px] md:right-[62px] md:w-[324px] md:max-h-[calc(100vh-132px)] z-30 rounded-2xl md:rounded-xl hud-surface flex flex-col overflow-hidden animate-panel-in shadow-2xl"
    >
      {/* Mobile drag indicator */}
      <div className="md:hidden flex justify-center pt-2 pb-1 shrink-0">
        <span className="w-10 h-1 rounded-full bg-slate-600/80" />
      </div>

      {/* Optional illustrative preview image */}
      {location.previewImage && (
        <div className="relative h-28 md:h-32 w-full bg-slate-900 shrink-0 overflow-hidden">
          <img
            src={location.previewImage}
            alt={location.previewCaption || location.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081221] via-[#081221]/30 to-transparent" />
          <p className="absolute bottom-2 left-3 right-20 text-[10px] text-slate-200/90 truncate">
            {location.previewCaption || 'Illustrative sample preview'}
          </p>
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFavorite(location.id)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
              className="p-1.5 rounded-md bg-slate-950/75 text-slate-200 hover:text-amber-300 transition-colors cursor-pointer"
            >
              <Star
                className={`w-4 h-4 ${isFavorite ? 'text-amber-400 fill-amber-400' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close location panel"
              className="p-1.5 rounded-md bg-slate-950/75 text-slate-200 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="p-4 overflow-y-auto campus-scroll space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] text-cyan-300 font-medium">
              {location.category}
              {location.isIllustrative ? ' · Illustrative data' : ''}
            </p>
            <h2 className="mt-1 text-base md:text-lg font-bold text-slate-50 leading-snug">
              {language === 'ta' ? location.nameTa : location.name}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
              <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">{location.locationLabel}</span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">{location.floors}</p>
          </div>

          {!location.previewImage && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onToggleFavorite(location.id)}
                aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                className="p-1.5 rounded-md text-slate-400 hover:text-amber-300 hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                <Star
                  className={`w-4 h-4 ${isFavorite ? 'text-amber-400 fill-amber-400' : ''}`}
                />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close location panel"
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Estimated walking time when active route ends here */}
        {isRouteDestination && activeRoute && (
          <div className="px-3 py-2 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-between text-xs">
            <span className="text-cyan-200 font-medium">
              {language === 'ta' ? 'செயலில் உள்ள பாதை' : 'Active Route Estimate'}
            </span>
            <span className="font-mono tabular-nums text-white font-semibold">
              {activeRoute.totalDistanceMeters} m · ~{activeRoute.estimatedMinutes} min
            </span>
          </div>
        )}

        <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
          {language === 'ta' ? location.descriptionTa : location.description}
        </p>

        <div>
          <h3 className="text-xs font-semibold text-slate-200 mb-1.5">
            {language === 'ta' ? 'வசதிகள் (மாதிரி)' : 'Facilities (Sample)'}
          </h3>
          <ul className="space-y-1">
            {location.facilities.map((facility) => (
              <li
                key={facility}
                className="text-xs text-slate-300 flex items-center gap-2 py-1 border-b border-slate-800/80 last:border-b-0"
              >
                <span className="w-1 h-1 rounded-full bg-cyan-400 shrink-0" />
                <span>{facility}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onNavigateHere(location.id)}
            className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>{language === 'ta' ? 'வழி காட்டு' : 'Get Directions'}</span>
          </button>

          <button
            type="button"
            onClick={() => onFocusBuilding(location)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-100 text-xs font-medium border border-slate-700/80 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5 text-cyan-300" />
            <span>{language === 'ta' ? 'மையப்படுத்து' : 'Focus'}</span>
          </button>

          <button
            type="button"
            onClick={() => onShare(location)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-100 text-xs font-medium border border-slate-700/80 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-teal-300" />
            <span>{language === 'ta' ? 'பகிர்' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSpeakDetails(location)}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-100 text-xs font-medium border border-slate-700/80 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
            <span>{language === 'ta' ? 'கேட்க' : 'Speak'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-100 text-xs font-medium border border-slate-700/80 transition-colors whitespace-nowrap cursor-pointer"
            title="Replace placeholder geometry with a local .glb or .gltf architectural model"
          >
            <Upload className="w-3.5 h-3.5 text-teal-300" />
            <span>Load .GLB</span>
          </button>

          <input
            ref={fileRef}
            type="file"
            accept=".glb,.gltf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadCustomModel(location.id, file);
              e.target.value = '';
            }}
          />
        </div>

        {customModelStatus && (
          <p className="text-[11px] text-teal-300 pt-0.5">{customModelStatus}</p>
        )}
      </div>
    </section>
  );
};
