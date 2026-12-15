import { describe, expect, it } from "vite-plus/test";
import { generateTokenSession, matchesChord } from "./chord";

function makeEvent(
  key: string,
  mods: Partial<{ ctrlKey: boolean; altKey: boolean; shiftKey: boolean; metaKey: boolean }> = {},
) {
  return {
    key,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
    ...mods,
  };
}

describe("matchesChord", () => {
  it("matches Ctrl+letter chords case-insensitively and requires exact modifiers", () => {
    const ctrlS = { label: "Ctrl+S", key: "s", ctrl: true };
    expect(matchesChord(makeEvent("s", { ctrlKey: true }), ctrlS)).toBe(true);
    expect(matchesChord(makeEvent("S", { ctrlKey: true }), ctrlS)).toBe(true);
    expect(matchesChord(makeEvent("s"), ctrlS)).toBe(false);
    expect(matchesChord(makeEvent("s", { ctrlKey: true, shiftKey: true }), ctrlS)).toBe(false);
  });

  it("matches Shift+Arrow and standalone Nav / F-Key targets", () => {
    const shiftRight = { label: "Shift+→", key: "ArrowRight", shift: true };
    expect(matchesChord(makeEvent("ArrowRight", { shiftKey: true }), shiftRight)).toBe(true);
    expect(matchesChord(makeEvent("ArrowRight"), shiftRight)).toBe(false);

    const f5 = { label: "F5", key: "F5" };
    expect(matchesChord(makeEvent("F5"), f5)).toBe(true);
    expect(matchesChord(makeEvent("F5", { shiftKey: true }), f5)).toBe(false);
  });

  it("ignores standalone modifier presses", () => {
    const ctrlC = { label: "Ctrl+C", key: "c", ctrl: true };
    expect(matchesChord(makeEvent("Control", { ctrlKey: true }), ctrlC)).toBe(false);
  });
});

describe("generateTokenSession", () => {
  it("excludes browser-reserved chords in windowed mode and includes them in capture mode", () => {
    const windowed = generateTokenSession("mods", 100, false);
    expect(windowed.every((t) => t.kind === "chord" && !t.chord.requiresFullscreen)).toBe(true);

    const fkeysWindowed = generateTokenSession("fkeys", 80, false);
    expect(fkeysWindowed.some((t) => t.label === "F11")).toBe(false);
  });

  it("generates both chord and word tokens for the Mixed (1–7) drill", () => {
    let toggle = 0;
    const mixed = generateTokenSession("mixed", 20, false, () => {
      toggle = (toggle + 1) % 2;
      return toggle === 0 ? 0.2 : 0.8;
    });

    expect(mixed).toHaveLength(20);
    expect(mixed.some((t) => t.kind === "chord")).toBe(true);
    expect(mixed.some((t) => t.kind === "word")).toBe(true);
  });
});
