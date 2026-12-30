import React, { useState } from 'react';
import {
  Compass,
  Info,
  Layers,
  Menu,
  Moon,
  Navigation,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { CampusLocation, Language } from '../types/campus';
import { SearchBar } from './SearchBar';

export type ActivePanel = 'explorer' | 'directions' | 'facilities' | 'tour';

interface NavbarProps {
  activePanel: ActivePanel;
  language: Language;
  isNight: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectSearchResult: (loc: CampusLocation) => void;
  onSelectPanel: (panel: ActivePanel) => void;
  onOpenAbout: () => void;
  onToggleLanguage: () => void;
  onToggleNight: () => void;
  onToggleMobileMenu: () => void;
  onReturnHome: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePanel,
  language,
  isNight,
  searchQuery,
  onSearchChange,
  onSelectSearchResult,
  onSelectPanel,
  onOpenAbout,
  onToggleLanguage,
  onToggleNight,
  onToggleMobileMenu,
  onReturnHome,
}) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const navItems: Array<{
    id: ActivePanel;
    label: string;
    labelTa: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'explorer',
      label: 'Explore',
      labelTa: 'ஆய்வு',
      icon: <Compass className="w-3.5 h-3.5" />,
    },
    {
      id: 'directions',
      label: 'Directions',
      labelTa: 'வழிகள்',
      icon: <Navigation className="w-3.5 h-3.5" />,
    },
    {
      id: 'facilities',
      label: 'Facilities',
      labelTa: 'வசதிகள்',
      icon: <Layers className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-30 hud-surface border-t-0 border-x-0 rounded-none">
      <div className="h-14 px-3 sm:px-4 md:px-5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Menu (mobile) + Logo & App Name */}
        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Toggle campus directory menu"
            className="lg:hidden p-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onReturnHome}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4 text-cyan-300 group-hover:rotate-45 transition-transform duration-300" />
            </span>
            <span
              className="text-sm sm:text-base font-bold tracking-tight text-slate-50 group-hover:text-cyan-200 transition-colors whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Rathinam <span className="text-cyan-300">3D</span>
              <span className="hidden sm:inline text-slate-200 font-semibold"> Smart Campus</span>
            </span>
          </button>
        </div>

        {/* Zone 2: Integrated Live Search Bar (Desktop / Tablet) */}
        <div className="hidden md:block flex-1 max-w-md min-w-[200px]">
          <SearchBar
            query={searchQuery}
            language={language}
            onQueryChange={onSearchChange}
            onSelectResult={onSelectSearchResult}
            compact
            inputId="navbar-search-input"
          />
        </div>

        {/* Zone 3: Single-line navigation + utility toggles */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <nav className="hidden xl:flex items-center gap-1 mr-1" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = activePanel === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPanel(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent'
                  }`}
                >
                  {item.icon}
                  <span>{language === 'ta' ? item.labelTa : item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenAbout}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>{language === 'ta' ? 'பற்றி' : 'About'}</span>
            </button>
          </nav>

          {/* Compact mobile search trigger */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Toggle search bar"
            className="md:hidden p-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
          >
            {mobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          {/* About button for tablet/mobile */}
          <button
            type="button"
            onClick={onOpenAbout}
            aria-label="About Rathinam 3D Smart Campus"
            className="xl:hidden p-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
          >
            <Info className="w-4 h-4" />
          </button>

          {/* Language toggle */}
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Toggle language between English and Tamil"
            className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-slate-800/90 hover:bg-slate-700 text-cyan-200 border border-cyan-400/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {language === 'en' ? 'EN / தமிழ்' : 'தமிழ் / EN'}
          </button>

          {/* Day / Night toggle */}
          <button
            type="button"
            onClick={onToggleNight}
            aria-label={isNight ? 'Switch to Day mode' : 'Switch to Night mode'}
            title={isNight ? 'Day Mode (N)' : 'Night Mode (N)'}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
              isNight
                ? 'bg-indigo-500/25 text-amber-300 border-indigo-400/40 hover:bg-indigo-500/35'
                : 'bg-slate-800/90 text-cyan-300 border-slate-700/80 hover:bg-slate-700'
            }`}
          >
            {isNight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable mobile search bar */}
      {mobileSearchOpen && (
        <div className="md:hidden px-3 pb-2.5 pt-1 border-t border-slate-800/80">
          <SearchBar
            query={searchQuery}
            language={language}
            onQueryChange={onSearchChange}
            onSelectResult={(loc) => {
              onSelectSearchResult(loc);
              setMobileSearchOpen(false);
            }}
            compact
            inputId="mobile-navbar-search"
          />
        </div>
      )}
    </header>
  );
};
