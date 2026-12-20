import type { Preview } from "@storybook/svelte";
import "../../shared/theme.css";

function initialTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  const params = new URLSearchParams(window.location.search);
  const direct = params.get("theme");
  if (direct === "dark" || direct === "light") return direct;
  const globals = params.get("globals") ?? "";
  if (globals.includes("theme:dark")) return "dark";
  if (globals.includes("theme:light")) return "light";
  return "light";
}

function applyScheme(theme: string) {
  const isDark = theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color scheme",
      toolbar: { title: "Theme", icon: "circlehollow", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: initialTheme() },
  decorators: [
    (story, context) => {
      applyScheme(context.globals.theme ?? initialTheme());
      return story();
    },
  ],
  parameters: { layout: "centered", controls: { expanded: true } },
};

export default preview;
