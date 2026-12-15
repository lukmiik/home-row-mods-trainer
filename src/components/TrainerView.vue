<template>
  <section class="flex w-full flex-col gap-8">
    <!-- Controls bar -->
    <div
      class="flex flex-col gap-3 rounded-lg border border-border bg-card/50 p-3 transition-opacity"
      :class="trainerState === 'active' ? 'opacity-40' : 'opacity-100'"
    >
      <!-- Drill selector -->
      <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Drill selection">
        <Button
          v-for="drill in DRILLS"
          :key="drill.id"
          :variant="selectedDrillId === drill.id ? 'default' : 'ghost'"
          size="sm"
          :aria-pressed="selectedDrillId === drill.id"
          @click="selectDrill(drill.id)"
        >
          <span class="font-mono text-[11px] opacity-60">{{ drill.shortcut }}</span>
          <span>{{ drill.label }}</span>
        </Button>
      </div>

      <div class="h-px bg-border" />

      <!-- Mode & length controls -->
      <div class="flex min-h-8 flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex items-center gap-2">
          <div
            class="inline-flex rounded-md border border-border p-0.5"
            role="group"
            aria-label="Test mode"
          >
            <button
              type="button"
              class="rounded-sm px-2.5 py-1 font-medium transition-colors cursor-pointer"
              :class="
                mode === 'count'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              "
              :aria-pressed="mode === 'count'"
              @click="selectMode('count')"
            >
              count
            </button>
            <button
              type="button"
              class="rounded-sm px-2.5 py-1 font-medium transition-colors cursor-pointer"
              :class="
                mode === 'time'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              "
              :aria-pressed="mode === 'time'"
              @click="selectMode('time')"
            >
              time
            </button>
          </div>

          <div class="inline-flex items-center gap-1" role="group" aria-label="Target length">
            <button
              v-for="option in targetOptions"
              :key="option"
              type="button"
              class="rounded-md px-2 py-1 font-mono transition-colors cursor-pointer"
              :class="
                activeTarget === option
                  ? 'bg-secondary text-foreground font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              "
              :aria-pressed="activeTarget === option"
              @click="selectTarget(option)"
            >
              {{ mode === "time" ? `${option}s` : option }}
            </button>
          </div>
        </div>

        <div class="flex items-center gap-2 text-muted-foreground">
          <button
            v-if="activeDrill.supportsCaptureMode"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] transition-colors cursor-pointer"
            :class="
              captureMode.isCapturing.value
                ? 'border-foreground bg-foreground text-background'
                : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground'
            "
            :disabled="!captureMode.isSupported"
            :title="
              captureMode.isCapturing.value
                ? 'Exit Fullscreen Capture Mode'
                : 'Enter Fullscreen + Keyboard Lock to unlock Ctrl+W, Ctrl+T, Ctrl+N, Ctrl+Tab, F11'
            "
            data-testid="capture-mode-toggle"
            @click="handleToggleCaptureMode"
          >
            <Minimize2 v-if="captureMode.isCapturing.value" class="h-3 w-3" />
            <Maximize2 v-else class="h-3 w-3" />
            {{ captureMode.isCapturing.value ? "Capture mode active" : "Safe windowed mode" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Main typing / chord stage -->
    <div
      class="relative flex h-96 flex-col justify-between gap-6 rounded-xl border border-border bg-card p-8"
      data-testid="drill-stage"
      :data-state="trainerState"
    >
      <!-- Visually hidden input keeps browser extensions (like Vimium C) in Insert Mode while active -->
      <input
        ref="captureInput"
        type="text"
        class="sr-only"
        aria-label="Typing input"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        spellcheck="false"
        :tabindex="trainerState === 'active' ? 0 : -1"
      />
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <div class="flex h-7 items-center gap-2.5">
            <h1 class="text-lg font-semibold tracking-tight">{{ activeDrill.label }}</h1>
            <span
              v-if="activeMisfireLabel && trainerState === 'active'"
              class="shrink-0 whitespace-nowrap rounded-md border border-destructive/40 bg-destructive/15 px-2 py-0.5 font-mono text-xs text-destructive"
              data-testid="misfire-badge"
            >
              Misfire: {{ activeMisfireLabel }}
            </span>
          </div>
          <p class="mt-0.5 text-sm text-muted-foreground">{{ activeDrill.description }}</p>
        </div>

        <span
          class="shrink-0 whitespace-nowrap pt-1 font-mono text-xs text-muted-foreground"
          data-testid="progress-indicator"
        >
          {{ progressLabel }}
        </span>
      </div>

      <div v-if="trainerState === 'results'" class="my-auto" data-testid="results-summary">
        <SummaryCard :cards="metricCards" />
      </div>

      <!-- Chord / Mixed stream: 3 full rows of keycap tokens with smooth vertical sliding -->
      <div
        v-else-if="activeDrill.kind === 'chord'"
        class="my-auto h-[152px] shrink-0 overflow-hidden"
      >
        <div
          ref="chordStreamRef"
          class="relative flex flex-wrap items-center gap-2.5 transition-transform duration-150 ease-out"
          :style="{ transform: `translateY(-${chordOffsetPx}px)` }"
          data-testid="chord-stream"
        >
          <Keycap
            v-for="(token, index) in tokenSession"
            :key="`${activeDrill.id}-${token.label}-${index}`"
            :state="getChordKeycapState(index)"
            :data-token-state="getChordKeycapState(index)"
            :data-token-kind="token.kind"
            :data-active-token="
              index === tokenDrill.currentIndex.value && trainerState === 'active'
                ? 'true'
                : undefined
            "
            size="lg"
          >
            <template
              v-if="
                token.kind === 'word' &&
                index === tokenDrill.currentIndex.value &&
                trainerState === 'active'
              "
            >
              <span
                v-for="(char, charIdx) in token.text"
                :key="charIdx"
                :class="getWordTokenCharClass(token.text, charIdx)"
              >
                {{ char }}
              </span>
            </template>
            <template v-else>
              {{ token.label }}
            </template>
          </Keycap>
        </div>
      </div>

      <!-- Flow stream: 3 full lines of monospace text with smooth vertical sliding -->
      <div v-else class="my-auto h-[120px] shrink-0 overflow-hidden">
        <div
          ref="flowStreamRef"
          class="relative font-mono text-2xl leading-[40px] tracking-wide whitespace-pre-wrap transition-transform duration-150 ease-out"
          :style="{ transform: `translateY(-${flowOffsetPx}px)` }"
          data-testid="flow-stream"
        >
          <span
            v-for="(char, index) in flowTargetText"
            :key="index"
            :class="[
              CHAR_STATE_CLASSES[getCharState(index)],
              index === flowDrill.typed.value.length && trainerState === 'active'
                ? 'underline decoration-foreground/50 underline-offset-8'
                : '',
            ]"
            :data-char-state="getCharState(index)"
            :data-active-char="
              index === flowDrill.typed.value.length && trainerState === 'active'
                ? 'true'
                : undefined
            "
          >
            {{ char }}
          </span>
        </div>
      </div>

      <!-- Footer action / state hint -->
      <div
        class="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground"
      >
        <div v-if="trainerState === 'menu'" class="flex items-center gap-2">
          <span>Press</span>
          <Keycap size="sm">Enter</Keycap>
          <span>to start drill</span>
        </div>
        <div v-else-if="trainerState === 'results'" class="flex items-center gap-2">
          <span>Press</span>
          <Keycap size="sm">Enter</Keycap>
          <span>to restart</span>
        </div>
        <div v-else class="flex items-center gap-2">
          <span class="inline-block h-2 w-2 rounded-full bg-foreground" />
          <span>Drill active — press</span>
          <Keycap size="sm">Alt+Esc</Keycap>
          <span>to return to menu</span>
        </div>

        <Button
          v-if="trainerState === 'menu' || trainerState === 'results'"
          size="sm"
          @click="startDrill"
        >
          {{ trainerState === "results" ? "Restart" : "Start drill" }}
        </Button>
        <Button v-else variant="outline" size="sm" @click="exitDrill">
          <RotateCcw class="h-3.5 w-3.5" />
          Exit
        </Button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Maximize2, Minimize2, RotateCcw } from "@lucide/vue";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import Button from "@/components/ui/Button.vue";
