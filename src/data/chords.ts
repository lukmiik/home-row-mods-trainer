import type { ChordToken } from "@/types/drill";

export const MOD_CHORDS: readonly ChordToken[] = [
  { label: "Ctrl+C", key: "c", ctrl: true },
  { label: "Ctrl+V", key: "v", ctrl: true },
  { label: "Ctrl+X", key: "x", ctrl: true },
  { label: "Ctrl+Z", key: "z", ctrl: true },
  { label: "Ctrl+A", key: "a", ctrl: true },
  { label: "Ctrl+S", key: "s", ctrl: true },
  { label: "Ctrl+F", key: "f", ctrl: true },
  { label: "Ctrl+P", key: "p", ctrl: true },
  { label: "Ctrl+B", key: "b", ctrl: true },
  { label: "Ctrl+K", key: "k", ctrl: true },
  { label: "Ctrl+L", key: "l", ctrl: true },
  { label: "Ctrl+Shift+P", key: "p", ctrl: true, shift: true },
  { label: "Ctrl+Shift+F", key: "f", ctrl: true, shift: true },
  { label: "Ctrl+Shift+Z", key: "z", ctrl: true, shift: true },
  { label: "Alt+←", key: "ArrowLeft", alt: true },
  { label: "Alt+→", key: "ArrowRight", alt: true },
  { label: "Alt+↑", key: "ArrowUp", alt: true },
  { label: "Alt+↓", key: "ArrowDown", alt: true },
  { label: "Alt+Enter", key: "Enter", alt: true },
  // Browser-reserved shortcuts unlocked in Fullscreen Capture Mode
  { label: "Ctrl+W", key: "w", ctrl: true, requiresFullscreen: true },
  { label: "Ctrl+T", key: "t", ctrl: true, requiresFullscreen: true },
  { label: "Ctrl+N", key: "n", ctrl: true, requiresFullscreen: true },
  { label: "Ctrl+Shift+T", key: "t", ctrl: true, shift: true, requiresFullscreen: true },
  { label: "Ctrl+Tab", key: "Tab", ctrl: true, requiresFullscreen: true },
];

export const NAV_CHORDS: readonly ChordToken[] = [
  { label: "←", key: "ArrowLeft" },
  { label: "↓", key: "ArrowDown" },
  { label: "↑", key: "ArrowUp" },
  { label: "→", key: "ArrowRight" },
  { label: "Home", key: "Home" },
  { label: "End", key: "End" },
  { label: "PgUp", key: "PageUp" },
  { label: "PgDn", key: "PageDown" },
  { label: "Del", key: "Delete" },
  { label: "Bksp", key: "Backspace" },
  { label: "Enter", key: "Enter" },
  { label: "Tab", key: "Tab" },
  { label: "Esc", key: "Escape" },
  { label: "Shift+←", key: "ArrowLeft", shift: true },
  { label: "Shift+→", key: "ArrowRight", shift: true },
  { label: "Shift+↑", key: "ArrowUp", shift: true },
  { label: "Shift+↓", key: "ArrowDown", shift: true },
  { label: "Shift+Home", key: "Home", shift: true },
  { label: "Shift+End", key: "End", shift: true },
  { label: "Ctrl+←", key: "ArrowLeft", ctrl: true },
  { label: "Ctrl+→", key: "ArrowRight", ctrl: true },
  { label: "Ctrl+Shift+←", key: "ArrowLeft", ctrl: true, shift: true },
  { label: "Ctrl+Shift+→", key: "ArrowRight", ctrl: true, shift: true },
  { label: "Ctrl+Bksp", key: "Backspace", ctrl: true },
  { label: "Ctrl+Del", key: "Delete", ctrl: true },
];

export const FKEY_CHORDS: readonly ChordToken[] = [
  { label: "F1", key: "F1" },
  { label: "F2", key: "F2" },
  { label: "F3", key: "F3" },
  { label: "F4", key: "F4" },
  { label: "F5", key: "F5" },
  { label: "F6", key: "F6" },
  { label: "F7", key: "F7" },
  { label: "F8", key: "F8" },
  { label: "F9", key: "F9" },
  { label: "F10", key: "F10" },
  { label: "F11", key: "F11", requiresFullscreen: true },
  { label: "F12", key: "F12" },
  { label: "Shift+F3", key: "F3", shift: true },
  { label: "Shift+F5", key: "F5", shift: true },
  { label: "Ctrl+F5", key: "F5", ctrl: true },
];

export function filterChordsForMode(
  chords: readonly ChordToken[],
  includeFullscreen: boolean,
): ChordToken[] {
  return includeFullscreen ? [...chords] : chords.filter((chord) => !chord.requiresFullscreen);
}
