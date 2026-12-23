// Maps Windows Virtual-Key codes (used by Horion C++) to human-readable labels.
const VK_NAMES: Record<number, string> = {
  0: 'NONE',
  8: 'BACKSPACE',
  9: 'TAB',
  13: 'ENTER',
  16: 'SHIFT',
  17: 'CTRL',
  18: 'ALT',
  19: 'PAUSE',
  20: 'CAPS',
  27: 'ESC',
  32: 'SPACE',
  33: 'PGUP',
  34: 'PGDN',
  35: 'END',
  36: 'HOME',
  37: 'LEFT',
  38: 'UP',
  39: 'RIGHT',
  40: 'DOWN',
  45: 'INS',
  46: 'DEL',
  96: 'NUMPAD 0',
  97: 'NUMPAD 1',
  98: 'NUMPAD 2',
  99: 'NUMPAD 3',
  100: 'NUMPAD 4',
  101: 'NUMPAD 5',
  102: 'NUMPAD 6',
  103: 'NUMPAD 7',
  104: 'NUMPAD 8',
  105: 'NUMPAD 9',
  112: 'F1',
  113: 'F2',
  114: 'F3',
  115: 'F4',
  116: 'F5',
  117: 'F6',
  118: 'F7',
  119: 'F8',
  120: 'F9',
  121: 'F10',
  122: 'F11',
  123: 'F12',
};

export function getKeybindName(vk: number): string {
  if (!vk) return 'NONE';
  if (VK_NAMES[vk]) return VK_NAMES[vk];
  if (vk >= 48 && vk <= 57) return String.fromCharCode(vk);
  if (vk >= 65 && vk <= 90) return String.fromCharCode(vk);
  return `0x${vk.toString(16).toUpperCase()}`;
}

export function eventToVk(e: KeyboardEvent): number {
  if (e.code === 'Numpad0') return 96;
  if (e.code === 'Numpad1') return 97;
  if (e.code === 'Numpad2') return 98;
  if (e.code === 'Numpad3') return 99;
  if (e.code === 'Numpad4') return 100;
  if (e.code === 'Numpad5') return 101;
  if (e.code === 'Numpad6') return 102;
  if (e.code === 'Numpad7') return 103;
  if (e.code === 'Numpad8') return 104;
  if (e.code === 'Numpad9') return 105;

  const k = e.key.toUpperCase();
  if (k === 'ESCAPE') return 27;
  if (k === 'TAB') return 9;
  if (k === ' ') return 32;
  if (k === 'INSERT') return 45;
  if (k === 'DELETE') return 46;
  if (k === 'HOME') return 36;
  if (k === 'END') return 35;
  if (k === 'SHIFT') return 16;
  if (k === 'CONTROL') return 17;
  if (k === 'ALT') return 18;
  if (k === 'ARROWLEFT') return 37;
  if (k === 'ARROWUP') return 38;
  if (k === 'ARROWRIGHT') return 39;
  if (k === 'ARROWDOWN') return 40;
  if (/^F([1-9]|1[0-2])$/.test(k)) {
    return 111 + parseInt(k.slice(1), 10);
  }
  if (k.length === 1) {
    const code = k.charCodeAt(0);
    if ((code >= 48 && code <= 57) || (code >= 65 && code <= 90)) return code;
  }
  return e.keyCode || 0;
}
