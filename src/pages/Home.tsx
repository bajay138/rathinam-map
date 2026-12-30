import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Footprints,
  Map as MapIcon,
  Play,
  Search,
} from 'lucide-react';
import { CAMPUS_LOCATIONS, LOCATION_BY_ID } from '../data/campusLocations';
import { TOUR_STOPS } from '../data/tourStops';
import { useCamera } from '../hooks/useCamera';
import { useNavigation } from '../hooks/useNavigation';
import { useVoice } from '../hooks/useVoice';
import { CampusScene, CampusSceneHandle, CustomModelUpload } from '../three/CampusScene';
import {
  CampusLocation,
  MapMode,
  SidebarFilter,
  VirtualWalkStatus,
  WalkerState,
} from '../types/campus';
import { ActivePanel, Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { LocationPanel } from '../components/LocationPanel';
import { GuidedTour } from '../components/GuidedTour';
import { NavigationPanel } from '../components/NavigationPanel';
import { MiniMap } from '../components/MiniMap';
import { VoiceNavigation } from '../components/VoiceNavigation';
import { MapControls } from '../components/MapControls';
import { ExplorePanel } from '../components/ExplorePanel';
import { AboutModal } from '../components/AboutModal';

const FAVORITES_KEY = 'rathinam_smart_campus_favorites_v1';
const RECENTS_KEY = 'rathinam_smart_campus_recents_v1';

function loadStringList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string' && Boolean(LOCATION_BY_ID[x]))
      : [];
  } catch {
    return [];
  }
}