import Keycap from "@/components/ui/Keycap.vue";
import SummaryCard from "@/components/ui/SummaryCard.vue";
import { useCaptureMode } from "@/composables/useCaptureMode";
import { useFlowDrill } from "@/composables/useFlowDrill";
import { useTokenDrill, type TokenStatus } from "@/composables/useTokenDrill";
import {
  COUNT_OPTIONS,
  DEFAULT_COUNT,
  DEFAULT_DRILL_ID,
  DEFAULT_TIME,
  DRILLS,
  getDrillById,
  TIME_OPTIONS,
} from "@/data/drills";
import { type DrillToken, generateTokenSession } from "@/engine/chord";
import {
  calculateAccuracy,
  calculateCpm,
  calculateMisfireRate,
  calculateWpm,
  computeMetrics,
  type ComputedMetrics,
} from "@/engine/metrics";
import { detectFlowMisfire } from "@/engine/misfire";
import { generateItems } from "@/engine/session";
import { saveResult } from "@/storage/stats";
import type { DrillId, DrillMode, TrainerState } from "@/types/drill";

const TIMED_BUFFER_COUNT = 120;
const FLOW_LINE_HEIGHT_PX = 40;
const CHORD_ROW_STEP_PX = 54; // h-11 (44px) + gap-2.5 (10px)

