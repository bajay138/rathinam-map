import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../data/campusLocations';
import { CampusLocation, Language } from '../types/campus';
import { searchLocations } from '../utils/search';

interface SearchBarProps {
  query: string;
  language: Language;
  onQueryChange: (q: string) => void;
  onSelectResult: (location: CampusLocation) => void;
  compact?: boolean;
  inputId?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  language,
  onQueryChange,
  onSelectResult,
  compact = false,
  inputId,
}) => {
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    return searchLocations(CAMPUS_LOCATIONS, query).slice(0, 7);
  }, [query]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  const showDropdown = focused && query.trim().length > 0;

  const commitSelection = (loc: CampusLocation) => {
    onSelectResult(loc);
    setFocused(false);
    setActiveIndex(-1);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex items-center gap-2 rounded-lg bg-slate-900/90 border border-slate-700/80 focus-within:border-cyan-400/75 transition-colors ${
          compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
        }`}
      >
        <Search className="w-4 h-4 text-cyan-400 shrink-0" />
        <input
          id={inputId}
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 160)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setFocused(true);
              setActiveIndex((prev) =>
                suggestions.length === 0 ? -1 : (prev + 1) % suggestions.length
              );
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((prev) =>
                suggestions.length === 0
                  ? -1
                  : (prev - 1 + suggestions.length) % suggestions.length
              );
            } else if (e.key === 'Enter') {
              if (suggestions.length > 0) {
                e.preventDefault();
                const target =
                  activeIndex >= 0 && activeIndex < suggestions.length
                    ? suggestions[activeIndex]
                    : suggestions[0];
                commitSelection(target);
              }
            } else if (e.key === 'Escape') {
              setFocused(false);
              setActiveIndex(-1);
            }
          }}
          placeholder={
            language === 'ta'
              ? 'கட்டிடங்கள், துறைகள் அல்லது அடையாளங்களைத் தேடுக...'
              : 'Search buildings, departments, or landmarks...'
          }
          className={`w-full bg-transparent text-slate-100 placeholder:text-slate-400 focus:outline-none ${
            compact ? 'text-xs sm:text-sm' : 'text-sm'
          }`}
          aria-label="Search buildings, departments, or landmarks"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          role="combobox"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              onQueryChange('');
              setActiveIndex(-1);
            }}
            className="text-slate-400 hover:text-white cursor-pointer shrink-0"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 py-1 rounded-xl hud-surface border border-slate-700/90 z-50 max-h-72 overflow-y-auto campus-scroll shadow-2xl"
        >
          {suggestions.length === 0 ? (
            <div className="px-3.5 py-3 text-xs text-slate-400">
              {language === 'ta'
                ? 'பொருந்தும் இடங்கள் எதுவும் இல்லை.'
                : `No locations match "${query.trim()}".`}
            </div>
          ) : (
            suggestions.map((loc, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={loc.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitSelection(loc);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full px-3 py-2 text-left transition-colors flex items-center justify-between gap-2.5 cursor-pointer ${
                    isActive ? 'bg-cyan-500/20 text-white' : 'hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MapPin
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: loc.accentColor }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-slate-100 truncate">
                        {language === 'ta' ? loc.nameTa : loc.name}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {loc.category} · {loc.locationLabel}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium text-cyan-300 whitespace-nowrap shrink-0">
                    {language === 'ta' ? 'வரைபடத்தில்' : 'View on map'}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
