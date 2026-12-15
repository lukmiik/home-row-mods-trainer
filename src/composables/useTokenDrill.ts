import { computed, ref, type Ref } from "vue";
import { type ChordKeyEventLike, type DrillToken, matchesChord } from "@/engine/chord";
import { detectFlowMisfire, isModifierOnlyKey } from "@/engine/misfire";

export type TokenStatus = "idle" | "active" | "correct" | "error";

export function useTokenDrill(tokens: Ref<DrillToken[]>) {
  const currentIndex = ref(0);
  const outcomes = ref<("correct" | "error")[]>([]);
  const wordBuffer = ref("");
  const startedAt = ref<number | null>(null);
  const finishedAt = ref<number | null>(null);
  const totalKeystrokes = ref(0);
  const misfires = ref(0);
  const lastMisfireLabel = ref<string | null>(null);

  const isFinished = computed(
    () =>
      finishedAt.value !== null ||
      (tokens.value.length > 0 && currentIndex.value >= tokens.value.length),
  );

  const correctUnits = computed(() => {
    let chars = 0;
    for (let i = 0; i < outcomes.value.length; i++) {
      if (outcomes.value[i] !== "correct") continue;
      const token = tokens.value[i];
      if (!token) continue;
      // Count 5 chars per completed chord (standard 1 word equivalent) or exact word length
      chars += token.kind === "chord" ? 5 : token.text.length;
    }
    return chars;
  });

  const correctKeystrokes = computed(() => {
    let hits = 0;
    for (let i = 0; i < outcomes.value.length; i++) {
      if (outcomes.value[i] !== "correct") continue;
      const token = tokens.value[i];
      if (!token) continue;
      hits += token.kind === "chord" ? 1 : token.text.length;
    }
    return hits;
  });

  const correctTokens = computed(
    () => outcomes.value.filter((outcome) => outcome === "correct").length,
  );

  function finish(): void {
    if (finishedAt.value === null) {
      finishedAt.value = Date.now();
    }
  }

  function handleKeyEvent(event: ChordKeyEventLike): boolean {
    if (isFinished.value) return false;
    if (isModifierOnlyKey(event.key)) return false;

    const current = tokens.value[currentIndex.value];
    if (!current) return false;

    if (startedAt.value === null) {
      startedAt.value = Date.now();
    }

    if (current.kind === "chord") {
      // Allow Backspace to step back to the previous token, UNLESS the current target itself is Backspace!
      const isPlainBackspace =
        event.key === "Backspace" && !event.ctrlKey && !event.altKey && !event.shiftKey;
      const targetIsPlainBackspace =
        current.chord.key === "Backspace" &&
        !current.chord.ctrl &&
        !current.chord.alt &&
        !current.chord.shift;

      if (isPlainBackspace && !targetIsPlainBackspace) {
        if (currentIndex.value > 0) {
          currentIndex.value -= 1;
          outcomes.value = outcomes.value.slice(0, -1);
          wordBuffer.value = "";
        }
        return true;
      }

      totalKeystrokes.value += 1;
      const matched = matchesChord(event, current.chord);
      outcomes.value = [...outcomes.value, matched ? "correct" : "error"];
      currentIndex.value += 1;
      lastMisfireLabel.value = null;

      if (currentIndex.value >= tokens.value.length) {
        finish();
      }
      return true;
    }

    // Current token is a "word" (used inside Mixed 1–7)
    const expectedChar = current.text[wordBuffer.value.length];
    const misfire = detectFlowMisfire(event, expectedChar);
    if (misfire.isMisfire && misfire.reason === "unexpected-mod") {
      totalKeystrokes.value += 1;
      misfires.value += 1;
      lastMisfireLabel.value = misfire.label ?? null;
      return true;
    }

    if (event.key === "Backspace" && !event.ctrlKey && !event.altKey) {
      if (wordBuffer.value.length > 0) {
        wordBuffer.value = wordBuffer.value.slice(0, -1);
      } else if (currentIndex.value > 0) {
        currentIndex.value -= 1;
        outcomes.value = outcomes.value.slice(0, -1);
      }
      return true;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
      totalKeystrokes.value += 1;
      if (misfire.isMisfire) {
        misfires.value += 1;
        lastMisfireLabel.value = misfire.label ?? null;
      } else {
        lastMisfireLabel.value = null;
      }
      wordBuffer.value += event.key;

      if (wordBuffer.value.length >= current.text.length) {
        const isExact = wordBuffer.value === current.text;
        outcomes.value = [...outcomes.value, isExact ? "correct" : "error"];
        wordBuffer.value = "";
        currentIndex.value += 1;
        if (currentIndex.value >= tokens.value.length) {
          finish();
        }
      }
      return true;
    }

    return false;
  }

  function getTokenStatus(index: number): TokenStatus {
    if (index < outcomes.value.length) {
      return outcomes.value[index]!;
    }
    if (index === currentIndex.value) {
      return "active";
    }
    return "idle";
  }

  function reset(): void {
    currentIndex.value = 0;
    outcomes.value = [];
    wordBuffer.value = "";
    startedAt.value = null;
    finishedAt.value = null;
    totalKeystrokes.value = 0;
    misfires.value = 0;
    lastMisfireLabel.value = null;
  }

  return {
    currentIndex,
    outcomes,
    wordBuffer,
    startedAt,
    finishedAt,
    totalKeystrokes,
    misfires,
    lastMisfireLabel,
    isFinished,
    correctUnits,
    correctKeystrokes,
    correctTokens,
    handleKeyEvent,
    getTokenStatus,
    finish,
    reset,
  };
}
