import type { Preview } from "@storybook/vue3-vite";
import "../src/index.css";
import "./preview.css";

const preview: Preview = {
  parameters: {
    layout: "centered",
    backgrounds: {
      disabled: true,
    },
  },
};

export default preview;