const CHAR_STATE_CLASSES = {
  untyped: "text-muted-foreground",
  correct: "text-foreground",
  wrong: "text-destructive bg-destructive/15 rounded-xs",
} as const;

const emit = defineEmits<{
  stateChange: [state: TrainerState];
}>();

const captureMode = useCaptureMode();

const selectedDrillId = ref<DrillId>(DEFAULT_DRILL_ID);
const mode = ref<DrillMode>("count");
const targetCount = ref<number>(DEFAULT_COUNT);
const targetTime = ref<number>(DEFAULT_TIME);
const trainerState = ref<TrainerState>("menu");
const captureInput = ref<HTMLInputElement | null>(null);
const flowStreamRef = ref<HTMLElement | null>(null);
const chordStreamRef = ref<HTMLElement | null>(null);
const flowOffsetPx = ref(0);
const chordOffsetPx = ref(0);
const remainingSeconds = ref<number>(DEFAULT_TIME);

let timerHandle: number | null = null;

const activeDrill = computed(() => getDrillById(selectedDrillId.value));
const targetOptions = computed(() => (mode.value === "count" ? COUNT_OPTIONS : TIME_OPTIONS));
const activeTarget = computed(() =>
  mode.value === "count" ? targetCount.value : targetTime.value,
);

const flowItems = ref<string[]>([]);
const tokenSession = ref<DrillToken[]>([]);

function regenerateSession(): void {
  const count = mode.value === "count" ? targetCount.value : TIMED_BUFFER_COUNT;
  if (activeDrill.value.kind === "chord") {
    tokenSession.value = generateTokenSession(
      selectedDrillId.value,
      count,
      captureMode.isCapturing.value,
    );
    flowItems.value = [];
  } else {
    flowItems.value = generateItems(activeDrill.value.sampleItems, count);
    tokenSession.value = [];
  }
}

regenerateSession();

const flowTargetText = computed(() => flowItems.value.join(" "));
const flowDrill = useFlowDrill(flowTargetText);
const tokenDrill = useTokenDrill(tokenSession);

const activeMisfireLabel = computed(() =>
  activeDrill.value.kind === "chord"
    ? tokenDrill.lastMisfireLabel.value
    : flowDrill.lastMisfireLabel.value,
);

const computedDrillMetrics = computed<ComputedMetrics>(() => {
  if (activeDrill.value.kind === "chord") {
    const elapsedMs =
      tokenDrill.startedAt.value !== null && tokenDrill.finishedAt.value !== null
        ? tokenDrill.finishedAt.value - tokenDrill.startedAt.value
        : 0;
    return {
      wpm: calculateWpm(tokenDrill.correctUnits.value, elapsedMs),
      cpm: calculateCpm(tokenDrill.correctUnits.value, elapsedMs),
      accuracy: calculateAccuracy(
        tokenDrill.correctKeystrokes.value,
        tokenDrill.totalKeystrokes.value,
      ),
      misfireRate: calculateMisfireRate(
        tokenDrill.misfires.value,
        tokenDrill.totalKeystrokes.value,
      ),
    };
  }

  const elapsedMs =
    flowDrill.startedAt.value !== null && flowDrill.finishedAt.value !== null
      ? flowDrill.finishedAt.value - flowDrill.startedAt.value
      : 0;
  return computeMetrics({
    correctChars: flowDrill.correctChars.value,
    totalKeystrokes: flowDrill.totalKeystrokes.value,
    misfires: flowDrill.misfires.value,
    elapsedMs,
  });
});

