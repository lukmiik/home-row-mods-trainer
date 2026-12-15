import { describe, expect, it } from "vite-plus/test";
import { detectFlowMisfire } from "./misfire";

function makeKey(
  key: string,
  mods: Partial<{
    ctrlKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
    metaKey: boolean;
    altGraph: boolean;
  }> = {},
) {
  return {
    key,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
    altGraph: false,
    ...mods,
  };
}

describe("detectFlowMisfire", () => {
  it("flags unexpected Ctrl or Left-Alt combos as misfires", () => {
    expect(detectFlowMisfire(makeKey("s", { ctrlKey: true }), "s")).toEqual({
      isMisfire: true,
      reason: "unexpected-mod",
      label: "Ctrl+S",
    });

    expect(detectFlowMisfire(makeKey("f", { altKey: true }), "f")).toEqual({
      isMisfire: true,
      reason: "unexpected-mod",
      label: "Alt+F",
    });
  });

  it("does NOT flag AltGr (Polish diacritics) as a misfire", () => {
    expect(detectFlowMisfire(makeKey("ą", { altKey: true, altGraph: true }), "ą")).toEqual({
      isMisfire: false,
    });
  });

  it("flags accidental Shift on a lowercase letter as a misfire", () => {
    expect(detectFlowMisfire(makeKey("A", { shiftKey: true }), "a")).toEqual({
      isMisfire: true,
      reason: "accidental-shift",
      label: "Shift+A",
    });
  });

  it("does NOT flag regular wrong letters or expected uppercase letters as misfires", () => {
    expect(detectFlowMisfire(makeKey("x"), "a")).toEqual({ isMisfire: false });
    expect(detectFlowMisfire(makeKey("A", { shiftKey: true }), "A")).toEqual({ isMisfire: false });
    expect(detectFlowMisfire(makeKey("Control", { ctrlKey: true }), "a")).toEqual({
      isMisfire: false,
    });
  });
});
