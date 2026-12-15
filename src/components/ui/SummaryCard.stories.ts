import type { Meta, StoryObj } from "@storybook/vue3-vite";
import SummaryCard from "./SummaryCard.vue";

const meta = {
  title: "UI/SummaryCard",
  component: SummaryCard,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof SummaryCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DrillResults: Story = {
  args: {
    cards: [
      { label: "label1", value: "value1" },
      { label: "label2", value: "value2" },
      { label: "label3", value: "value3" },
    ],
  },
};

export const Empty: Story = {
  args: {
    cards: [],
  },
};
