import type { Meta, StoryObj } from "@storybook/vue3-vite";
import Keycap from "./Keycap.vue";

const meta = {
  title: "UI/Keycap",
  component: Keycap,
  tags: ["autodocs"],
  argTypes: {
    state: {
      control: "select",
      options: ["idle", "active", "correct", "error"],
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
  },
  args: {
    state: "idle",
    size: "md",
  },
  render: (args) => ({
    components: { Keycap },
    setup() {
      return { args };
    },
    template: '<Keycap v-bind="args">Ctrl+S</Keycap>',
  }),
} satisfies Meta<typeof Keycap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = {};

export const Active: Story = {
  args: { state: "active" },
};

export const Correct: Story = {
  args: { state: "correct" },
};

export const Error: Story = {
  args: { state: "error" },
};

export const ChordStreamPreview: Story = {
  render: () => ({
    components: { Keycap },
    template: `
      <div class="flex flex-wrap items-center gap-2.5">
        <Keycap state="correct" size="lg">Ctrl+C</Keycap>
        <Keycap state="error" size="lg">Shift+→</Keycap>
        <Keycap state="active" size="lg">Home</Keycap>
        <Keycap state="idle" size="lg">F5</Keycap>
        <Keycap state="idle" size="lg">Alt+←</Keycap>
      </div>
    `,
  }),
};
