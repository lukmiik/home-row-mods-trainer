import { describe, expect, it } from "vite-plus/test";
import { ref } from "vue";
import type { DrillToken } from "@/engine/chord";
import { useTokenDrill } from "./useTokenDrill";

function keyEvent(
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

describe("useTokenDrill", () => {
  it("advances through chord tokens, supports Backspace, and finishes", () => {
    const tokens = ref<DrillToken[]>([
      { kind: "chord", label: "Ctrl+C", chord: { label: "Ctrl+C", key: "c", ctrl: true } },
      { kind: "chord", label: "Home", chord: { label: "Home", key: "Home" } },
    ]);

    const drill = useTokenDrill(tokens);

    // Wrong attempt on first token still advances (Monkeytype-style)
    drill.handleKeyEvent(keyEvent("v", { ctrlKey: true }));
    expect(drill.getTokenStatus(0)).toBe("error");
    expect(drill.currentIndex.value).toBe(1);

    // Backspace steps back to redo token 0
    drill.handleKeyEvent(keyEvent("Backspace"));
    expect(drill.currentIndex.value).toBe(0);

    // Correct Ctrl+C then Home finishes the drill
    drill.handleKeyEvent(keyEvent("c", { ctrlKey: true }));
    expect(drill.getTokenStatus(0)).toBe("correct");

    drill.handleKeyEvent(keyEvent("Home"));
    expect(drill.getTokenStatus(1)).toBe("correct");
    expect(drill.isFinished.value).toBe(true);
    expect(drill.correctTokens.value).toBe(2);
  });

  it("handles mixed word + chord tokens and detects accidental modifier misfires", () => {
    const tokens = ref<DrillToken[]>([
      { kind: "word", label: "ask", text: "ask" },
      { kind: "chord", label: "F5", chord: { label: "F5", key: "F5" } },
    ]);

    const drill = useTokenDrill(tokens);

    // Accidental Ctrl+A during word token counts as a misfire without advancing
    drill.handleKeyEvent(keyEvent("a", { ctrlKey: true }));
    expect(drill.misfires.value).toBe(1);
    expect(drill.wordBuffer.value).toBe("");

    // Type "ask" -> auto-advances to F5
    drill.handleKeyEvent(keyEvent("a"));
    drill.handleKeyEvent(keyEvent("s"));
    drill.handleKeyEvent(keyEvent("k"));
    expect(drill.getTokenStatus(0)).toBe("correct");
    expect(drill.currentIndex.value).toBe(1);

    // Press F5 -> finishes
    drill.handleKeyEvent(keyEvent("F5"));
    expect(drill.isFinished.value).toBe(true);
    expect(drill.correctTokens.value).toBe(2);
  });
});
