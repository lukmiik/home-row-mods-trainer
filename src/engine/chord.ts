import { FKEY_CHORDS, filterChordsForMode, MOD_CHORDS, NAV_CHORDS } from "@/data/chords";
import { getDrillById } from "@/data/drills";
import { isModifierOnlyKey } from "@/engine/misfire";
import type { ChordToken, DrillId } from "@/types/drill";

export interface ChordKeyEventLike {
  key: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
  altGraph?: boolean;
}

export type DrillToken =
  | { kind: "chord"; label: string; chord: ChordToken }
  | { kind: "word"; label: string; text: string };

export function matchesChord(event: ChordKeyEventLike, target: ChordToken): boolean {
  if (isModifierOnlyKey(event.key)) return false;

  const expectCtrl = Boolean(target.ctrl);
  const expectAlt = Boolean(target.alt);
  const expectShift = Boolean(target.shift);
  const hasAlt = event.altKey && !event.altGraph;

  if (event.ctrlKey !== expectCtrl) return false;
  if (hasAlt !== expectAlt) return false;
  if (event.shiftKey !== expectShift) return false;
  if (event.metaKey) return false;

  if (target.key.length === 1) {
    return event.key.toLowerCase() === target.key.toLowerCase();
  }
  return event.key === target.key;
}

export function getChordPoolForDrill(
  drillId: DrillId,
  includeFullscreen: boolean,
): readonly ChordToken[] {
  switch (drillId) {
    case "mods":
      return filterChordsForMode(MOD_CHORDS, includeFullscreen);
    case "nav":
      return filterChordsForMode(NAV_CHORDS, includeFullscreen);
    case "fkeys":
      return filterChordsForMode(FKEY_CHORDS, includeFullscreen);
    default:
      return [];
  }
}

export function generateTokenSession(
  drillId: DrillId,
  count: number,
  includeFullscreen: boolean,
  random: () => number = Math.random,
): DrillToken[] {
  if (count <= 0) return [];

  let pool: DrillToken[];

  if (drillId === "mixed") {
    const chordSources: ChordToken[] = [
      ...filterChordsForMode(MOD_CHORDS, includeFullscreen),
      ...filterChordsForMode(NAV_CHORDS, includeFullscreen),
      ...filterChordsForMode(FKEY_CHORDS, includeFullscreen),
    ];
    const wordSources: string[] = [
      ...getDrillById("rolls").sampleItems,
      ...getDrillById("shift").sampleItems,
      ...getDrillById("numbers").sampleItems,
      ...getDrillById("symbols").sampleItems,
    ];

    // Balance 50/50 between chord tokens and word/number/symbol tokens
    const tokens: DrillToken[] = [];
    let prevLabel = "";
    for (let i = 0; i < count; i++) {
      const pickChord = random() < 0.5;
      let candidate: DrillToken;
      if (pickChord) {
        const chord = chordSources[Math.floor(random() * chordSources.length)]!;
        candidate = { kind: "chord", label: chord.label, chord };
      } else {
        const text = wordSources[Math.floor(random() * wordSources.length)]!;
        candidate = { kind: "word", label: text, text };
      }
      if (candidate.label === prevLabel && chordSources.length > 1) {
        const alt =
          chordSources[(Math.floor(random() * chordSources.length) + 1) % chordSources.length]!;
        candidate = { kind: "chord", label: alt.label, chord: alt };
      }
      tokens.push(candidate);
      prevLabel = candidate.label;
    }
    return tokens;
  }

  pool = getChordPoolForDrill(drillId, includeFullscreen).map((chord) => ({
    kind: "chord" as const,
    label: chord.label,
    chord,
  }));

  if (pool.length === 0) return [];

  const tokens: DrillToken[] = [];
  let prevLabel = "";
  for (let i = 0; i < count; i++) {
    let candidate = pool[Math.floor(random() * pool.length)]!;
    if (candidate.label === prevLabel && pool.length > 1) {
      const nextIndex = (pool.indexOf(candidate) + 1) % pool.length;
      candidate = pool[nextIndex]!;
    }
    tokens.push(candidate);
    prevLabel = candidate.label;
  }
  return tokens;
}