export const Home: React.FC = () => {
  const [hasEntered, setHasEntered] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>('explorer');
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [aboutOpen, setAboutOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SidebarFilter>('All');
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);

  // Saved Favorites & Recents (localStorage)
  const [favorites, setFavorites] = useState<string[]>(() => loadStringList(FAVORITES_KEY));
  const [recents, setRecents] = useState<string[]>(() => loadStringList(RECENTS_KEY));

  // View & Map Controls
  const [isNight, setIsNight] = useState(false);
  const [mapMode, setMapMode] = useState<MapMode>('3d');
  const [labelsVisible, setLabelsVisible] = useState(true);
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [compassDeg, setCompassDeg] = useState(0);
  const [hudHidden, setHudHidden] = useState(false);

  // Free Walking Mode (WASD)
  const [isWalking, setIsWalking] = useState(false);
  const [walkerState, setWalkerState] = useState<WalkerState | null>(null);

  // Virtual Walk along Active Route
  const [virtualWalk, setVirtualWalk] = useState<VirtualWalkStatus>({
    active: false,
    paused: false,
    progress: 0,
    destinationName: '',
  });

  // Loading & compatibility
  const [loadProgress, setLoadProgress] = useState(5);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Guided Tour state
  const [tourActive, setTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [tourPaused, setTourPaused] = useState(false);
  const [tourElapsed, setTourElapsed] = useState(0);

  // Custom GLB/GLTF model uploader
  const [customModel, setCustomModel] = useState<CustomModelUpload | null>(null);
  const [customModelStatus, setCustomModelStatus] = useState<string | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  // Subtle toast notification
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const sceneRef = useRef<CampusSceneHandle | null>(null);
  const { cameraGoal, goToPreset, focusLocation, resetCamera } = useCamera();
  const navigation = useNavigation();
  const voice = useVoice('en');

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist favorites & recents
  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENTS_KEY, JSON.stringify(recents));
    } catch {
      // ignore storage errors
    }
  }, [recents]);

  // Listen to fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const selectedLocation = selectedLocationId ? LOCATION_BY_ID[selectedLocationId] ?? null : null;

  // Highlighted IDs from active search / category filter
  const highlightedIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q && selectedCategory === 'All') return [];
    if (selectedCategory === 'Favorites') return favorites;
    if (selectedCategory === 'Recent') return recents;
    return CAMPUS_LOCATIONS.filter((loc) => {
      const catOk = selectedCategory === 'All' || loc.category === selectedCategory;
      const qOk =
        !q ||
        loc.name.toLowerCase().includes(q) ||
        loc.nameTa.toLowerCase().includes(q) ||
        loc.shortName.toLowerCase().includes(q) ||
        loc.category.toLowerCase().includes(q) ||
        loc.aliases.some((a) => a.toLowerCase().includes(q)) ||
        loc.facilities.some((f) => f.toLowerCase().includes(q));
      return catOk && qOk;
    }).map((l) => l.id);
  }, [searchQuery, selectedCategory, favorites, recents]);

  const handleLoadProgress = useCallback((progress: number, ready: boolean) => {
    setLoadProgress(progress);
    if (ready) {
      window.setTimeout(() => setSceneReady(true), 220);
    }
  }, []);

  const recordRecent = useCallback((id: string) => {
    setRecents((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8));
  }, []);

  const handleSelectLocationById = useCallback(
    (id: string | null, speakNow = false) => {
      if (!id) {
        setSelectedLocationId(null);
        return;
      }
      const loc = LOCATION_BY_ID[id];
      if (!loc) return;
      setHasEntered(true);
      setIsWalking(false);
      setVirtualWalk((prev) => (prev.active ? { ...prev, active: false, paused: false } : prev));
      setSelectedLocationId(loc.id);
      setCustomModelStatus(null);
      recordRecent(loc.id);
      focusLocation(loc);

      if (speakNow || voice.voiceEnabled) {
        const msg =
          voice.language === 'ta'
            ? `நீங்கள் தற்போது ${loc.nameTa} பகுதியைப் பார்க்கிறீர்கள். ${loc.descriptionTa}`
            : `You are now viewing ${loc.name}. ${loc.description}`;
        voice.speak(msg, voice.language, speakNow);
      }
    },
    [focusLocation, recordRecent, voice]
  );

  const handleSelectLocationObj = useCallback(
    (loc: CampusLocation) => {
      handleSelectLocationById(loc.id, false);
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    },
    [handleSelectLocationById]
  );

  // Support shareable URL parameter (?loc=<id>)
  const urlHandledRef = useRef(false);
  useEffect(() => {
    if (!sceneReady || urlHandledRef.current) return;
    urlHandledRef.current = true;
    try {
      const params = new URLSearchParams(window.location.search);
      const locParam = params.get('loc');
      if (locParam && LOCATION_BY_ID[locParam]) {
        handleSelectLocationById(locParam, false);
      }
    } catch {
      // ignore invalid URLs
    }
  }, [sceneReady, handleSelectLocationById]);

  const handleToggleFavorite = useCallback(
    (locationId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(locationId);
        const next = exists ? prev.filter((id) => id !== locationId) : [locationId, ...prev];
        const name = LOCATION_BY_ID[locationId]?.shortName ?? 'Location';
        showToast(exists ? `Removed ${name} from favorites` : `Saved ${name} to favorites`);
        return next;
      });
    },
    [showToast]
  );

  const handleShareLocation = useCallback(
    async (loc: CampusLocation) => {
      const shareUrl = `${window.location.origin}${window.location.pathname}?loc=${encodeURIComponent(
        loc.id
      )}`;
      try {
        if (navigator.share) {
          await navigator.share({
            title: `${loc.name} · Rathinam 3D Smart Campus`,
            text: `Explore ${loc.name} on the Rathinam 3D Smart Campus map.`,
            url: shareUrl,
          });
          return;
        }
      } catch {
        // user canceled or share unsupported, fall through to clipboard
      }
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast(`Link copied for ${loc.shortName}`);
      } catch {
        showToast(`Share URL: ?loc=${loc.id}`);
      }
    },
    [showToast]
  );

  const handleCaptureScreenshot = useCallback(() => {
    const dataUrl = sceneRef.current?.captureScreenshot();
    if (!dataUrl) {
      showToast('Screenshot unavailable in current view');
      return;
    }
    const link = document.createElement('a');
    link.download = 'rathinam-smart-campus.png';
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Saved rathinam-smart-campus.png');
  }, [showToast]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        showToast('Fullscreen blocked by browser');
      });
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, [showToast]);

  // Guided Tour
  const startTour = useCallback(() => {
    setHasEntered(true);
    setIsWalking(false);
    setVirtualWalk({ active: false, paused: false, progress: 0, destinationName: '' });
    setActivePanel('tour');
    setSidebarOpen(false);
    setTourActive(true);
    setTourIndex(0);
    setTourPaused(false);
    setTourElapsed(0);
    setMapMode('3d');

    const stop = TOUR_STOPS[0];
    const loc = LOCATION_BY_ID[stop.locationId];
    if (loc) {
      setSelectedLocationId(loc.id);
      recordRecent(loc.id);
      focusLocation(loc, stop.cameraOffset);
    }
    if (voice.voiceEnabled) {
      voice.speak(voice.language === 'ta' ? stop.narrationTa : stop.narration, voice.language);
    }
  }, [focusLocation, recordRecent, voice]);

  const goToTourStop = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(TOUR_STOPS.length - 1, idx));
      setTourIndex(clamped);
      setTourElapsed(0);
      const stop = TOUR_STOPS[clamped];
      const loc = LOCATION_BY_ID[stop.locationId];
      if (loc) {
        setSelectedLocationId(loc.id);
        recordRecent(loc.id);
        focusLocation(loc, stop.cameraOffset);
      }
      if (voice.voiceEnabled) {
        voice.speak(voice.language === 'ta' ? stop.narrationTa : stop.narration, voice.language);
      }
    },
    [focusLocation, recordRecent, voice]
  );

  const exitTour = useCallback(() => {
    setTourActive(false);
    setTourPaused(false);
    setTourElapsed(0);
    setActivePanel('explorer');
    voice.stop();
  }, [voice]);

  const tourElapsedRef = useRef(0);
  useEffect(() => {
    tourElapsedRef.current = tourElapsed;
  }, [tourElapsed]);

  useEffect(() => {
    if (!tourActive || tourPaused) return;
    const stop = TOUR_STOPS[tourIndex];
    if (!stop) return;

    const timer = window.setInterval(() => {
      const next = tourElapsedRef.current + 0.15;
      if (next >= stop.durationSec) {
        if (tourIndex < TOUR_STOPS.length - 1) {
          tourElapsedRef.current = 0;
          goToTourStop(tourIndex + 1);
        } else {
          tourElapsedRef.current = stop.durationSec;
          setTourElapsed(stop.durationSec);
          setTourPaused(true);
        }
      } else {
        tourElapsedRef.current = next;
        setTourElapsed(next);
      }
    }, 150);

    return () => window.clearInterval(timer);
  }, [tourActive, tourPaused, tourIndex, goToTourStop]);

  // Top nav switching
  const handleSelectPanel = useCallback(
    (panel: ActivePanel) => {
      setHasEntered(true);
      setActivePanel(panel);
      if (panel === 'tour') {
        startTour();
      } else if (panel === 'directions') {
        setTourActive(false);
        setSidebarOpen(false);
      } else if (panel === 'facilities') {
        setTourActive(false);
      } else {
        setTourActive(false);
        setSidebarOpen(true);
      }
    },
    [startTour]
  );

  const handleNavigateHere = useCallback(
    (destinationId: string) => {
      const resolvedStart =
        destinationId === 'main-entrance' ? 'chill-yard' : 'main-entrance';
      setTourActive(false);
      setVirtualWalk({ active: false, paused: false, progress: 0, destinationName: '' });
      setActivePanel('directions');
      setSidebarOpen(false);
      const route = navigation.computeRoute(resolvedStart, destinationId);
      if (route) {
        sceneRef.current?.frameRoute(route);
        if (voice.voiceEnabled) {
          const dest = LOCATION_BY_ID[destinationId];
          if (dest) {
            voice.speak(
              voice.language === 'ta'
                ? `${dest.nameTa} செல்லும் பாதை காண்பிக்கப்பட்டுள்ளது. தோராய தூரம் ${route.totalDistanceMeters} மீட்டர்.`
                : `Route to ${dest.name} displayed. Approximate distance is ${route.totalDistanceMeters} meters, about ${route.estimatedMinutes} minutes walking.`
            );
          }
        }
      }
    },
    [navigation, voice]
  );

  const handleStartVirtualWalk = useCallback(() => {
    if (!navigation.activeRoute) return;
    const dest = LOCATION_BY_ID[navigation.activeRoute.toId];
    setIsWalking(false);
    setTourActive(false);
    setMapMode('3d');
    setVirtualWalk({
      active: true,
      paused: false,
      progress: 0,
      destinationName: dest?.name ?? 'Destination',
    });
  }, [navigation.activeRoute]);

  const handleVirtualWalkProgress = useCallback(
    (progress: number, done: boolean) => {
      setVirtualWalk((prev) => {
        if (!prev.active) return prev;
        if (done) {
          showToast(`Arrived at ${prev.destinationName}`);
          return { active: false, paused: false, progress: 1, destinationName: '' };
        }
        return { ...prev, progress };
      });
    },
    [showToast]
  );

  const handleUploadCustomModel = useCallback((locationId: string, file: File) => {
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    setCustomModel({
      locationId,
      fileUrl: url,
      nonce: Date.now(),
    });
  }, []);

  const toggleWalking = useCallback(() => {
    setHasEntered(true);
    setTourActive(false);
    setVirtualWalk({ active: false, paused: false, progress: 0, destinationName: '' });
    setSelectedLocationId(null);
    setMapMode('3d');
    setIsWalking((prev) => {
      const next = !prev;
      if (next) {
        setSidebarOpen(false);
        setActivePanel('explorer');
      }
      return next;
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        if (aboutOpen) {
          setAboutOpen(false);
        } else if (activePanel === 'facilities') {
          setActivePanel('explorer');
        } else if (isWalking) {
          setIsWalking(false);
        } else if (virtualWalk.active) {
          setVirtualWalk({ active: false, paused: false, progress: 0, destinationName: '' });
        }
        return;
      }
      if (!hasEntered || isWalking) return;

      if (e.key === 'h' || e.key === 'H') {
        setHudHidden((v) => !v);
      } else if (e.key === 'r' || e.key === 'R') {
        resetCamera();
      } else if (e.key === 'm' || e.key === 'M') {
        setShowMiniMap((v) => !v);
      } else if (e.key === 'n' || e.key === 'N') {
        setIsNight((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasEntered, isWalking, aboutOpen, activePanel, virtualWalk.active, resetCamera]);

  const currentTourStop = TOUR_STOPS[tourIndex];
  const tourProgress = currentTourStop ? tourElapsed / currentTourStop.durationSec : 0;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#07111f]">
      {/* 3D Campus Viewport OR Interactive 2D WebGL Fallback */}
      {webglUnavailable ? (
        <MiniMap
          visible
          fullFallback
          selectedLocationId={selectedLocationId}
          activeRoute={navigation.activeRoute}
          walkerState={walkerState}
          isWalking={isWalking}
          onSelectLocation={handleSelectLocationObj}
        />
      ) : (
        <CampusScene
          ref={sceneRef}
          selectedLocationId={selectedLocationId}
          highlightedIds={highlightedIds}
          activeRoute={navigation.activeRoute}
          isNight={isNight}
          isWalking={isWalking}
          virtualWalkActive={virtualWalk.active}
          virtualWalkPaused={virtualWalk.paused}
          mapMode={mapMode}
          labelsVisible={labelsVisible}
          isLanding={!hasEntered}
          cameraGoal={cameraGoal}
          customModel={customModel}
          onSelectLocation={(id) => handleSelectLocationById(id, false)}
          onExitWalking={() => setIsWalking(false)}
          onWalkerMove={setWalkerState}
          onVirtualWalkProgress={handleVirtualWalkProgress}
          onCompassChange={setCompassDeg}
          onLoadProgress={handleLoadProgress}
          onWebGLUnavailable={() => setWebglUnavailable(true)}
          onCustomModelStatus={setCustomModelStatus}
        />
      )}

      {/* Smooth Loading Screen Overlay */}
      {!sceneReady && !webglUnavailable && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07111f] px-6 text-center">
          <p className="text-xs font-mono tracking-widest text-cyan-300 uppercase">
            Rathinam 3D Smart Campus
          </p>
          <h1 className="mt-2 text-2xl md:text-3xl font-bold text-slate-50">
            Preparing 3D Campus Environment
          </h1>
          <div className="mt-6 w-64 h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-cyan-400 transition-[width] duration-200 ease-out"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs font-mono tabular-nums text-slate-400">
            {loadProgress}% loaded
          </p>
        </div>
      )}

      {/* Landing Screen Overlay (live 3D campus orbits behind) */}
      {!hasEntered && sceneReady && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-between p-6 md:p-10 bg-gradient-to-t from-[#07111f]/90 via-[#07111f]/20 to-[#07111f]/65 pointer-events-none">
          <div className="w-full max-w-6xl flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center">
                <Compass className="w-4 h-4 text-cyan-300" />
              </span>
              <span
                className="text-sm sm:text-base md:text-lg font-bold tracking-tight text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Rathinam <span className="text-cyan-300">3D</span> Smart Campus
              </span>
            </div>
            <button
              type="button"
              onClick={() => voice.setLanguage(voice.language === 'en' ? 'ta' : 'en')}
              className="px-3 py-1.5 text-xs font-semibold rounded-md hud-surface text-cyan-200 hover:text-white transition-colors cursor-pointer"
            >
              {voice.language === 'en' ? 'EN / தமிழ்' : 'தமிழ் / EN'}
            </button>
          </div>

          <div className="w-full max-w-2xl text-center pb-8 md:pb-14 pointer-events-auto">
            <p className="text-xs md:text-sm font-medium text-cyan-300 tracking-wide">
              Coimbatore · Interactive 3D Demonstration Layout
            </p>
            <h1 className="mt-2 text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.06]">
              Rathinam 3D
              <span className="block text-cyan-300 mt-1">Smart Campus</span>
            </h1>
            <p className="mt-3 text-base md:text-lg text-slate-200/95">
              Explore. Navigate. Discover.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setHasEntered(true);
                  setActivePanel('explorer');
                  setSidebarOpen(window.innerWidth >= 1024);
                  goToPreset('aerial');
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Campus</span>
              </button>

              <button
                type="button"
                onClick={startTour}
                className="flex items-center gap-2 px-5 py-3 rounded-lg hud-surface hover:border-cyan-400/60 text-slate-50 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4 text-cyan-300" />
                <span>Start Guided Tour</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHasEntered(true);
                  setActivePanel('directions');
                  setSidebarOpen(false);
                }}
                className="flex items-center gap-2 px-5 py-3 rounded-lg hud-surface hover:border-cyan-400/60 text-slate-200 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Search className="w-4 h-4 text-teal-300" />
                <span>Find Route</span>
              </button>
            </div>

            <p className="mt-5 text-[11px] text-slate-300/80">
              Illustrative 3D model featuring Rathinam College, Global University, Tech Park, AIC RAISE, Grand Hall, Public School, and railway corridor.
            </p>
          </div>

          <div className="text-[11px] text-slate-300/75">
            Drag to orbit · Scroll to zoom · Right-drag to pan · Click any building
          </div>
        </div>
      )}

      {/* Main Interactive Explorer Chrome */}
      {hasEntered && (
        <>
          <Navbar
            activePanel={activePanel}
            language={voice.language}
            isNight={isNight}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectSearchResult={(loc) => handleSelectLocationObj(loc)}
            onSelectPanel={handleSelectPanel}
            onOpenAbout={() => setAboutOpen(true)}
            onToggleLanguage={() =>
              voice.setLanguage(voice.language === 'en' ? 'ta' : 'en')
            }
            onToggleNight={() => setIsNight((v) => !v)}
            onToggleMobileMenu={() => {
              if (activePanel === 'directions') {
                setActivePanel('explorer');
                setSidebarOpen(true);
              } else {
                setSidebarOpen((v) => !v);
              }
            }}
            onReturnHome={() => {
              setTourActive(false);
              setIsWalking(false);
              setVirtualWalk({ active: false, paused: false, progress: 0, destinationName: '' });
              setSelectedLocationId(null);
              setHasEntered(false);
              goToPreset('aerial');
            }}
          />

          {/* Left Collapsible Directory Sidebar */}
          {!hudHidden && !isWalking && activePanel !== 'directions' && (
            <Sidebar
              open={sidebarOpen}
              onToggleOpen={() => setSidebarOpen((v) => !v)}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              selectedLocationId={selectedLocationId}
              favorites={favorites}
              recents={recents}
              language={voice.language}
              onSelectLocation={handleSelectLocationObj}
            />
          )}

          {/* Left Directions & Route Planner Panel */}
          {!hudHidden && !isWalking && activePanel === 'directions' && (
            <NavigationPanel
              open
              onClose={() => setActivePanel('explorer')}
              fromId={navigation.fromId}
              toId={navigation.toId}
              activeRoute={navigation.activeRoute}
              routeError={navigation.routeError}
              virtualWalk={virtualWalk}
              language={voice.language}
              onFromChange={navigation.setFromId}
              onToChange={navigation.setToId}
              onSwap={navigation.swapEndpoints}
              onFindRoute={() => {
                const route = navigation.computeRoute();
                if (route) sceneRef.current?.frameRoute(route);
              }}
              onReverseRoute={() => {
                const prevFrom = navigation.fromId;
                const prevTo = navigation.toId;
                navigation.swapEndpoints();
                const route = navigation.computeRoute(prevTo, prevFrom);
                if (route) sceneRef.current?.frameRoute(route);
              }}
              onRecenterRoute={() => {
                if (navigation.activeRoute) {
                  sceneRef.current?.frameRoute(navigation.activeRoute);
                }
              }}
              onClearRoute={() => {
                navigation.clearRoute();
                setVirtualWalk({ active: false, paused: false, progress: 0, destinationName: '' });
              }}
              onStartVirtualWalk={handleStartVirtualWalk}
              onPauseResumeVirtualWalk={() =>
                setVirtualWalk((prev) => ({ ...prev, paused: !prev.paused }))
              }
              onStopVirtualWalk={() =>
                setVirtualWalk({ active: false, paused: false, progress: 0, destinationName: '' })
              }
            />
          )}

          {/* Right-side Floating Map Controls */}
          {!hudHidden && !isWalking && !webglUnavailable && (
            <MapControls
              mapMode={mapMode}
              labelsVisible={labelsVisible}
              isFullscreen={isFullscreen}
              compassDeg={compassDeg}
              onZoomIn={() => sceneRef.current?.zoomBy(0.8)}
              onZoomOut={() => sceneRef.current?.zoomBy(1.25)}
              onRotateLeft={() => sceneRef.current?.rotateBy(Math.PI / 6)}
              onRotateRight={() => sceneRef.current?.rotateBy(-Math.PI / 6)}
              onResetCamera={() => {
                setSelectedLocationId(null);
                setMapMode('3d');
                resetCamera();
              }}
              onToggleMapMode={() => {
                setIsWalking(false);
                setVirtualWalk({ active: false, paused: false, progress: 0, destinationName: '' });
                setMapMode((m) => (m === '3d' ? '2d' : '3d'));
              }}
              onToggleLabels={() => setLabelsVisible((v) => !v)}
              onCaptureScreenshot={handleCaptureScreenshot}
              onToggleFullscreen={handleToggleFullscreen}
            />
          )}

          {/* Right Panel (Desktop) / Bottom Sheet (Mobile) for Selected Building */}
          {!hudHidden && !isWalking && selectedLocation && (
            <LocationPanel
              location={selectedLocation}
              language={voice.language}
              isFavorite={favorites.includes(selectedLocation.id)}
              activeRoute={navigation.activeRoute}
              customModelStatus={customModelStatus}
              onClose={() => setSelectedLocationId(null)}
              onToggleFavorite={handleToggleFavorite}
              onShare={handleShareLocation}
              onFocusBuilding={(loc) => focusLocation(loc)}
              onNavigateHere={handleNavigateHere}
              onSpeakDetails={(loc) => {
                const msg =
                  voice.language === 'ta'
                    ? `நீங்கள் தற்போது ${loc.nameTa} பகுதியைப் பார்க்கிறீர்கள். ${loc.descriptionTa}`
                    : `You are now viewing ${loc.name}. ${loc.description}`;
                voice.speak(msg, voice.language, true);
              }}
              onUploadCustomModel={handleUploadCustomModel}
            />
          )}

          {/* Free First-person Walking Mode Overlay */}
          {isWalking && (
            <div className="fixed top-[68px] left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg hud-surface text-xs text-slate-200 flex items-center gap-3 whitespace-nowrap">
              <span className="font-semibold text-amber-300">Walking Mode</span>
              <span className="hidden sm:inline text-slate-400">
                W A S D to move · Drag mouse to look · ESC to exit
              </span>
              <button
                type="button"
                onClick={() => setIsWalking(false)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-medium cursor-pointer"
              >
                Exit
              </button>
            </div>
          )}

          {/* Guided Tour Card */}
          {tourActive && !isWalking && !hudHidden && (
            <GuidedTour
              stops={TOUR_STOPS}
              currentIndex={tourIndex}
              paused={tourPaused}
              progress={tourProgress}
              language={voice.language}
              onPrev={() => goToTourStop(tourIndex - 1)}
              onNext={() => {
                if (tourIndex < TOUR_STOPS.length - 1) {
                  goToTourStop(tourIndex + 1);
                } else {
                  exitTour();
                }
              }}
              onTogglePause={() => setTourPaused((p) => !p)}
              onSpeakStop={() => {
                const s = TOUR_STOPS[tourIndex];
                if (!s) return;
                voice.speak(
                  voice.language === 'ta' ? s.narrationTa : s.narration,
                  voice.language,
                  true
                );
              }}
              onExit={exitTour}
            />
          )}

          {/* Interactive 2D Mini-Map */}
          {!hudHidden && !tourActive && !selectedLocation && (
            <MiniMap
              visible={showMiniMap && !webglUnavailable}
              selectedLocationId={selectedLocationId}
              activeRoute={navigation.activeRoute}
              walkerState={walkerState}
              isWalking={isWalking}
              onSelectLocation={handleSelectLocationObj}
            />
          )}

          {/* Compact Quick-Action Dock (sits cleanly above the status bar) */}
          {!tourActive && !selectedLocation && (
            <div className="hidden md:flex fixed bottom-10 left-1/2 -translate-x-1/2 z-20 flex-col items-center">
              <button
                type="button"
                onClick={() => setHudHidden((v) => !v)}
                aria-label={hudHidden ? 'Show controls' : 'Hide controls'}
                className="mb-1 px-2 py-0.5 rounded-t-md hud-surface border-b-0 text-[10px] font-medium text-slate-300 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
              >
                {hudHidden ? (
                  <>
                    <ChevronUp className="w-3 h-3" />
                    <span>Show UI</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3" />
                    <span>Hide UI</span>
                  </>
                )}
              </button>

              {!hudHidden && (
                <div
                  role="toolbar"
                  aria-label="Quick campus actions"
                  className="flex items-center gap-1 px-2 py-1.5 rounded-xl hud-surface"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsWalking(false);
                      setMapMode('3d');
                      goToPreset('aerial');
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-slate-800/80 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Aerial
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsWalking(false);
                      setMapMode('3d');
                      goToPreset('entrance');
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-200 hover:text-white hover:bg-slate-800/80 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Entrance
                  </button>
                  <button
                    type="button"
                    onClick={startTour}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-cyan-200 hover:bg-cyan-500/15 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>Tour</span>
                  </button>

                  <span className="h-4 w-px bg-slate-700/80 mx-0.5" />

                  <button
                    type="button"
                    onClick={toggleWalking}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isWalking
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                        : 'text-slate-200 hover:text-white hover:bg-slate-800/80'
                    }`}
                  >
                    <Footprints className="w-3.5 h-3.5" />
                    <span>{isWalking ? 'Exit Walk' : 'Walk'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowMiniMap((v) => !v)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      showMiniMap
                        ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                    }`}
                  >
                    <MapIcon className="w-3.5 h-3.5" />
                    <span>Mini-Map</span>
                  </button>

                  <VoiceNavigation
                    supported={voice.supported}
                    enabled={voice.voiceEnabled}
                    isSpeaking={voice.isSpeaking}
                    language={voice.language}
                    onToggle={voice.toggleVoice}
                    onSelectLanguage={voice.setLanguage}
                  />
                </div>
              )}
            </div>
          )}

          {/* Subtle Bottom Status Bar */}
          <footer className="fixed bottom-0 inset-x-0 z-20 h-8 px-3 sm:px-4 bg-[#06101d]/92 border-t border-slate-800/90 flex items-center justify-between gap-3 text-[10px] sm:text-[11px] text-slate-400">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 truncate">
              <span className="font-mono font-semibold text-cyan-300 shrink-0">
                {mapMode.toUpperCase()}
              </span>
              <span className="text-slate-600">·</span>
              <span className="truncate text-slate-200">
                {selectedLocation
                  ? voice.language === 'ta'
                    ? selectedLocation.nameTa
                    : selectedLocation.name
                  : voice.language === 'ta'
                    ? 'ரத்தினம் வளாகம்'
                    : 'No building selected'}
              </span>
              {virtualWalk.active && (
                <>
                  <span className="text-slate-600 hidden sm:inline">·</span>
                  <span className="text-teal-300 hidden sm:inline">
                    Virtual Walk {Math.round(virtualWalk.progress * 100)}%
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <span>{isNight ? 'Night' : 'Day'}</span>
              <span className="text-slate-600">·</span>
              <span className="hidden sm:inline text-slate-300">Illustrative Model</span>
              <button
                type="button"
                onClick={() => handleSelectPanel('directions')}
                className="xl:hidden text-cyan-300 font-medium cursor-pointer"
              >
                Directions
              </button>
              <button
                type="button"
                onClick={() => handleSelectPanel('facilities')}
                className="xl:hidden text-slate-300 font-medium cursor-pointer"
              >
                Overview
              </button>
            </div>
          </footer>

          {/* Subtle Toast Notification */}
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="fixed top-[68px] left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-lg hud-surface border border-cyan-400/40 text-xs font-medium text-cyan-100 shadow-xl animate-panel-in pointer-events-none"
            >
              {toast}
            </div>
          )}

          {/* Explore Landmarks, Overview & Legend Modal */}
          <ExplorePanel
            open={activePanel === 'facilities'}
            language={voice.language}
            onClose={() => setActivePanel('explorer')}
            onSelectLocation={handleSelectLocationObj}
          />

          {/* About Modal */}
          <AboutModal
            open={aboutOpen}
            language={voice.language}
            onClose={() => setAboutOpen(false)}
          />
        </>
      )}
    </div>
  );
};
