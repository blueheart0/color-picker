import type { Preview } from "@storybook/svelte";
import "../../shared/theme.css";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color scheme",
      toolbar: { title: "Theme", icon: "circlehollow", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light" },
  decorators: [
    (story, context) => {
      document.documentElement.classList.toggle("dark", context.globals.theme === "dark");
      return story();
    },
  ],
  parameters: { layout: "centered", controls: { expanded: true } },
};

export default preview;
