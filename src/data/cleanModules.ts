export type FeatureId =
  | 'CrystalAura'
  | 'AutoTotem'
  | 'KillAura'
  | 'RGBOutline'
  | 'AutoSprint'
  | 'AutoTool'
  | 'FullBright';

export type SettingDef =
  | {
      key: string;
      label: string;
      type: 'bool';
      defaultValue: boolean;
    }
  | {
      key: string;
      label: string;
      type: 'enum';
      defaultValue: number;
      options: string[];
    };

export interface FeatureDef {
  id: FeatureId;
  name: string;
  shortDesc: string;
  defaultEnabled: boolean;
  defaultKeybind: number;
  alwaysActiveCapable?: boolean;
  accent: string;
  autoProfile: string[];
  settings: SettingDef[];
}

export interface FeatureState {
  enabled: boolean;
  keybind: number;
  alwaysActive: boolean;
  settings: Record<string, boolean | number>;
}

export interface CleanConfigState {
  menuKeyVk: number;
  features: Record<FeatureId, FeatureState>;
}

export const STORAGE_KEY = 'horion_clean_7_smart_v2';

// Hard-tuned optimal values baked directly into the exported .h config (zero manual slider clutter).
export const AUTO_TUNED_ENGINE_PARAMS: Record<FeatureId, Record<string, string | number | boolean>> = {
  CrystalAura: {
    autoObsidianRight: true,
    rightAutoPlaceBlast: true,
    leftClickAlign: true,
    autoSwitch: true,
    antiSuicide: true,
    range: 6.5,
    placeDelay: 0,
    breakDelay: 0,
    minDamage: 4.0,
    maxSelfDamage: 8.0,
    predictTicks: 2,
  },
  AutoTotem: {
    alwaysEquip: true,
    healthThreshold: 16,
    replaceDelay: 0,
    fallCheck: true,
    crystalCheck: true,
    instantSwap: true,
  },
  KillAura: {
    range: 6.0,
    cps: 16,
    smoothness: 0.92,
    maxTurnSpeed: 42,
    fov: 360,
    aimPoint: 'SmartCenter',
    criticalsSync: true,
    ignoreFriends: true,
    autoSwing: true,
    targetPriority: 'SmartThreat',
  },
  RGBOutline: {
    speed: 2.2,
    saturation: 95,
    thickness: 2,
    glow: true,
    entities: true,
    blocks: true,
  },
  AutoSprint: {
    omniSprint: true,
    keepSprint: true,
    autoJumpReset: false,
    stopInLiquid: false,
  },
  AutoTool: {
    switchBack: true,
    checkSpeed: true,
    ignoreSwordsInPvP: true,
    preferSilkTouch: false,
    instantSwap: true,
  },
  FullBright: {
    gamma: 8.0,
    smoothFade: true,
  },
};

