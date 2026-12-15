<template>
  <kbd :class="classes">
    <slot />
  </kbd>
</template>

<script setup lang="ts">
import { cva, type VariantProps } from "class-variance-authority";
import { computed } from "vue";
import { cn } from "@/lib/utils";

const keycapVariants = cva(
  "inline-flex items-center justify-center rounded-md border font-mono font-medium transition-colors select-none",
  {
    variants: {
      state: {
        idle: "border-border bg-secondary/50 text-muted-foreground",
        active: "border-foreground bg-foreground text-background shadow-xs",
        correct: "border-border bg-background text-foreground",
        error: "border-destructive bg-destructive/15 text-destructive",
      },
      size: {
        sm: "h-5 min-w-5 px-1.5 text-[11px]",
        md: "h-9 min-w-9 px-3 text-sm",
        lg: "h-11 min-w-11 px-4 text-base",
      },
    },
    defaultVariants: {
      state: "idle",
      size: "md",
    },
  },
);

type KeycapVariants = VariantProps<typeof keycapVariants>;

export interface KeycapProps {
  state?: KeycapVariants["state"];
  size?: KeycapVariants["size"];
  class?: string;
}

const props = defineProps<KeycapProps>();

const classes = computed(() =>
  cn(keycapVariants({ state: props.state, size: props.size }), props.class),
);
</script>