const metricCards = computed(() => [
  { label: "WPM", value: computedDrillMetrics.value.wpm },
  { label: "CPM", value: computedDrillMetrics.value.cpm },
  { label: "Accuracy", value: `${computedDrillMetrics.value.accuracy}%` },
  { label: "Misfire rate", value: `${computedDrillMetrics.value.misfireRate}%` },
]);

const progressLabel = computed(() => {
  if (mode.value === "time") {
    return `${remainingSeconds.value}s`;
  }
  const completed =
    activeDrill.value.kind === "chord"
      ? tokenDrill.currentIndex.value
      : flowDrill.completedWords.value;
  return `${completed} / ${targetCount.value}`;
});

function stopTimer(): void {
  if (timerHandle !== null) {
    window.clearInterval(timerHandle);
    timerHandle = null;
  }
}

function startTimerIfNeeded(): void {
  const startedAt =
    activeDrill.value.kind === "chord" ? tokenDrill.startedAt.value : flowDrill.startedAt.value;

  if (mode.value !== "time" || timerHandle !== null || startedAt === null) {
    return;
  }

  const durationMs = targetTime.value * 1000;

  timerHandle = window.setInterval(() => {
    const elapsedMs = Date.now() - startedAt;
    const leftSeconds = Math.max(0, Math.ceil((durationMs - elapsedMs) / 1000));
    remainingSeconds.value = leftSeconds;

    if (elapsedMs >= durationMs) {
      if (activeDrill.value.kind === "chord") {
        tokenDrill.finish();
      } else {
        flowDrill.finish();
      }
      completeSession();
    }
  }, 100);
}

function completeSession(): void {
  stopTimer();
  captureInput.value?.blur();
  setTrainerState("results");

  const metrics = computedDrillMetrics.value;
  saveResult({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    drillId: selectedDrillId.value,
    mode: mode.value,
    target: activeTarget.value,
    wpm: metrics.wpm,
    cpm: metrics.cpm,
    accuracy: metrics.accuracy,
    misfireRate: metrics.misfireRate,
    completedAt: new Date().toISOString(),
  });
}

function setTrainerState(next: TrainerState): void {
  trainerState.value = next;
  emit("stateChange", next);
}

function resetDrills(): void {
  flowDrill.reset();
  tokenDrill.reset();
  flowOffsetPx.value = 0;
  chordOffsetPx.value = 0;
}

function resetForConfigChange(): void {
  stopTimer();
  remainingSeconds.value = targetTime.value;
  regenerateSession();
  resetDrills();
  if (trainerState.value !== "menu") {
    captureInput.value?.blur();
    setTrainerState("menu");
  }
}

function selectDrill(id: DrillId): void {
  selectedDrillId.value = id;
  resetForConfigChange();
}

function selectMode(nextMode: DrillMode): void {
  mode.value = nextMode;
  resetForConfigChange();
}

function selectTarget(value: number): void {
  if (mode.value === "count") {
    targetCount.value = value;
  } else {
    targetTime.value = value;
  }
  resetForConfigChange();
}

async function handleToggleCaptureMode(): Promise<void> {
  await captureMode.toggleCaptureMode();
  if (trainerState.value === "menu") {
    regenerateSession();
    resetDrills();
  }
}

async function startDrill(): Promise<void> {
  stopTimer();
  remainingSeconds.value = targetTime.value;
  if (trainerState.value === "results") {
    regenerateSession();
  }
  resetDrills();
  setTrainerState("active");
  await nextTick();
  captureInput.value?.focus();
}

function exitDrill(): void {
  stopTimer();
  remainingSeconds.value = targetTime.value;
  captureInput.value?.blur();
  setTrainerState("menu");
  resetDrills();
}

