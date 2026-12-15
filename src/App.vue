<template>
  <div class="flex min-h-screen flex-col bg-background text-foreground">
    <!-- Minimalist header -->
    <header class="border-b border-border">
      <div class="mx-auto flex h-14 w-full max-w-4xl items-center justify-between px-6">
        <div class="flex items-center gap-2.5">
          <Keyboard class="h-4 w-4 text-muted-foreground" />
          <span class="text-sm font-semibold tracking-tight">Home Row Mods Trainer</span>
        </div>

        <nav class="flex items-center gap-1" aria-label="Primary navigation">
          <Button
            :variant="view === 'trainer' ? 'secondary' : 'ghost'"
            size="sm"
            :aria-current="view === 'trainer' ? 'page' : undefined"
            @click="view = 'trainer'"
          >
            Trainer
          </Button>
          <Button
            :variant="view === 'stats' ? 'secondary' : 'ghost'"
            size="sm"
            :aria-current="view === 'stats' ? 'page' : undefined"
            @click="view = 'stats'"
          >
            <BarChart3 class="h-3.5 w-3.5" />
            Stats
          </Button>
        </nav>
      </div>
    </header>

    <!-- Main content -->
    <main class="mx-auto flex w-full max-w-4xl flex-1 flex-col px-6 pt-12 pb-10">
      <TrainerView v-if="view === 'trainer'" @state-change="trainerState = $event" />
      <StatsView v-else />
    </main>

    <!-- Subtle keyboard navigation hints -->
    <footer class="border-t border-border">
      <div
        class="mx-auto flex w-full max-w-4xl flex-wrap items-center gap-4 px-6 py-3 text-xs text-muted-foreground"
      >
        <span class="inline-flex items-center gap-1.5">
          <Keycap size="sm">1</Keycap>–<Keycap size="sm">0</Keycap>
          <span>select drill</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <Keycap size="sm">Enter</Keycap>
          <span>start</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <Keycap size="sm">Alt+Esc</Keycap>
          <span>exit drill</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <Keycap size="sm">Alt+S</Keycap>
          <span>stats / trainer</span>
        </span>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { BarChart3, Keyboard } from "@lucide/vue";
import { onBeforeUnmount, onMounted, ref } from "vue";
import StatsView from "@/components/StatsView.vue";
import TrainerView from "@/components/TrainerView.vue";
import Button from "@/components/ui/Button.vue";
import Keycap from "@/components/ui/Keycap.vue";
import type { AppView, TrainerState } from "@/types/drill";

const view = ref<AppView>("trainer");
const trainerState = ref<TrainerState>("menu");

function handleGlobalKeydown(event: KeyboardEvent): void {
  if (trainerState.value === "active") return;
  if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.getModifierState("AltGraph")) return;

  if (event.key.toLowerCase() === "s") {
    event.preventDefault();
    view.value = view.value === "trainer" ? "stats" : "trainer";
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleGlobalKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleGlobalKeydown);
});
</script>