export const CLEAN_FEATURES: FeatureDef[] = [
  {
    id: 'CrystalAura',
    name: 'Crystal Aura',
    shortDesc: 'Press your bound key to arm. Right Click auto-places Obsidian + Crystal + Blast; Left Click aligns instant detonation.',
    defaultEnabled: false,
    defaultKeybind: 67, // 'C'
    accent: '#ff55ff',
    autoProfile: [
      '0-tick smart place & blast timing with 2-tick target prediction',
      'Right Click aligned: auto obsidian base → crystal place → instant blast',
      'Left Click aligned: locks onto active crystal for instant break sync',
      'Auto hotbar switch (obsidian/crystal) + built-in anti-suicide guard',
    ],
    settings: [
      {
        key: 'clickProfile',
        label: 'Smart Click Alignment',
        type: 'enum',
        defaultValue: 0,
        options: ['Auto (R+L Sync)', 'R-Click Only'],
      },
    ],
  },
  {
    id: 'AutoTotem',
    name: 'Auto Totem',
    shortDesc: 'Instant zero-delay offhand totem guard tuned to keep you alive against crystals and high damage.',
    defaultEnabled: true,
    defaultKeybind: 0,
    accent: '#ffaa00',
    autoProfile: [
      '0-tick instant offhand refill whenever totem pops',
      'Always locked in offhand with crystal & high-fall threat detection',
      'Auto-protects below 16 HP without manual thresholds',
    ],
    settings: [],
  },
  {
    id: 'KillAura',
    name: 'Kill Aura',
    shortDesc: 'Always-active precision combat engine with Perfect Smooth tracking and instant Normal mode.',
    defaultEnabled: true,
    defaultKeybind: 82, // 'R'
    alwaysActiveCapable: true,
    accent: '#ff5555',
    autoProfile: [
      'Smart threat priority with 6.0b reach & 360° awareness',
      '16 CPS tuned cadence synced with critical-hit timing',
      'Perfect Smooth: 0.92x fluid human-like yaw/pitch tracking',
      'Friends ignored automatically with smart center-hitbox aim',
    ],
    settings: [
      {
        key: 'mode',
        label: 'Mode',
        type: 'enum',
        defaultValue: 0,
        options: ['Perfect Smooth', 'Normal'],
      },
    ],
  },
  {
    id: 'RGBOutline',
    name: 'RGB Outline',
    shortDesc: 'Synchronized chroma outline highlighting targets, blocks, and active menu borders automatically.',
    defaultEnabled: true,
    defaultKeybind: 0,
    accent: '#55ffff',
    autoProfile: [
      'Entities + Blocks outlined with crisp 2px glowing chroma',
      'Synced smoothly across the active Numpad 0 menu frame',
      'Balanced saturation & speed for clean visibility',
    ],
    settings: [
      {
        key: 'mode',
        label: 'Style',
        type: 'enum',
        defaultValue: 0,
        options: ['Rainbow', 'Cyan / Gold'],
      },
    ],
  },
  {
    id: 'AutoSprint',
    name: 'Auto Sprint',
    shortDesc: 'Always-optimal omni-directional sprint with momentum kept on every hit.',
    defaultEnabled: true,
    defaultKeybind: 0,
    accent: '#55ff55',
    autoProfile: [
      'Full omni-directional sprint automatically engaged',
      'Keeps sprint momentum through attacks and strafes',
    ],
    settings: [],
  },
  {
    id: 'AutoTool',
    name: 'Auto Tool',
    shortDesc: 'Instantly picks the fastest tool when mining and swaps back cleanly after breaking.',
    defaultEnabled: true,
    defaultKeybind: 0,
    accent: '#ffd166',
    autoProfile: [
      'Auto efficiency/speed scoring for every block type',
      'Auto switch-back to previous weapon/slot after break',
      'Never interrupts sword swings during combat',
    ],
    settings: [],
  },
  {
    id: 'FullBright',
    name: 'Full Bright',
    shortDesc: 'Auto-maxed visibility for dark caves, nether, and night gameplay.',
    defaultEnabled: true,
    defaultKeybind: 0,
    accent: '#ffff55',
    autoProfile: [
      'Auto-tuned 8.0x gamma boost with smooth fade',
      'Zero washed-out glare — crisp contrast in caves & night',
    ],
    settings: [
      {
        key: 'mode',
        label: 'Look',
        type: 'enum',
        defaultValue: 0,
        options: ['Gamma Boost', 'Night Vision'],
      },
    ],
  },
];

export function buildDefaultState(): CleanConfigState {
  const features = {} as Record<FeatureId, FeatureState>;
  for (const def of CLEAN_FEATURES) {
    const settings: Record<string, boolean | number> = {};
    for (const s of def.settings) {
      settings[s.key] = s.defaultValue;
    }
    features[def.id] = {
      enabled: def.defaultEnabled,
      keybind: def.defaultKeybind,
      alwaysActive: def.id === 'KillAura',
      settings,
    };
  }
  return {
    menuKeyVk: 96, // VK_NUMPAD0
    features,
  };
}

export function loadCleanState(): CleanConfigState {
  const defaults = buildDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<CleanConfigState>;
    const mergedFeatures = { ...defaults.features };
    for (const def of CLEAN_FEATURES) {
      const saved = parsed.features?.[def.id];
      if (!saved) continue;
      mergedFeatures[def.id] = {
        enabled: saved.alwaysActive ? true : Boolean(saved.enabled),
        keybind: typeof saved.keybind === 'number' ? saved.keybind : def.defaultKeybind,
        alwaysActive: def.alwaysActiveCapable ? Boolean(saved.alwaysActive) : false,
        settings: {
          ...defaults.features[def.id].settings,
          ...(saved.settings || {}),
        },
      };
    }
    return {
      menuKeyVk: 96,
      features: mergedFeatures,
    };
  } catch {
    return defaults;
  }
}

export function saveCleanState(state: CleanConfigState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function exportHorionJson(state: CleanConfigState): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    from: 'Horion',
    profile: 'clean-7-auto-smart',
    menuKey: 'NUMPAD0',
  };
  for (const def of CLEAN_FEATURES) {
    const fs = state.features[def.id];
    payload[def.name] = {
      enabled: fs.enabled || fs.alwaysActive,
      alwaysActive: fs.alwaysActive,
      keybind: fs.keybind,
      autoSmart: true,
      ...AUTO_TUNED_ENGINE_PARAMS[def.id],
      ...fs.settings,
    };
  }
  return payload;
}
