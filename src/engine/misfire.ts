export interface FlowKeyEventLike {
  key: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
  altGraph?: boolean;
}

export interface MisfireCheck {
  isMisfire: boolean;
  reason?: "unexpected-mod" | "accidental-shift";
  label?: string;
}

const MODIFIER_KEYS = new Set(["Control", "Shift", "Alt", "Meta", "AltGraph"]);

export function isModifierOnlyKey(key: string): boolean {
  return MODIFIER_KEYS.has(key);
}

export function formatShortcutLabel(event: FlowKeyEventLike): string {
  const parts: string[] = [];
  if (event.ctrlKey) parts.push("Ctrl");
  if (event.altKey && !event.altGraph) parts.push("Alt");
  if (event.shiftKey && event.key.length > 1) parts.push("Shift");
  const keyLabel = event.key.length === 1 ? event.key.toUpperCase() : event.key;
  parts.push(keyLabel);
  return parts.join("+");
}

/**
 * Detects Home Row Mods misfires during a Flow (plain-text) drill:
 * 1. Unexpected Ctrl or Left-Alt firing with a non-modifier key (classic tap-hold roll misfire).
 * 2. Accidental Shift firing on a lowercase letter (e.g. expected "a", typed "A").
 */
export function detectFlowMisfire(
  event: FlowKeyEventLike,
  expectedChar: string | undefined,
): MisfireCheck {
  if (isModifierOnlyKey(event.key)) {
    return { isMisfire: false };
  }

  const hasUnexpectedAlt = event.altKey && !event.altGraph;
  if (event.ctrlKey || hasUnexpectedAlt) {
    return {
      isMisfire: true,
      reason: "unexpected-mod",
      label: formatShortcutLabel(event),
    };
  }

  if (
    expectedChar &&
    event.key.length === 1 &&
    event.key !== expectedChar &&
    expectedChar === expectedChar.toLowerCase() &&
    expectedChar !== expectedChar.toUpperCase() &&
    event.key.toLowerCase() === expectedChar
  ) {
    return {
      isMisfire: true,
      reason: "accidental-shift",
      label: `Shift+${expectedChar.toUpperCase()}`,
    };
  }

  return { isMisfire: false };
}
