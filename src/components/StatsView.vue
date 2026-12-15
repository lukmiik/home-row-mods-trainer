<template>
  <section class="flex w-full flex-col gap-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-lg font-semibold tracking-tight">Stats</h1>
        <p class="mt-0.5 text-sm text-muted-foreground">
          Local session history stored in your browser.
        </p>
      </div>

      <Button v-if="results.length > 0" variant="outline" size="sm" @click="handleClear">
        Clear history
      </Button>
    </div>

    <!-- Per-drill filter -->
    <div
      class="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-card/50 p-2.5"
      role="group"
      aria-label="Filter stats by drill"
    >
      <Button
        :variant="selectedFilter === 'all' ? 'default' : 'ghost'"
        size="sm"
        :aria-pressed="selectedFilter === 'all'"
        @click="selectedFilter = 'all'"
      >
        All
      </Button>
      <Button
        v-for="drill in DRILLS"
        :key="drill.id"
        :variant="selectedFilter === drill.id ? 'default' : 'ghost'"
        size="sm"
        :aria-pressed="selectedFilter === drill.id"
        @click="selectedFilter = drill.id"
      >
        {{ drill.label }}
      </Button>
    </div>

    <!-- Summary cards -->
    <SummaryCard :cards="summaryCards" />

    <!-- Chart -->
    <div class="rounded-xl border border-border bg-card p-6">
      <h2 class="text-sm font-medium">WPM Progress</h2>
      <div v-if="chartRows.length > 1" class="mt-4 w-full">
        <Chart
          :definition="chartDefinition"
          aria-label="WPM progress over sessions"
          :aspect-ratio="16 / 6"
        />
      </div>
      <p v-else class="mt-4 text-sm text-muted-foreground">
        Complete at least 2 drills to plot your WPM progress chart.
      </p>
    </div>

    <!-- Recent runs -->
    <div class="rounded-xl border border-border bg-card p-6" data-testid="recent-runs">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-medium">Recent Runs</h2>
        <span class="font-mono text-xs text-muted-foreground">
          {{ filteredResults.length }} {{ filteredResults.length === 1 ? "run" : "runs" }}
        </span>
      </div>

      <div v-if="recentRuns.length > 0" class="mt-4 overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="border-b border-border text-muted-foreground">
              <th class="pb-2 font-medium">Drill</th>
              <th class="pb-2 font-medium">Mode</th>
              <th class="pb-2 text-right font-medium">WPM</th>
              <th class="pb-2 text-right font-medium">Accuracy</th>
              <th class="pb-2 text-right font-medium">Misfires</th>
              <th class="pb-2 text-right font-medium">Date</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border font-mono tabular-nums">
            <tr v-for="run in recentRuns" :key="run.id" data-testid="recent-run-row">
              <td class="py-2.5 font-sans font-medium text-foreground">
                {{ getDrillLabel(run.drillId) }}
              </td>
              <td class="py-2.5 text-muted-foreground">
                {{ run.mode === "time" ? `${run.target}s` : `${run.target}` }}
              </td>
              <td class="py-2.5 text-right text-foreground">{{ run.wpm }}</td>
              <td class="py-2.5 text-right text-foreground">{{ run.accuracy }}%</td>
              <td class="py-2.5 text-right text-muted-foreground">{{ run.misfireRate }}%</td>
              <td class="py-2.5 text-right text-muted-foreground">
                {{ formatTimestamp(run.completedAt) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="mt-4 text-sm text-muted-foreground">No runs recorded for this filter yet.</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { defineChart, lineY } from "@tanstack/charts";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { Chart } from "@tanstack/charts/vue";
import { computed, ref } from "vue";
import Button from "@/components/ui/Button.vue";
import SummaryCard from "@/components/ui/SummaryCard.vue";
import { DRILLS, getDrillById } from "@/data/drills";
import { clearResults, loadResults } from "@/storage/stats";
import type { DrillId, DrillResult } from "@/types/drill";

type DrillFilter = "all" | DrillId;

const MAX_RECENT_RUNS = 20;

const results = ref<DrillResult[]>(loadResults());
const selectedFilter = ref<DrillFilter>("all");

const filteredResults = computed(() =>
  selectedFilter.value === "all"
    ? results.value
    : results.value.filter((item) => item.drillId === selectedFilter.value),
);

const recentRuns = computed(() => [...filteredResults.value].reverse().slice(0, MAX_RECENT_RUNS));

const summary = computed(() => {
  const list = filteredResults.value;
  if (list.length === 0) {
    return { sessions: 0, avgWpm: 0, avgAccuracy: 0, avgMisfireRate: 0 };
  }
  const avg = (picker: (item: DrillResult) => number) =>
    Math.round((list.reduce((sum, item) => sum + picker(item), 0) / list.length) * 10) / 10;

  return {
    sessions: list.length,
    avgWpm: Math.round(avg((item) => item.wpm)),
    avgAccuracy: avg((item) => item.accuracy),
    avgMisfireRate: avg((item) => item.misfireRate),
  };
});

const summaryCards = computed(() => [
  { label: "Sessions", value: summary.value.sessions },
  { label: "Avg WPM", value: summary.value.avgWpm },
  { label: "Accuracy", value: `${summary.value.avgAccuracy}%` },
  { label: "Misfire Rate", value: `${summary.value.avgMisfireRate}%` },
]);

const chartRows = computed(() =>
  filteredResults.value.map((item, index) => ({
    session: index + 1,
    wpm: item.wpm,
  })),
);

const chartDefinition = computed(() =>
  defineChart({
    marks: [
      lineY(chartRows.value, {
        id: "wpm-progress",
        x: "session",
        y: "wpm",
        points: true,
        stroke: "var(--chart-1)",
      }),
    ],
    scales: {
      x: {
        scale: scaleLinear,
        axis: { label: "Session" },
      },
      y: {
        scale: scaleLinear,
        nice: true,
        grid: true,
        axis: { label: "WPM" },
      },
    },
    tooltip,
  }),
);

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function getDrillLabel(id: DrillId): string {
  return getDrillById(id).label;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateFormatter.format(date);
}

function handleClear(): void {
  clearResults();
  results.value = [];
}
</script>
