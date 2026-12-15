import { useFlowDrill } from "@/composables/useFlowDrill";
import { describe, expect, it } from "vite-plus/test";
import { toRef } from "vue";

describe("flow drill", () => {
  it("updates refs on keystrokes", () => {
    const { typed, startedAt, totalKeystrokes, correctChars, handleKey } = useFlowDrill(
      toRef("test"),
    );
    expect(typed.value).toBe("");
    expect(startedAt.value).toBe(null);
    expect(correctChars.value).toBe(0);
    expect(totalKeystrokes.value).toBe(0);

    handleKey("t");
    handleKey("e");

    expect(typed.value).toBe("te");
    expect(startedAt.value).not.toBeNull();
    expect(correctChars.value).toBe(2);
    expect(totalKeystrokes.value).toBe(2);
  });

  it("handles backspace", () => {
    const { typed, startedAt, totalKeystrokes, correctChars, handleKey } = useFlowDrill(
      toRef("test"),
    );
    expect(typed.value).toBe("");
    expect(startedAt.value).toBe(null);
    expect(correctChars.value).toBe(0);
    expect(totalKeystrokes.value).toBe(0);

    handleKey("t");
    handleKey("s");
    handleKey("Backspace");
    handleKey("e");

    expect(typed.value).toBe("te");
    expect(startedAt.value).not.toBeNull();
    expect(correctChars.value).toBe(2);
    expect(totalKeystrokes.value).toBe(3);
  });

  it("handles finishing", () => {
    const { typed, startedAt, finishedAt, isFinished, totalKeystrokes, correctChars, handleKey } =
      useFlowDrill(toRef("test"));
    expect(typed.value).toBe("");
    expect(startedAt.value).toBe(null);
    expect(finishedAt.value).toBe(null);
    expect(correctChars.value).toBe(0);
    expect(totalKeystrokes.value).toBe(0);
    expect(isFinished.value).toBe(false);

    handleKey("t");
    handleKey("e");
    handleKey("s");
    handleKey("t");

    expect(typed.value).toBe("test");
    expect(startedAt.value).not.toBeNull();
    expect(finishedAt.value).not.toBeNull();
    expect(correctChars.value).toBe(4);
    expect(totalKeystrokes.value).toBe(4);
    expect(isFinished.value).toBe(true);

    handleKey("z");

    expect(typed.value).toBe("test");
    expect(startedAt.value).not.toBeNull();
    expect(finishedAt.value).not.toBeNull();
    expect(correctChars.value).toBe(4);
    expect(totalKeystrokes.value).toBe(4);
  });

  it("handles reset", () => {
    const { typed, startedAt, totalKeystrokes, correctChars, handleKey, reset } = useFlowDrill(
      toRef("test"),
    );
    expect(typed.value).toBe("");
    expect(startedAt.value).toBe(null);
    expect(correctChars.value).toBe(0);
    expect(totalKeystrokes.value).toBe(0);

    handleKey("t");

    expect(typed.value).toBe("t");
    expect(startedAt.value).not.toBeNull();
    expect(correctChars.value).toBe(1);
    expect(totalKeystrokes.value).toBe(1);

    reset();
    expect(typed.value).toBe("");
    expect(startedAt.value).toBe(null);
    expect(correctChars.value).toBe(0);
    expect(totalKeystrokes.value).toBe(0);
  });
});
