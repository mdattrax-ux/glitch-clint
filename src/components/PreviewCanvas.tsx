import { useEffect, useState } from 'react';
import { CLEAN_FEATURES, CleanConfigState } from '../data/cleanModules';
import { getKeybindName } from '../lib/keyNames';

interface PreviewCanvasProps {
  state: CleanConfigState;
  rgbColor: string;
  rgbEnabled: boolean;
  menuOpen: boolean;
  onOpenMenu: () => void;
}

interface ActionPulse {
  id: number;
  label: string;
  color: string;
}

export default function PreviewCanvas({
  state,
  rgbColor,
  rgbEnabled,
  menuOpen,
  onOpenMenu,
}: PreviewCanvasProps) {
  const [pulse, setPulse] = useState<ActionPulse | null>(null);
  const [aimAngle, setAimAngle] = useState(0);

  const ca = state.features.CrystalAura;
  const ka = state.features.KillAura;
  const fb = state.features.FullBright;
  const totem = state.features.AutoTotem;
  const sprint = state.features.AutoSprint;
  const tool = state.features.AutoTool;

  const nightVision = fb.enabled && Number(fb.settings.mode ?? 0) === 1;
  const isSmoothKillAura = Number(ka.settings.mode ?? 0) === 0;
  const killAuraActive = ka.enabled || ka.alwaysActive;
  const rightClickOnly = Number(ca.settings.clickProfile ?? 0) === 1;

  useEffect(() => {
    if (!killAuraActive) return;
    const speed = isSmoothKillAura ? 0.055 : 0.16;
    const id = window.setInterval(() => {
      setAimAngle((prev) => (prev + speed) % (Math.PI * 2));
    }, 30);
    return () => window.clearInterval(id);
  }, [killAuraActive, isSmoothKillAura]);

  const firePulse = (label: string, color: string) => {
    const id = Date.now();
    setPulse({ id, label, color });
    window.setTimeout(() => {
      setPulse((cur) => (cur?.id === id ? null : cur));
    }, 850);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (menuOpen || !ca.enabled) return;

    if (e.button === 2) {
      firePulse('RIGHT CLICK → Obsidian Place + Crystal + Instant Blast', '#ff55ff');
    } else if (e.button === 0 && !rightClickOnly) {
      firePulse('LEFT CLICK → Instant Crystal Blast / Break Sync', '#55ffff');
    }
  };

  const activeList = CLEAN_FEATURES.filter((d) => {
    const fs = state.features[d.id];
    return fs.enabled || fs.alwaysActive;
  });

  // Auto-tuned 8.0x gamma glow when Full Bright is enabled.
  const brightStrength = fb.enabled ? 0.34 : 0;

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden select-none transition-colors duration-300"
      onMouseDown={handleMouseDown}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        backgroundColor: nightVision ? '#0f1913' : '#08090c',
        backgroundImage: `
          radial-gradient(ellipse 75% 65% at 50% 45%, rgba(${nightVision ? '160,255,190' : '255,238,185'}, ${brightStrength}), transparent 75%),
          linear-gradient(to right, rgba(255,255,255,${fb.enabled ? 0.055 : 0.025}) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255,255,255,${fb.enabled ? 0.055 : 0.025}) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 40px 40px, 40px 40px',
      }}
    >
      {/* Top-Left Brand + Numpad 0 Button */}
      <div className="absolute left-4 top-4 z-10 flex items-center gap-2.5">
        <div
          className="flex items-center gap-2 bg-[#0c0d11]/90 px-3 py-1.5 backdrop-blur-sm"
          style={{
            border: `1.5px solid ${rgbEnabled ? rgbColor : '#2a2d35'}`,
            boxShadow: rgbEnabled ? `0 0 16px ${rgbColor}38` : undefined,
          }}
        >
          <span className="font-mono text-xs font-bold tracking-wider text-white">
            HORION
          </span>
          <span className="font-mono text-[10px] text-[#8e93a2]">AUTO SMART</span>
        </div>

        <button
          type="button"
          onClick={onOpenMenu}
          className="border border-[#333742] bg-[#101218]/90 px-2.5 py-1.5 font-mono text-[11px] text-[#d6d8df] transition-colors hover:border-white hover:text-white"
        >
          Menu (Numpad 0)
        </button>
      </div>

      {/* Top-Right Compact Active ArrayList */}
      <div className="absolute right-4 top-4 z-10 flex flex-col items-end gap-1">
        {activeList.map((def) => {
          const fs = state.features[def.id];
          const color = rgbEnabled ? rgbColor : def.accent;
          return (
            <div
              key={def.id}
              className="bg-[#0b0c10]/90 px-2.5 py-0.5 font-mono text-xs text-white"
              style={{ borderRight: `2px solid ${color}` }}
            >
              {def.name}
              {fs.keybind > 0 && (
                <span className="ml-1.5 text-[10px] text-[#858a99]">
                  [{getKeybindName(fs.keybind)}]
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Center Live Preview */}
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4">
        <div className="flex flex-wrap items-center justify-center gap-8">
          {/* Target Entity + Kill Aura Ring + RGB Outline */}
          <div className="relative flex h-44 w-44 items-center justify-center">
            {killAuraActive && (
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 180 180"
              >
                <circle
                  cx="90"
                  cy="90"
                  r="80"
                  fill="none"
                  stroke={rgbEnabled ? rgbColor : '#ff5555'}
                  strokeOpacity="0.32"
                  strokeDasharray={isSmoothKillAura ? '10 6' : '3 3'}
                  strokeWidth="1.5"
                />
                <circle
                  cx={90 + Math.cos(aimAngle) * 80}
                  cy={90 + Math.sin(aimAngle) * 80}
                  r="5"
                  fill={rgbEnabled ? rgbColor : '#ff5555'}
                />
              </svg>
            )}
            <div
              className="flex h-28 w-20 flex-col items-center justify-center bg-[#151821]/85 font-mono text-[10px] text-[#b8bcc8]"
              style={{
                border: `2px solid ${rgbEnabled ? rgbColor : '#2c303a'}`,
                boxShadow: rgbEnabled
                  ? `0 0 24px ${rgbColor}55, inset 0 0 14px ${rgbColor}24`
                  : undefined,
              }}
            >
              <span className="font-semibold text-white">TARGET</span>
              {killAuraActive && (
                <span className="mt-1 text-[9px] text-[#ff7777]">
                  {isSmoothKillAura ? 'SMOOTH' : 'NORMAL'}
                </span>
              )}
              {totem.enabled && (
                <span className="mt-0.5 text-[9px] text-[#ffaa00]">TOTEM</span>
              )}
            </div>
          </div>

          {/* Obsidian + Crystal Sync Block */}
          <div className="flex flex-col items-center gap-2">
            <div
              className="flex h-24 w-24 flex-col items-center justify-center bg-[#191326]/90 font-mono text-[10px]"
              style={{
                border: `2px solid ${
                  ca.enabled ? '#ff55ff' : rgbEnabled ? rgbColor : '#2c303a'
                }`,
                boxShadow: ca.enabled
                  ? '0 0 26px rgba(255,85,255,0.5)'
                  : rgbEnabled
                    ? `0 0 18px ${rgbColor}48`
                    : undefined,
              }}
            >
              <span className="font-semibold text-white">
                {ca.enabled ? 'CRYSTAL' : 'OBSIDIAN'}
              </span>
              <span
                className="mt-1 text-[9px]"
                style={{ color: ca.enabled ? '#ff88ff' : '#858a99' }}
              >
                {ca.enabled ? 'SYNCED' : 'STANDBY'}
              </span>
            </div>
            <div className="font-mono text-[10px] text-[#858a99]">
              Key: <span className="text-white">{getKeybindName(ca.keybind)}</span>
            </div>
          </div>
        </div>

        {/* Live Action Feedback */}
        <div className="flex h-8 items-center justify-center">
          {pulse ? (
            <div
              className="border bg-[#0b0c10]/95 px-3.5 py-1 font-mono text-xs font-medium"
              style={{ borderColor: pulse.color, color: pulse.color }}
            >
              {pulse.label}
            </div>
          ) : (
            <span className="font-mono text-[11px] text-[#757a88]">
              {ca.enabled
                ? 'Crystal Aura ARMED — Right Click (Obsidian+Place+Blast) · Left Click (Blast)'
                : `Press ${getKeybindName(ca.keybind)} to arm Crystal Aura · Press Numpad 0 for Menu`}
            </span>
          )}
        </div>
      </div>

      {/* Minimal Bottom Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1e2028] bg-[#0a0b0e]/90 px-4 py-2 font-mono text-[11px] text-[#8e93a2]">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            Sprint:{' '}
            <span className={sprint.enabled ? 'text-[#55ff55]' : 'text-[#555966]'}>
              {sprint.enabled ? 'AUTO' : 'OFF'}
            </span>
          </span>
          <span>
            Tool:{' '}
            <span className={tool.enabled ? 'text-[#ffd166]' : 'text-[#555966]'}>
              {tool.enabled ? 'AUTO' : 'OFF'}
            </span>
          </span>
          <span>
            Bright:{' '}
            <span className={fb.enabled ? 'text-[#ffff55]' : 'text-[#555966]'}>
              {fb.enabled ? (nightVision ? 'NIGHT' : '8.0x') : 'OFF'}
            </span>
          </span>
        </div>
        <span className="text-[#6d7280]">Numpad 0 = Menu</span>
      </div>
    </div>
  );
}
