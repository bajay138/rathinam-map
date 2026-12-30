import React from 'react';
import {
  BookOpen,
  Building2,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  FlaskConical,
  Home,
  MapPin,
  Shield,
  Star,
  Trophy,
  Utensils,
} from 'lucide-react';
import { CAMPUS_CATEGORIES, CAMPUS_LOCATIONS } from '../data/campusLocations';
import { CampusLocation, Language, SidebarFilter } from '../types/campus';

interface SidebarProps {
  open: boolean;
  onToggleOpen: () => void;
  searchQuery: string;
  selectedCategory: SidebarFilter;
  onSelectCategory: (filter: SidebarFilter) => void;
  selectedLocationId: string | null;
  favorites: string[];
  recents: string[];
  language: Language;
  onSelectLocation: (loc: CampusLocation) => void;
}

const FILTER_META: Record<SidebarFilter, { label: string; labelTa: string; icon: React.ReactNode }> = {
  All: {
    label: 'Explore Campus',
    labelTa: 'அனைத்து இடங்கள்',
    icon: <Compass className="w-3.5 h-3.5" />,
  },
  Favorites: {
    label: 'Favorites',
    labelTa: 'பிடித்தவை',
    icon: <Star className="w-3.5 h-3.5" />,
  },
  Recent: {
    label: 'Recent',
    labelTa: 'சமீபத்தியவை',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  Academic: {
    label: 'Academic Buildings',
    labelTa: 'கல்வி வளாகங்கள்',
    icon: <Building2 className="w-3.5 h-3.5" />,
  },
  'Technology Park': {
    label: 'Technology Park',
    labelTa: 'தொழில்நுட்ப பூங்கா',
    icon: <Cpu className="w-3.5 h-3.5" />,
  },
  Administration: {
    label: 'Administration',
    labelTa: 'நிர்வாகம்',
    icon: <Shield className="w-3.5 h-3.5" />,
  },
  Laboratories: {
    label: 'Laboratories',
    labelTa: 'ஆய்வகங்கள்',
    icon: <FlaskConical className="w-3.5 h-3.5" />,
  },
  Library: {
    label: 'Library',
    labelTa: 'நூலகம்',
    icon: <BookOpen className="w-3.5 h-3.5" />,
  },
  Sports: {
    label: 'Sports',
    labelTa: 'விளையாட்டு',
    icon: <Trophy className="w-3.5 h-3.5" />,
  },
  'Food and Cafeteria': {
    label: 'Food and Cafeteria',
    labelTa: 'உணவகம் & சதுக்கம்',
    icon: <Utensils className="w-3.5 h-3.5" />,
  },
  Parking: {
    label: 'Parking',
    labelTa: 'வாகன நிறுத்துமிடம்',
    icon: <Car className="w-3.5 h-3.5" />,
  },
  Hostels: {
    label: 'Hostels',
    labelTa: 'விடுதிகள்',
    icon: <Home className="w-3.5 h-3.5" />,
  },
  'Events and Hangouts': {
    label: 'Grand Hall & Events',
    labelTa: 'கலையரங்கம்',
    icon: <MapPin className="w-3.5 h-3.5" />,
  },
  'Nearby Places': {
    label: 'Nearby Places',
    labelTa: 'அருகிலுள்ள இடங்கள்',
    icon: <MapPin className="w-3.5 h-3.5" />,
  },
};

const ALL_FILTERS: SidebarFilter[] = [
  'All',
  'Favorites',
  'Recent',
  ...CAMPUS_CATEGORIES,
];

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  onToggleOpen,
  searchQuery,
  selectedCategory,
  onSelectCategory,
  selectedLocationId,
  favorites,
  recents,
  language,
  onSelectLocation,
}) => {
  const q = searchQuery.trim().toLowerCase();

  const filteredLocations = React.useMemo(() => {
    let base: CampusLocation[];
    if (selectedCategory === 'Favorites') {
      base = CAMPUS_LOCATIONS.filter((l) => favorites.includes(l.id));
    } else if (selectedCategory === 'Recent') {
      base = recents
        .map((id) => CAMPUS_LOCATIONS.find((l) => l.id === id))
        .filter((l): l is CampusLocation => Boolean(l));
    } else if (selectedCategory === 'All') {
      base = CAMPUS_LOCATIONS;
    } else {
      base = CAMPUS_LOCATIONS.filter((l) => l.category === selectedCategory);
    }

    if (!q) return base;
    return base.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.nameTa.toLowerCase().includes(q) ||
        loc.shortName.toLowerCase().includes(q) ||
        loc.category.toLowerCase().includes(q) ||
        loc.aliases.some((a) => a.toLowerCase().includes(q)) ||
        loc.facilities.some((f) => f.toLowerCase().includes(q))
    );
  }, [selectedCategory, favorites, recents, q]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={onToggleOpen}
        aria-label="Open campus directory"
        className="hidden lg:flex fixed top-[68px] left-3 z-20 items-center gap-1.5 px-3 py-2 rounded-lg hud-surface text-xs font-semibold text-cyan-200 hover:text-white hover:border-cyan-400/50 transition-colors cursor-pointer"
      >
        <Compass className="w-3.5 h-3.5" />
        <span>{language === 'ta' ? 'இடங்கள்' : 'Directory'}</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    );
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="lg:hidden fixed inset-0 top-14 z-20 bg-slate-950/50"
        onClick={onToggleOpen}
        aria-hidden="true"
      />

      <aside
        aria-label="Campus directory"
        className="fixed top-[62px] sm:top-[68px] left-3 bottom-12 z-30 lg:z-20 w-[min(290px,calc(100vw-24px))] rounded-xl hud-surface flex flex-col overflow-hidden animate-panel-in"
      >
        {/* Header */}
        <div className="px-4 pt-3.5 pb-2.5 border-b border-slate-700/60 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-50">
              {language === 'ta' ? 'வளாக அடைவு' : 'Campus Directory'}
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
              {filteredLocations.length} / {CAMPUS_LOCATIONS.length}{' '}
              {language === 'ta' ? 'இடங்கள் (மாதிரி)' : 'mapped · illustrative'}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label="Collapse campus directory"
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Category list */}
        <div className="px-2.5 py-2 border-b border-slate-700/50 max-h-52 overflow-y-auto campus-scroll">
          <div className="grid grid-cols-1 gap-0.5" role="tablist" aria-label="Campus categories">
            {ALL_FILTERS.map((filter) => {
              const active = selectedCategory === filter;
              const meta = FILTER_META[filter];
              const count =
                filter === 'All'
                  ? CAMPUS_LOCATIONS.length
                  : filter === 'Favorites'
                    ? favorites.length
                    : filter === 'Recent'
                      ? recents.length
                      : CAMPUS_LOCATIONS.filter((l) => l.category === filter).length;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(filter)}
                  className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                      : 'text-slate-300 border border-transparent hover:bg-slate-800/75 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0 truncate">
                    <span className={active ? 'text-cyan-300' : 'text-slate-400'}>
                      {meta.icon}
                    </span>
                    <span className="truncate">
                      {language === 'ta' ? meta.labelTa : meta.label}
                    </span>
                  </span>
                  <span className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Locations list */}
        <div className="flex-1 overflow-y-auto campus-scroll px-2 py-2 space-y-1">
          {filteredLocations.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-slate-400 leading-relaxed">
              {selectedCategory === 'Favorites'
                ? language === 'ta'
                  ? 'பிடித்த இடங்கள் எதுவும் சேர்க்கப்படவில்லை. கட்டிடத் தகவலில் ★ அழுத்தவும்.'
                  : 'No favorite locations yet. Click the star on any building panel to save it.'
                : selectedCategory === 'Recent'
                  ? language === 'ta'
                    ? 'சமீபத்தில் பார்த்த இடங்கள் இல்லை.'
                    : 'No recently viewed locations yet.'
                  : language === 'ta'
                    ? 'பொருந்தும் இடங்கள் எதுவும் இல்லை.'
                    : 'No matching campus locations found.'}
            </div>
          ) : (
            filteredLocations.map((loc) => {
              const isSelected = loc.id === selectedLocationId;
              const isFav = favorites.includes(loc.id);
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelectLocation(loc)}
                  className={`w-full px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500/20 border border-cyan-400/45'
                      : 'border border-transparent hover:bg-slate-800/75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs sm:text-sm font-medium truncate ${
                        isSelected ? 'text-cyan-100' : 'text-slate-100'
                      }`}
                    >
                      {language === 'ta' ? loc.nameTa : loc.name}
                    </span>
                    {isFav && (
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                    )}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400 truncate">
                    {loc.locationLabel}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
};