function handleKeydown(event: KeyboardEvent): void {
  if (trainerState.value === "active") {
    if (
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      event.key === "Escape"
    ) {
      event.preventDefault();
      exitDrill();
      return;
    }

    const altGraph = event.getModifierState("AltGraph");

    if (activeDrill.value.kind === "chord") {
      const handled = tokenDrill.handleKeyEvent({
        key: event.key,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        shiftKey: event.shiftKey,
        metaKey: event.metaKey,
        altGraph,
      });
      if (handled) {
        event.preventDefault();
        startTimerIfNeeded();
        if (tokenDrill.isFinished.value) {
          completeSession();
        }
      }
      return;
    }

    // Flow drill: check for HRM misfires first
    const expectedChar = flowTargetText.value[flowDrill.typed.value.length];
    const misfire = detectFlowMisfire(
      {
        key: event.key,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        shiftKey: event.shiftKey,
        metaKey: event.metaKey,
        altGraph,
      },
      expectedChar,
    );

    if (misfire.isMisfire && misfire.reason === "unexpected-mod") {
      event.preventDefault();
      flowDrill.recordMisfire(misfire.label ?? "Mod");
      startTimerIfNeeded();
      return;
    }

    if (!event.ctrlKey && !(event.altKey && !altGraph) && !event.metaKey) {
      if (event.key === "Backspace" || event.key.length === 1) {
        event.preventDefault();
        flowDrill.handleKey(event.key);
        if (misfire.isMisfire && misfire.label) {
          flowDrill.recordMisfire(misfire.label, false);
        }
        startTimerIfNeeded();
        if (flowDrill.isFinished.value) {
          completeSession();
        }
      }
    }
    return;
  }

  if (event.metaKey || event.ctrlKey || event.altKey) return;

  if (event.key === "Enter") {
    event.preventDefault();
    startDrill();
    return;
  }

  const matched = DRILLS.find((drill) => drill.shortcut === event.key);
  if (matched) {
    event.preventDefault();
    selectDrill(matched.id);
  }
}

function getCharState(index: number): "untyped" | "correct" | "wrong" {
  if (index >= flowDrill.typed.value.length) return "untyped";
  if (flowDrill.typed.value[index] === flowTargetText.value[index]) return "correct";
  return "wrong";
}

function getChordKeycapState(index: number): TokenStatus {
  if (trainerState.value === "menu") return "idle";
  return tokenDrill.getTokenStatus(index);
}

function getWordTokenCharClass(text: string, charIdx: number): string {
  const typed = tokenDrill.wordBuffer.value;
  if (charIdx >= typed.length) return "opacity-55";
  return typed[charIdx] === text[charIdx] ? "opacity-100" : "text-destructive underline";
}

watch(
  () => flowDrill.typed.value.length,
  async () => {
    if (trainerState.value !== "active" || activeDrill.value.kind !== "flow") return;
    await nextTick();
    const activeChar = flowStreamRef.value?.querySelector<HTMLElement>('[data-active-char="true"]');
    if (!activeChar) return;
    const lineIndex = Math.round(activeChar.offsetTop / FLOW_LINE_HEIGHT_PX);
    flowOffsetPx.value = Math.max(0, lineIndex - 1) * FLOW_LINE_HEIGHT_PX;
  },
);

watch(
  () => tokenDrill.currentIndex.value,
  async () => {
    if (trainerState.value !== "active" || activeDrill.value.kind !== "chord") return;
    await nextTick();
    const activeToken = chordStreamRef.value?.querySelector<HTMLElement>(
      '[data-active-token="true"]',
    );
    if (!activeToken) return;
    const rowIndex = Math.round(activeToken.offsetTop / CHORD_ROW_STEP_PX);
    chordOffsetPx.value = Math.max(0, rowIndex - 1) * CHORD_ROW_STEP_PX;
  },
);

watch(
  () => captureMode.isCapturing.value,
  () => {
    if (trainerState.value === "menu" && activeDrill.value.kind === "chord") {
      regenerateSession();
      resetDrills();
    }
  },
);

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  stopTimer();
  window.removeEventListener("keydown", handleKeydown);
});
</script>
