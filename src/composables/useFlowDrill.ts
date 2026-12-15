import { computed, ref, type Ref } from "vue";

export function useFlowDrill(targetText: Ref<string>) {
  const typed = ref("");
  const startedAt = ref<number | null>(null);
  const finishedAt = ref<number | null>(null);
  const totalKeystrokes = ref(0);
  const misfires = ref(0);
  const lastMisfireLabel = ref<string | null>(null);

  const isFinished = computed(
    () =>
      finishedAt.value !== null ||
      (targetText.value.length > 0 && typed.value.length >= targetText.value.length),
  );

  const correctChars = computed(() => {
    let res = 0;
    for (let i = 0; i < typed.value.length; i++) {
      if (typed.value[i] === targetText.value[i]) res++;
    }
    return res;
  });

  const completedWords = computed(() => {
    if (typed.value.length === 0) return 0;
    const spacesTyped = (typed.value.match(/ /g) ?? []).length;
    if (targetText.value.length > 0 && typed.value.length >= targetText.value.length) {
      return spacesTyped + 1;
    }
    return spacesTyped;
  });

  function finish(): void {
    if (finishedAt.value === null) {
      finishedAt.value = Date.now();
    }
  }

  function recordMisfire(label: string, countKeystroke = true): void {
    if (isFinished.value) return;
    if (startedAt.value === null) {
      startedAt.value = Date.now();
    }
    misfires.value += 1;
    lastMisfireLabel.value = label;
    if (countKeystroke) {
      totalKeystrokes.value += 1;
    }
  }

  function handleKey(key: string): void {
    if (isFinished.value) return;

    if (key === "Backspace") {
      typed.value = typed.value.slice(0, -1);
      return;
    } else if (key.length === 1) {
      if (startedAt.value === null) {
        startedAt.value = Date.now();
      }
      typed.value += key;
      totalKeystrokes.value += 1;
      lastMisfireLabel.value = null;
      if (targetText.value.length > 0 && typed.value.length >= targetText.value.length) {
        finish();
      }
    }
  }

  function reset(): void {
    typed.value = "";
    startedAt.value = null;
    finishedAt.value = null;
    totalKeystrokes.value = 0;
    misfires.value = 0;
    lastMisfireLabel.value = null;
  }

  return {
    typed,
    startedAt,
    finishedAt,
    totalKeystrokes,
    misfires,
    lastMisfireLabel,
    isFinished,
    correctChars,
    completedWords,
    handleKey,
    recordMisfire,
    finish,
    reset,
  };
}
