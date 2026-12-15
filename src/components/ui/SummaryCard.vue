<template>
  <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
    <div
      v-for="card in cards"
      :key="card.label"
      class="rounded-lg border border-border bg-card p-4"
    >
      <div class="text-xs text-muted-foreground">{{ card.label }}</div>
      <div class="mt-1 font-mono text-2xl font-semibold">{{ card.value }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface Card {
  label: string;
  value: string | number;
}

export interface CardsProps {
  cards: Card[];
}

defineProps<CardsProps>();
</script>
