import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Footprints,
  Keyboard,
  Pickaxe,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import {
  CLEAN_FEATURES,
  CleanConfigState,
  exportHorionJson,
  FeatureId,
  SettingDef,
} from '../data/cleanModules';
import { eventToVk, getKeybindName } from '../lib/keyNames';

interface CleanMenuProps {
  open: boolean;
  state: CleanConfigState;
  rgbColor: string;
  rgbEnabled: boolean;
  onClose: () => void;
  onSelectFeature: (id: FeatureId) => void;
  selectedId: FeatureId;
  onToggleFeature: (id: FeatureId) => void;
  onToggleAlwaysActive: (id: FeatureId) => void;
  onUpdateSetting: (id: FeatureId, key: string, value: boolean | number) => void;
  onUpdateKeybind: (id: FeatureId, vk: number) => void;
  onBindingChange: (isBinding: boolean) => void;
  onResetAll: () => void;
}

const FEATURE_ICONS: Record<FeatureId, typeof Sparkles> = {
  CrystalAura: Zap,
  AutoTotem: Shield,
  KillAura: Swords,
  RGBOutline: Sparkles,
  AutoSprint: Footprints,
  AutoTool: Pickaxe,
  FullBright: Sun,
};

export default function CleanMenu({
  open,
  state,
  rgbColor,
  rgbEnabled,
  onClose,
  selectedId,
  onSelectFeature,
  onToggleFeature,
  onToggleAlwaysActive,
  onUpdateSetting,
  onUpdateKeybind,
  onBindingChange,
  onResetAll,
}: CleanMenuProps) {
  const [bindingId, setBindingId] = useState<FeatureId | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    onBindingChange(bindingId !== null);
  }, [bindingId, onBindingChange]);

  useEffect(() => {
    if (!bindingId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const vk = e.key === 'Escape' ? 0 : eventToVk(e);
      onUpdateKeybind(bindingId, vk);
      setBindingId(null);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [bindingId, onUpdateKeybind]);

  if (!open) return null;

  const activeDef = CLEAN_FEATURES.find((f) => f.id === selectedId) ?? CLEAN_FEATURES[0];
  const activeState = state.features[activeDef.id];
  const borderAccent = rgbEnabled ? rgbColor : activeDef.accent;
  const isOn = activeState.enabled || activeState.alwaysActive;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(exportHorionJson(state), null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(exportHorionJson(state), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Horion-Clean-Smart.h';
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderSetting = (s: SettingDef) => {
    const raw = activeState.settings[s.key] ?? s.defaultValue;

    if (s.type === 'bool') {
      const val = Boolean(raw);
      return (
        <button
          key={s.key}
          type="button"
          onClick={() => onUpdateSetting(activeDef.id, s.key, !val)}
          className="flex w-full items-center justify-between gap-3 border border-[#22242a] bg-[#0e1014] px-3.5 py-2.5 text-left transition-colors hover:border-[#363a45]"
        >
          <span className="text-xs font-medium text-[#e7e8ec]">{s.label}</span>
          <span
            className="inline-flex h-5 w-9 shrink-0 items-center rounded-full border p-0.5 transition-colors"
            style={{
              borderColor: val ? borderAccent : '#333640',
              backgroundColor: val ? `${borderAccent}28` : '#15171c',
              justifyContent: val ? 'flex-end' : 'flex-start',
            }}
          >
            <span
              className="h-3.5 w-3.5 rounded-full"
              style={{ backgroundColor: val ? borderAccent : '#555966' }}
            />
          </span>
        </button>
      );
    }

    const idx = Math.max(0, Math.min(s.options.length - 1, Number(raw) || 0));
    return (
      <div
        key={s.key}
        className="flex flex-wrap items-center justify-between gap-3 border border-[#22242a] bg-[#0e1014] px-3.5 py-2.5"
      >
        <span className="text-xs font-medium text-[#e7e8ec]">{s.label}</span>
        <div className="flex flex-wrap gap-1.5">
          {s.options.map((opt, i) => {
            const selected = i === idx;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onUpdateSetting(activeDef.id, s.key, i)}
                className="border px-3 py-1 text-xs font-medium transition-colors"
                style={{
                  borderColor: selected ? borderAccent : '#2c2f38',
                  backgroundColor: selected ? `${borderAccent}24` : '#14161b',
                  color: selected ? '#ffffff' : '#9ca1ae',
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden bg-[#0b0c10] shadow-2xl"
        style={{
          border: `1.5px solid ${borderAccent}`,
          boxShadow: rgbEnabled ? `0 0 32px ${rgbColor}2c` : '0 20px 60px rgba(0,0,0,0.8)',
        }}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#22242a] bg-[#101217] px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/horion-banner.png"
              alt="Horion"
              className="h-5 w-auto object-contain opacity-95"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span className="h-4 w-[1px] bg-[#2a2d35]" />
            <span className="font-mono text-[11px] text-[#9ea3b0]">
              NUMPAD 0 &middot; AUTO-TUNED
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="border border-[#2a2d35] bg-[#15171d] p-1 text-[#999] hover:border-white hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Two-column body: 7 features + smart summary */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <aside className="flex shrink-0 flex-row gap-1 overflow-x-auto border-b border-[#22242a] bg-[#0e1014] p-2 md:w-52 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
            {CLEAN_FEATURES.map((def) => {
              const Icon = FEATURE_ICONS[def.id];
              const fs = state.features[def.id];
              const active = fs.enabled || fs.alwaysActive;
              const selected = def.id === activeDef.id;
              return (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => onSelectFeature(def.id)}
                  className={`flex shrink-0 items-center justify-between gap-2 border px-3 py-2.5 text-left transition-colors md:w-full ${
                    selected
                      ? 'bg-[#171a22] text-white'
                      : 'border-transparent text-[#9ea3b0] hover:bg-[#14171d] hover:text-white'
                  }`}
                  style={{
                    borderColor: selected ? (rgbEnabled ? rgbColor : def.accent) : undefined,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: active ? (rgbEnabled ? rgbColor : def.accent) : '#606573' }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium">{def.name}</div>
                      {fs.keybind > 0 && (
                        <div className="font-mono text-[9px] text-[#777c89]">
                          {getKeybindName(fs.keybind)}
                        </div>
                      )}
                    </div>
                  </div>
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: active ? '#55ff55' : '#30333c' }}
                  />
                </button>
              );
            })}
          </aside>

          {/* Right pane */}
          <section className="flex-1 overflow-y-auto p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#22242a] pb-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-white">{activeDef.name}</h2>
                  {activeState.alwaysActive && (
                    <span className="border border-[#55ff55]/40 bg-[#55ff55]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#55ff55]">
                      ALWAYS ACTIVE
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#9aa0ae]">
                  {activeDef.shortDesc}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setBindingId((prev) => (prev === activeDef.id ? null : activeDef.id))
                  }
                  className="inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[11px] transition-colors"
                  style={{
                    borderColor: bindingId === activeDef.id ? borderAccent : '#323640',
                    backgroundColor:
                      bindingId === activeDef.id ? `${borderAccent}20` : '#14161c',
                    color: bindingId === activeDef.id ? '#ffffff' : '#c8ccd6',
                  }}
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  {bindingId === activeDef.id
                    ? 'PRESS KEY (ESC clears)'
                    : `KEY: ${getKeybindName(activeState.keybind)}`}
                </button>

                <button
                  type="button"
                  disabled={activeState.alwaysActive}
                  onClick={() => onToggleFeature(activeDef.id)}
                  className="min-w-[84px] border px-3 py-1.5 font-mono text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-80"
                  style={{
                    borderColor: isOn ? '#55ff55' : '#3a3e4a',
                    backgroundColor: isOn ? 'rgba(85,255,85,0.14)' : '#15171d',
                    color: isOn ? '#55ff55' : '#9aa0ad',
                  }}
                >
                  {isOn ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {/* Minimal essential controls only */}
            <div className="mt-4 space-y-2.5">
              {activeDef.alwaysActiveCapable && (
                <button
                  type="button"
                  onClick={() => onToggleAlwaysActive(activeDef.id)}
                  className="flex w-full items-center justify-between border border-[#2a332b] bg-[#0f1610] px-3.5 py-2.5 text-left"
                >
                  <span className="text-xs font-semibold text-[#55ff55]">
                    Keep Always Active
                  </span>
                  <span className="font-mono text-xs text-[#55ff55]">
                    {activeState.alwaysActive ? 'LOCKED ON' : 'OFF'}
                  </span>
                </button>
              )}

              {activeDef.settings.map((s) => renderSetting(s))}
            </div>

            {/* Locked Smart Profile Summary */}
            <div className="mt-5 border border-[#22242a] bg-[#0e1014] p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                  Smart Auto-Tuned Profile
                </span>
                <span
                  className="font-mono text-[10px]"
                  style={{ color: borderAccent }}
                >
                  NO TWEAKING NEEDED
                </span>
              </div>
              <ul className="mt-2.5 space-y-2">
                {activeDef.autoProfile.map((line) => (
                  <li key={line} className="flex items-start gap-2 text-xs text-[#b5bac6]">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: isOn ? '#55ff55' : '#555966' }}
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#22242a] bg-[#101217] px-4 py-2.5 text-[11px]">
          <span className="font-mono text-[#777c89]">
            Press <span className="text-white">Numpad 0</span> to toggle menu
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1 border border-[#2c2f38] bg-[#15171d] px-2.5 py-1 text-[#b0b5c2] hover:border-[#ff5555] hover:text-[#ff7777]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 border border-[#2c2f38] bg-[#15171d] px-2.5 py-1 text-[#b0b5c2] hover:border-white hover:text-white"
            >
              {copied ? <Check className="h-3 w-3 text-[#55ff55]" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy .h'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1 border px-2.5 py-1 font-medium text-white"
              style={{
                borderColor: borderAccent,
                backgroundColor: `${borderAccent}20`,
              }}
            >
              <Download className="h-3 w-3" />
              Export .h
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
