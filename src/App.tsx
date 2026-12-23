import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildDefaultState,
  CleanConfigState,
  FeatureId,
  loadCleanState,
  saveCleanState,
} from './data/cleanModules';
import { eventToVk } from './lib/keyNames';
import CleanMenu from './components/CleanMenu';
import PreviewCanvas from './components/PreviewCanvas';

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) =>
    lNorm - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) =>
    Math.round(255 * x)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

export default function App() {
  const [state, setState] = useState<CleanConfigState>(() => loadCleanState());
  const [menuOpen, setMenuOpen] = useState(true);
  const [selectedId, setSelectedId] = useState<FeatureId>('CrystalAura');
  const [hue, setHue] = useState(190);
  const isBindingRef = useRef(false);

  useEffect(() => {
    saveCleanState(state);
  }, [state]);

  const rgbState = state.features.RGBOutline;
  const rgbEnabled = rgbState.enabled;
  const rgbSpeed = 2.2;
  const rgbSat = 95;
  const rgbMode = Number(rgbState.settings.mode ?? 0);

  useEffect(() => {
    if (!rgbEnabled) return;
    const id = window.setInterval(() => {
      setHue((prev) => {
        if (rgbMode === 1) {
          // Cyan / Gold alternation
          return prev < 120 ? 185 : 42;
        }
        return (prev + rgbSpeed * 2.2) % 360;
      });
    }, rgbMode === 1 ? 650 : 40);
    return () => window.clearInterval(id);
  }, [rgbEnabled, rgbSpeed, rgbMode]);

  const rgbColor = rgbEnabled ? hslToHex(hue, rgbSat, 60) : '#ffaa00';

  const handleToggleFeature = useCallback((id: FeatureId) => {
    setState((prev) => {
      const cur = prev.features[id];
      if (cur.alwaysActive) return prev;
      return {
        ...prev,
        features: {
          ...prev.features,
          [id]: { ...cur, enabled: !cur.enabled },
        },
      };
    });
  }, []);

  const handleToggleAlwaysActive = useCallback((id: FeatureId) => {
    setState((prev) => {
      const cur = prev.features[id];
      const nextAlways = !cur.alwaysActive;
      return {
        ...prev,
        features: {
          ...prev.features,
          [id]: {
            ...cur,
            alwaysActive: nextAlways,
            enabled: nextAlways ? true : cur.enabled,
          },
        },
      };
    });
  }, []);

  const handleUpdateSetting = useCallback(
    (id: FeatureId, key: string, value: boolean | number) => {
      setState((prev) => ({
        ...prev,
        features: {
          ...prev.features,
          [id]: {
            ...prev.features[id],
            settings: {
              ...prev.features[id].settings,
              [key]: value,
            },
          },
        },
      }));
    },
    [],
  );

  const handleUpdateKeybind = useCallback((id: FeatureId, vk: number) => {
    setState((prev) => ({
      ...prev,
      features: {
        ...prev.features,
        [id]: {
          ...prev.features[id],
          keybind: vk,
        },
      },
    }));
  }, []);

  // Global Numpad 0 menu toggle + per-feature keybinds (Crystal Aura, Kill Aura, etc.)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isBindingRef.current) return;
      if (e.repeat) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.code === 'Numpad0' || e.keyCode === 96) {
        e.preventDefault();
        setMenuOpen((v) => !v);
        return;
      }

      const pressedVk = eventToVk(e);
      if (!pressedVk) return;

      for (const [id, fs] of Object.entries(state.features) as [
        FeatureId,
        CleanConfigState['features'][FeatureId],
      ][]) {
        if (fs.keybind && fs.keybind === pressedVk) {
          handleToggleFeature(id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.features, handleToggleFeature]);

  return (
    <main className="h-screen w-screen overflow-hidden bg-[#07080a]">
      <PreviewCanvas
        state={state}
        rgbColor={rgbColor}
        rgbEnabled={rgbEnabled}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
      />

      <CleanMenu
        open={menuOpen}
        state={state}
        rgbColor={rgbColor}
        rgbEnabled={rgbEnabled}
        selectedId={selectedId}
        onSelectFeature={setSelectedId}
        onClose={() => setMenuOpen(false)}
        onToggleFeature={handleToggleFeature}
        onToggleAlwaysActive={handleToggleAlwaysActive}
        onUpdateSetting={handleUpdateSetting}
        onUpdateKeybind={handleUpdateKeybind}
        onBindingChange={(b) => {
          isBindingRef.current = b;
        }}
        onResetAll={() => setState(buildDefaultState())}
      />
    </main>
  );
}
