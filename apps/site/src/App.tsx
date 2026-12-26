import {
  ChromeColorPicker,
  CircleColorPicker,
  ColorArea,
  ColorController,
  ColorInput,
  ColorPicker,
  type ColorPickerDirection,
  type ColorPickerLocale,
  ColorPickerPopover,
  type ColorPickerTheme,
  type ColorPickerVariant,
  ColorSwatch,
  CompactColorPicker,
  ContrastBadge,
  formatHsl,
  formatOklch,
  formatRgb,
  getLocaleDirection,
  HueSlider,
  parseColor,
  rgbaToHex,
  rgbToHsv,
  rgbToOklch,
  SliderColorPicker,
  SwatchesColorPicker,
  WheelColorPicker,
} from "@blueheart0/color-picker-react";
import { type KeyboardEvent, useEffect, useMemo, useState } from "react";

type Lang = "en" | "ko";
type Scheme = "light" | "system" | "dark";
type DemoTab = "react" | "vue" | "svelte";
type SnippetTab = "react" | "vue" | "svelte" | "core";
type ShowcaseVariant = ColorPickerVariant | "color-input" | "popover" | "custom";
type DirectionChoice = "auto" | ColorPickerDirection;

const THEMES: readonly ColorPickerTheme[] = ["neutral", "ocean", "emerald", "amber", "rose"];
const LOCALES: readonly ColorPickerLocale[] = ["en", "ko", "ja", "zh", "ar"];
const DIRECTIONS: readonly DirectionChoice[] = ["auto", "ltr", "rtl"];
const VARIANTS: readonly { id: ShowcaseVariant; label: string; story: string }[] = [
  { id: "default", label: "Default", story: "colorpicker--default" },
  { id: "chrome", label: "Chrome", story: "colorpicker--chrome" },
  { id: "wheel", label: "Wheel", story: "colorpicker--wheel" },
  { id: "color-input", label: "ColorInput", story: "colorpicker--color-input-field" },
  { id: "compact", label: "Compact", story: "colorpicker--compact" },
  { id: "circle", label: "Circle", story: "colorpicker--circle" },
  { id: "swatches", label: "Swatches", story: "colorpicker--swatches" },
  { id: "slider", label: "Slider", story: "colorpicker--slider" },
  { id: "popover", label: "Popover", story: "colorpicker--popover" },
  { id: "custom", label: "Custom", story: "colorpicker--custom-composed" },
];
const SWATCHES = ["#336699", "#7C3AED", "#10B981", "#F59E0B", "#EF4444", "#111827"];
const DEMO_TABS: readonly DemoTab[] = ["react", "vue", "svelte"];
const SNIPPET_TABS: readonly SnippetTab[] = ["react", "vue", "svelte", "core"];

function handleTabListKeyDown<T extends string>(
  event: KeyboardEvent<HTMLDivElement>,
  tabs: readonly T[],
  current: T,
  onSelect: (tab: T) => void,
) {
  const { key } = event;
  if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "Home" && key !== "End") return;
  event.preventDefault();
  const currentIndex = Math.max(0, tabs.indexOf(current));
  let nextIndex = currentIndex;
  if (key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  else if (key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
  else if (key === "Home") nextIndex = 0;
  else nextIndex = tabs.length - 1;
  const nextTab = tabs[nextIndex];
  if (nextTab === undefined) return;
  onSelect(nextTab);
  const tabButtons = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  tabButtons[nextIndex]?.focus();
}

const COPY = {
  en: {
    lead: "A shadcn-style color picker toolkit: 17 symmetric components (7 presets, ColorInput & Popover, 8 composable primitives) with OKLCH, WCAG contrast, and EN/KO/JA/ZH/AR (RTL) i18n across React, Vue 3, and Svelte.",
    nav: { playground: "Playground", variants: "Variants", api: "API", theming: "Theming" },
    scheme: { light: "Light", system: "System", dark: "Dark" },
    toggleLang: "한국어",
    playground: {
      title: "Interactive Playground",
      variant: "Picker layout",
      alpha: "Enable alpha",
      disabled: "Disabled",
      theme: "Theme preset",
      locale: "Locale",
      dir: "Direction (dir)",
      dirAuto: "Auto",
      presets: "Quick presets",
      inspector: "Color values",
      copy: "Copy",
      copied: "Copied",
      hint: "Drag or use Arrow/Home/End/PageUp/PageDown inside the saturation/brightness area. Type #abc or #abcdef freely without premature overwriting.",
      vueNote: "Live Vue 3 component served from Storybook, synced to the current site color scheme.",
      svelteNote: "Live Svelte component served from Storybook, synced to the current site color scheme.",
    },
    install: {
      title: "Quick start",
      desc: "Each package ships self-contained styles that bridge shadcn/ui CSS variables automatically — no Tailwind @source configuration required.",
    },
    variants: {
      title: "Pickers & Composable Primitives",
      desc: "Import only the preset you need, or compose your own picker from the exported building blocks (tree-shakeable).",
    },
    api: {
      title: "API & Core utilities",
      propCol: "Prop",
      typeCol: "Type",
      defaultCol: "Default",
      descCol: "Description",
    },
    theming: {
      title: "Theming & Dark mode",
      desc: "Override any --cp-* custom property or let it inherit shadcn/ui variables (--popover, --background, --border, --input, --ring, --radius).",
    },
    footer: "MIT License © blueheart0",
  },
  ko: {
    lead: "단일 코어 위에 17종 대칭 컴포넌트(프리셋 7종, ColorInput · Popover 2종, 조합형 프리미티브 8종), OKLCH, WCAG 대비 배지, EN/KO/JA/ZH/AR(RTL) i18n을 담은 React · Vue 3 · Svelte shadcn 스타일 컬러 피커 툴킷입니다.",
    nav: { playground: "플레이그라운드", variants: "변형 목록", api: "API", theming: "테마" },
    scheme: { light: "라이트", system: "시스템", dark: "다크" },
    toggleLang: "English",
    playground: {
      title: "인터랙티브 플레이그라운드",
      variant: "피커 형태",
      alpha: "알파(투명도) 사용",
      disabled: "비활성화",
      theme: "테마 프리셋",
      locale: "언어 (locale)",
      dir: "방향 (dir)",
      dirAuto: "자동",
      presets: "빠른 색상",
      inspector: "색상 값",
      copy: "복사",
      copied: "복사됨",
      hint: "채도/명도 영역에서 드래그하거나 방향키·Home·End·PageUp·PageDown으로 조작할 수 있습니다. #abc 같은 중간 값 입력 시 포커스 중에는 강제 치환되지 않습니다.",
      vueNote: "Storybook에서 빌드된 실제 Vue 3 컴포넌트이며 사이트 다크/라이트 모드와 자동 동기화됩니다.",
      svelteNote: "Storybook에서 빌드된 실제 Svelte 컴포넌트이며 사이트 다크/라이트 모드와 자동 동기화됩니다.",
    },
    install: {
      title: "빠른 시작",
      desc: "모든 패키지는 자체 완결형 styles.css를 포함하며 shadcn/ui CSS 변수를 자동으로 이어받습니다. Tailwind @source 설정 없이도 바로 동작합니다.",
    },
    variants: {
      title: "피커 변형 및 조합형 프리미티브",
      desc: "원하는 프리셋 컴포넌트만 골라 쓰거나, 프리미티브를 조합해 커스텀 피커를 직접 구성할 수 있습니다.",
    },
    api: {
      title: "API 및 코어 유틸리티",
      propCol: "Prop",
      typeCol: "타입",
      defaultCol: "기본값",
      descCol: "설명",
    },
    theming: {
      title: "테마 및 다크 모드",
      desc: "--cp-* 커스텀 프로퍼티를 직접 재정의하거나 shadcn/ui 토큰(--popover, --background, --border, --input, --ring, --radius)을 그대로 상속할 수 있습니다.",
    },
    footer: "MIT 라이선스 © blueheart0",
  },
} as const;

function useSystemDark() {
  const [dark, setDark] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-color-scheme: dark)").matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return dark;
}

function CustomComposedDemo({
  value,
  onChange,
  theme,
  disabled,
  locale,
  dir,
}: {
  value: string;
  onChange: (hex: string) => void;
  theme: ColorPickerTheme;
  disabled: boolean;
  locale: ColorPickerLocale;
  dir?: ColorPickerDirection;
}) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: initial value read once
  const controller = useMemo(() => new ColorController(value), []);
  const [snap, setSnap] = useState(controller.snapshot);
  useEffect(() => controller.subscribe(setSnap), [controller]);
  useEffect(() => {
    if (value.toUpperCase() !== controller.snapshot.hex.toUpperCase()) controller.setColor(value);
  }, [value, controller]);

  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

  return (
    <div className="cp-root" data-theme={theme} data-disabled={disabled ? "true" : undefined} dir={resolvedDir}>
      <ColorArea
        hsva={snap.hsva}
        hex={snap.hex}
        disabled={disabled}
        locale={locale}
        onChange={(s, v) => {
          controller.setSV(s, v);
          onChange(controller.snapshot.hex);
        }}
      />
      <div className="cp-row">
        <ColorSwatch color={snap.hex} circle />
        <HueSlider
          hue={snap.hsva.h}
          disabled={disabled}
          locale={locale}
          onChange={(h) => {
            controller.setHue(h);
            onChange(controller.snapshot.hex);
          }}
        />
      </div>
      <div className="value-code" style={{ textAlign: "center" }}>
        {snap.hex}
      </div>
    </div>
  );
}

export function App() {
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    return new URLSearchParams(window.location.search).get("lang") === "ko" ? "ko" : "en";
  });
  const [scheme, setScheme] = useState<Scheme>(() => {
    if (typeof window === "undefined") return "system";
    try {
      const s = localStorage.getItem("cp-site-scheme");
      if (s === "light" || s === "dark" || s === "system") return s;
    } catch {
      // ignore storage errors
    }
    return "system";
  });
  const systemDark = useSystemDark();
  const isDark = scheme === "dark" || (scheme === "system" && systemDark);

  const [demoTab, setDemoTab] = useState<DemoTab>("react");
  const [variant, setVariant] = useState<ShowcaseVariant>("chrome");
  const [snippetTab, setSnippetTab] = useState<SnippetTab>("react");
  const [color, setColor] = useState("#336699");
  const [recent, setRecent] = useState<string[]>(["#336699", "#7C3AED", "#10B981", "#F59E0B"]);
  const [enableAlpha, setEnableAlpha] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [theme, setTheme] = useState<ColorPickerTheme>("neutral");
  const [pickerLocale, setPickerLocale] = useState<ColorPickerLocale>(lang);
  const [pickerDir, setPickerDir] = useState<DirectionChoice>("auto");
  const [contrastBg, setContrastBg] = useState<"#FFFFFF" | "#09090B">("#FFFFFF");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const resolvedDirProp: ColorPickerDirection | undefined = pickerDir === "auto" ? undefined : pickerDir;

  const t = COPY[lang];
  const base = import.meta.env.BASE_URL;

  useEffect(() => {
    document.documentElement.lang = lang;
    const url = new URL(window.location.href);
    if (lang === "ko") url.searchParams.set("lang", "ko");
    else url.searchParams.delete("lang");
    window.history.replaceState({}, "", url.toString());
  }, [lang]);

  useEffect(() => {
    try {
      if (scheme === "system") localStorage.removeItem("cp-site-scheme");
      else localStorage.setItem("cp-site-scheme", scheme);
    } catch {
      // ignore storage errors
    }
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) meta.content = scheme === "system" ? "light dark" : scheme;
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  }, [scheme, isDark]);

  const parsed = useMemo(() => {
    const rgba = parseColor(color) ?? { r: 51, g: 102, b: 153, a: 1 };
    const hsva = rgbToHsv(rgba);
    const l = hsva.v * (1 - hsva.s / 2);
    const sl = l === 0 || l === 1 ? 0 : (hsva.v - l) / Math.min(l, 1 - l);
    const oklch = rgbToOklch(rgba, hsva.h);
    return {
      rgba,
      hsva,
      hex: rgbaToHex(rgba, enableAlpha),
      rgb: formatRgb(rgba),
      hsl: formatHsl({ h: hsva.h, s: sl, l, a: rgba.a }),
      oklch: formatOklch(oklch),
    };
  }, [color, enableAlpha]);

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1400);
    } catch {
      // clipboard blocked
    }
  };

  const componentName = useMemo(() => {
    switch (variant) {
      case "chrome":
        return "ChromeColorPicker";
      case "wheel":
        return "WheelColorPicker";
      case "color-input":
        return "ColorInput";
      case "compact":
        return "CompactColorPicker";
      case "circle":
        return "CircleColorPicker";
      case "swatches":
        return "SwatchesColorPicker";
      case "slider":
        return "SliderColorPicker";
      case "popover":
        return "ColorPickerPopover";
      default:
        return "ColorPicker";
    }
  }, [variant]);

  const snippets = useMemo<Record<SnippetTab, string>>(() => {
    const themeAttr = theme === "neutral" ? "" : ` theme="${theme}"`;
    const alphaProp =
      enableAlpha &&
      (variant === "default" ||
        variant === "chrome" ||
        variant === "wheel" ||
        variant === "color-input" ||
        variant === "popover");
    const alphaAttr = alphaProp ? " enableAlpha" : "";
    const alphaVue = alphaProp ? " enable-alpha" : "";
    const disAttr = disabled ? " disabled" : "";
    const popAttr = variant === "popover" ? ' variant="chrome"' : "";
    const localeAttr = pickerLocale === "en" ? "" : ` locale="${pickerLocale}"`;
    const dirAttr = pickerDir === "auto" ? "" : ` dir="${pickerDir}"`;
    const customDir = pickerDir === "auto" ? (getLocaleDirection(pickerLocale) === "rtl" ? ' dir="rtl"' : "") : dirAttr;
    const contrastAttr =
      variant === "default" ||
      variant === "chrome" ||
      variant === "wheel" ||
      variant === "color-input" ||
      variant === "popover"
        ? ` contrastAgainst="${contrastBg}"`
        : "";
    const contrastVue = contrastAttr ? ` contrast-against="${contrastBg}"` : "";
    const inputAttr = variant === "color-input" ? ' name="color" clearable copyable' : "";
    if (variant === "custom") {
      return {
        react: `import { ColorArea, ColorController, ColorSwatch, HueSlider } from "@blueheart0/color-picker-react";
import "@blueheart0/color-picker-react/styles.css";

// Compose your own layout from tree-shakeable primitives:
<div className="cp-root"${customDir}>
  <ColorArea hsva={snap.hsva} hex={snap.hex}${localeAttr} onChange={(s, v) => controller.setSV(s, v)} />
  <div className="cp-row">
    <ColorSwatch color={snap.hex} circle />
    <HueSlider hue={snap.hsva.h}${localeAttr} onChange={(h) => controller.setHue(h)} />
  </div>
</div>`,
        vue: `<script setup lang="ts">
import { ColorArea, ColorSwatch, HueSlider } from "@blueheart0/color-picker-vue";
import "@blueheart0/color-picker-vue/styles.css";
</script>

<template>
  <div class="cp-root"${customDir}>
    <ColorArea :hsva="snap.hsva" :hex="snap.hex"${localeAttr} @change="(s, v) => controller.setSV(s, v)" />
    <div class="cp-row">
      <ColorSwatch :color="snap.hex" circle />
      <HueSlider :hue="snap.hsva.h"${localeAttr} @change="(h) => controller.setHue(h)" />
    </div>
  </div>
</template>`,
        svelte: `<script lang="ts">
  import { ColorArea, ColorSwatch, HueSlider } from "@blueheart0/color-picker-svelte";
  import "@blueheart0/color-picker-svelte/styles.css";
</script>

<div class="cp-root"${customDir}>
  <ColorArea hsva={snap.hsva} hex={snap.hex}${localeAttr} on:change={(e) => controller.setSV(e.detail.s, e.detail.v)} />
  <div class="cp-row">
    <ColorSwatch color={snap.hex} circle />
    <HueSlider hue={snap.hsva.h}${localeAttr} on:change={(e) => controller.setHue(e.detail)} />
  </div>
</div>`,
        core: `import { ColorController, describeColor, getContrastReport, getLocaleDirection } from "@blueheart0/color-picker-core";

const controller = new ColorController("${parsed.hex}");
controller.subscribe((snap) => {
  console.log(snap.oklchString, describeColor(snap.hsva, "${pickerLocale}"), getLocaleDirection("${pickerLocale}"));
  console.log(getContrastReport(snap.hex, "${contrastBg}"));
});
controller.setHsl(210, 50, 40);`,
      };
    }
    return {
      react: `import { useState } from "react";
import { ${componentName} } from "@blueheart0/color-picker-react";
import "@blueheart0/color-picker-react/styles.css";

export function Example() {
  const [color, setColor] = useState("${parsed.hex}");

  return (
    <${componentName}
      value={color}
      onChange={setColor}${popAttr}${inputAttr}${alphaAttr}${disAttr}${themeAttr}${localeAttr}${dirAttr}${contrastAttr}
    />
  );
}`,
      vue: `<script setup lang="ts">
import { ref } from "vue";
import { ${componentName} } from "@blueheart0/color-picker-vue";
import "@blueheart0/color-picker-vue/styles.css";

const color = ref("${parsed.hex}");
</script>

<template>
  <${componentName}
    v-model="color"${popAttr}${inputAttr}${alphaVue}${disAttr}${themeAttr}${localeAttr}${dirAttr}${contrastVue}
  />
</template>`,
      svelte: `<script lang="ts">
  import { ${componentName} } from "@blueheart0/color-picker-svelte";
  import "@blueheart0/color-picker-svelte/styles.css";

  let color = "${parsed.hex}";
</script>

<${componentName}
  bind:value={color}${popAttr}${inputAttr}${alphaAttr}${disAttr}${themeAttr}${localeAttr}${dirAttr}${contrastAttr}
/>`,
      core: `import { ColorController, describeColor, getContrastReport, getLocaleDirection } from "@blueheart0/color-picker-core";

const controller = new ColorController("${parsed.hex}");
controller.subscribe((snap) => {
  console.log(snap.hex, snap.rgbString, snap.hslString, snap.oklchString);
  console.log(describeColor(snap.hsva, "${pickerLocale}"), getLocaleDirection("${pickerLocale}"), getContrastReport(snap.hex, "${contrastBg}"));
});`,
    };
  }, [parsed, variant, componentName, enableAlpha, disabled, theme, pickerLocale, pickerDir, contrastBg]);

  const activeVariantMeta = VARIANTS.find((v) => v.id === variant) ?? VARIANTS[0];
  const iframeStory = variant === "default" && enableAlpha ? "colorpicker--with-alpha" : activeVariantMeta.story;
  const iframeArgs = [
    `locale:${pickerLocale}`,
    `theme:${theme}`,
    `disabled:${disabled}`,
    ...(resolvedDirProp ? [`dir:${resolvedDirProp}`] : []),
  ].join(";");
  const iframeSrc = `${base}storybook/${demoTab}/iframe.html?id=${iframeStory}&viewMode=story&globals=theme:${isDark ? "dark" : "light"}&args=${iframeArgs}`;

  const renderReactPicker = () => {
    switch (variant) {
      case "chrome":
        return (
          <ChromeColorPicker
            value={color}
            onChange={setColor}
            enableAlpha={enableAlpha}
            disabled={disabled}
            theme={theme}
            locale={pickerLocale}
            dir={resolvedDirProp}
            contrastAgainst={contrastBg}
          />
        );
      case "wheel":
        return (
          <WheelColorPicker
            value={color}
            onChange={setColor}
            enableAlpha={enableAlpha}
            disabled={disabled}
            theme={theme}
            locale={pickerLocale}
            dir={resolvedDirProp}
            contrastAgainst={contrastBg}
          />
        );
      case "color-input":
        return (
          <ColorInput
            value={color}
            onChange={setColor}
            enableAlpha={enableAlpha}
            disabled={disabled}
            theme={theme}
            locale={pickerLocale}
            dir={resolvedDirProp}
            contrastAgainst={contrastBg}
            name="color"
            clearable
            copyable
            allowEmpty
          />
        );
      case "compact":
        return (
          <CompactColorPicker
            value={color}
            onChange={setColor}
            disabled={disabled}
            theme={theme}
            locale={pickerLocale}
            dir={resolvedDirProp}
          />
        );
      case "circle":
        return (
          <CircleColorPicker
            value={color}
            onChange={setColor}
            disabled={disabled}
            theme={theme}
            locale={pickerLocale}
            dir={resolvedDirProp}
          />
        );
      case "swatches":
        return (
          <SwatchesColorPicker
            value={color}
            onChange={setColor}
            disabled={disabled}
            theme={theme}
            locale={pickerLocale}
            dir={resolvedDirProp}
          />
        );
      case "slider":
        return (
          <SliderColorPicker
            value={color}
            onChange={setColor}
            disabled={disabled}
            theme={theme}
            locale={pickerLocale}
            dir={resolvedDirProp}
          />
        );
      case "popover":
        return (
          <ColorPickerPopover
            value={color}
            onChange={setColor}
            variant="chrome"
            enableAlpha={enableAlpha}
            disabled={disabled}
            theme={theme}
            locale={pickerLocale}
            dir={resolvedDirProp}
            contrastAgainst={contrastBg}
          />
        );
      case "custom":
        return (
          <CustomComposedDemo
            value={color}
            onChange={setColor}
            theme={theme}
            disabled={disabled}
            locale={pickerLocale}
            dir={resolvedDirProp}
          />
        );
      default:
        return (
          <ColorPicker
            value={color}
            onChange={setColor}
            enableAlpha={enableAlpha}
            disabled={disabled}
            theme={theme}
            locale={pickerLocale}
            dir={resolvedDirProp}
            contrastAgainst={contrastBg}
            recentColors={recent}
            onRecentColorsChange={setRecent}
          />
        );
    }
  };

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <div className="brand-group">
            <a className="brand" href="#main-content">
              <span className="brand-dot" style={{ background: parsed.rgb }} aria-hidden="true" />
              <span>color-picker</span>
            </a>
            <span className="version-badge">v0.4.3</span>
          </div>

          <nav className="site-nav" aria-label="Primary">
            <a href="#playground">{t.nav.playground}</a>
            <a href="#variants">{t.nav.variants}</a>
            <a href="#api">{t.nav.api}</a>
            <a href="#theming">{t.nav.theming}</a>
            <a href={`${base}storybook/react/`}>Storybook</a>
            <a href="https://github.com/blueheart0/color-picker" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href="https://www.npmjs.com/package/@blueheart0/color-picker-react" target="_blank" rel="noreferrer">
              npm
            </a>
          </nav>

          <div className="header-controls">
            <fieldset className="segmented" aria-label="Color scheme">
              {(["light", "system", "dark"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={scheme === s}
                  onClick={() => setScheme(s)}
                  className={scheme === s ? "is-active" : ""}
                >
                  {t.scheme[s]}
                </button>
              ))}
            </fieldset>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                const next = lang === "en" ? "ko" : "en";
                setLang(next);
                setPickerLocale(next);
              }}
            >
              {t.toggleLang}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="site-main">
        <section className="hero">
          <h1>color-picker</h1>
          <p className="hero-lead">{t.lead}</p>
          <div className="hero-links">
            <a className="btn-primary" href="#playground">
              {t.nav.playground}
            </a>
            <a className="btn-outline" href={`${base}storybook/react/`}>
              Storybook · React
            </a>
            <a className="btn-outline" href={`${base}storybook/vue/`}>
              Storybook · Vue
            </a>
            <a className="btn-outline" href={`${base}storybook/svelte/`}>
              Storybook · Svelte
            </a>
          </div>
        </section>

        <section id="playground" className="section">
          <div className="section-head">
            <h2>{t.playground.title}</h2>
            <div
              className="tabs"
              role="tablist"
              aria-label="Framework preview"
              onKeyDown={(e) =>
                handleTabListKeyDown(e, DEMO_TABS, demoTab, (fw) => {
                  setDemoTab(fw);
                  setSnippetTab(fw);
                })
              }
            >
              {DEMO_TABS.map((fw) => (
                <button
                  key={fw}
                  type="button"
                  role="tab"
                  aria-selected={demoTab === fw}
                  tabIndex={demoTab === fw ? 0 : -1}
                  className={demoTab === fw ? "is-active" : ""}
                  onClick={() => {
                    setDemoTab(fw);
                    setSnippetTab(fw);
                  }}
                >
                  {fw === "react" ? "React (Live)" : fw === "vue" ? "Vue 3" : "Svelte"}
                </button>
              ))}
            </div>
          </div>

          <div className="chip-row" style={{ marginBottom: "14px" }}>
            {VARIANTS.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`chip ${variant === v.id ? "is-active" : ""}`}
                onClick={() => setVariant(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>

          <div className="playground-grid">
            <div className="card preview-card">
              {demoTab === "react" ? (
                <div className="picker-stage">
                  <div key={variant} className="picker-stage-inner">
                    {renderReactPicker()}
                  </div>
                </div>
              ) : (
                <div className="iframe-stage">
                  <iframe
                    key={`${demoTab}-${variant}-${isDark}-${enableAlpha}-${pickerLocale}-${pickerDir}-${theme}-${disabled}`}
                    src={iframeSrc}
                    title={`${demoTab} ${variant} color picker`}
                  />
                  <p className="muted-note">{demoTab === "vue" ? t.playground.vueNote : t.playground.svelteNote}</p>
                </div>
              )}

              <div className="controls-bar">
                <label className="check-label">
                  <input type="checkbox" checked={enableAlpha} onChange={(e) => setEnableAlpha(e.target.checked)} />
                  <span>{t.playground.alpha}</span>
                </label>
                <label className="check-label">
                  <input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} />
                  <span>{t.playground.disabled}</span>
                </label>
              </div>

              <div className="control-row">
                <span className="control-label">{t.playground.theme}</span>
                <div className="chip-row">
                  {THEMES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`chip ${theme === item ? "is-active" : ""}`}
                      onClick={() => setTheme(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-row">
                <span className="control-label">{t.playground.locale}</span>
                <div className="chip-row">
                  {LOCALES.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      className={`chip ${pickerLocale === loc ? "is-active" : ""}`}
                      onClick={() => setPickerLocale(loc)}
                    >
                      {loc.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-row">
                <span className="control-label">{t.playground.dir}</span>
                <div className="chip-row">
                  {DIRECTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`chip ${pickerDir === d ? "is-active" : ""}`}
                      onClick={() => setPickerDir(d)}
                    >
                      {d === "auto"
                        ? `${t.playground.dirAuto} (${getLocaleDirection(pickerLocale).toUpperCase()})`
                        : d.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-row">
                <span className="control-label">{t.playground.presets}</span>
                <div className="swatch-row">
                  {SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      className="preset-dot"
                      style={{ background: hex }}
                      aria-label={`Set color ${hex}`}
                      onClick={() => {
                        setColor(hex);
                        setRecent((prev) => [hex, ...prev.filter((c) => c.toUpperCase() !== hex)].slice(0, 8));
                      }}
                    />
                  ))}
                </div>
              </div>

              <p className="muted-note">{t.playground.hint}</p>
            </div>

            <div className="side-stack">
              <div className="card">
                <div className="card-title">{t.playground.inspector}</div>
                <div className="value-list">
                  {[
                    ["HEX", parsed.hex],
                    ["RGB", parsed.rgb],
                    ["HSL", parsed.hsl],
                    ["OKLCH", parsed.oklch],
                  ].map(([label, val]) => (
                    <div key={label} className="value-row">
                      <span className="value-label">{label}</span>
                      <code className="value-code">{val}</code>
                      <button type="button" className="btn-xs" onClick={() => copy(label, val)}>
                        {copiedKey === label ? t.playground.copied : t.playground.copy}
                      </button>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div className="chip-row">
                    {(["#FFFFFF", "#09090B"] as const).map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        className={`chip ${contrastBg === bg ? "is-active" : ""}`}
                        onClick={() => setContrastBg(bg)}
                      >
                        vs {bg}
                      </button>
                    ))}
                  </div>
                  <ContrastBadge
                    foreground={parsed.hex.slice(0, 7)}
                    background={contrastBg}
                    locale={pickerLocale}
                    dir={resolvedDirProp}
                  />
                </div>
              </div>

              <div className="card code-card">
                <div className="code-head">
                  <div
                    className="tabs tabs-sm"
                    role="tablist"
                    aria-label="Code snippet"
                    onKeyDown={(e) => handleTabListKeyDown(e, SNIPPET_TABS, snippetTab, setSnippetTab)}
                  >
                    {SNIPPET_TABS.map((fw) => (
                      <button
                        key={fw}
                        type="button"
                        role="tab"
                        aria-selected={snippetTab === fw}
                        tabIndex={snippetTab === fw ? 0 : -1}
                        className={snippetTab === fw ? "is-active" : ""}
                        onClick={() => setSnippetTab(fw)}
                      >
                        {fw === "core" ? "Core" : fw === "vue" ? "Vue" : fw === "react" ? "React" : "Svelte"}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="btn-xs" onClick={() => copy("snippet", snippets[snippetTab])}>
                    {copiedKey === "snippet" ? t.playground.copied : t.playground.copy}
                  </button>
                </div>
                <pre className="code-block">
                  <code>{snippets[snippetTab]}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        <section id="variants" className="section">
          <h2>{t.variants.title}</h2>
          <p className="muted-note" style={{ marginBottom: "12px" }}>
            {t.variants.desc}
          </p>
          <div className="table-wrap">
            <table className="api-table">
              <thead>
                <tr>
                  <th scope="col">Component</th>
                  <th scope="col">{lang === "ko" ? "유형" : "Kind"}</th>
                  <th scope="col">{lang === "ko" ? "설명" : "Use case"}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>ColorPicker</code>
                  </td>
                  <td>Preset</td>
                  <td>
                    {lang === "ko"
                      ? "2D 보드 + Hue/Alpha + HEX & RGB/A% + 최근 색상"
                      : "Full-featured Sketch-style editor"}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>ChromeColorPicker</code>
                  </td>
                  <td>Preset</td>
                  <td>
                    {lang === "ko"
                      ? "압축형 2단 슬라이더 + HEX ↔ RGB ↔ HSL ↔ OKLCH 전환"
                      : "Compact inspector with HEX ↔ RGB ↔ HSL ↔ OKLCH format toggle"}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>WheelColorPicker</code>
                  </td>
                  <td>Preset</td>
                  <td>
                    {lang === "ko"
                      ? "원형 색상환 + 내부 2D 채도/명도 보드 + OKLCH 포맷 전환"
                      : "Circular hue wheel + inner SV board + OKLCH format toggle"}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>CompactColorPicker</code>
                  </td>
                  <td>Preset</td>
                  <td>{lang === "ko" ? "팔레트 그리드 + 하단 HEX 입력" : "Tag/label picker with inline hex input"}</td>
                </tr>
                <tr>
                  <td>
                    <code>CircleColorPicker</code>
                  </td>
                  <td>Preset</td>
                  <td>{lang === "ko" ? "원형 스와치 + 자동 대비 체크 표시" : "Accent, avatar & folder selector"}</td>
                </tr>
                <tr>
                  <td>
                    <code>SwatchesColorPicker</code>
                  </td>
                  <td>Preset</td>
                  <td>{lang === "ko" ? "8색상군 × 5단계 명도 매트릭스" : "Shade matrix for surfaces & docs"}</td>
                </tr>
                <tr>
                  <td>
                    <code>SliderColorPicker</code>
                  </td>
                  <td>Preset</td>
                  <td>{lang === "ko" ? "Hue 슬라이더 + 6단계 쉐이드 바" : "Ultra-slim toolbar/form picker"}</td>
                </tr>
                <tr>
                  <td>
                    <code>ColorPickerPopover</code>
                  </td>
                  <td>Trigger</td>
                  <td>
                    {lang === "ko"
                      ? "트리거 버튼 + 뷰포트 자동 플립 + 커스텀 슬롯"
                      : "Viewport-aware popover with custom slot"}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>ColorInput</code>
                  </td>
                  <td>Form / Trigger</td>
                  <td>
                    {lang === "ko"
                      ? "스와치 팝오버 트리거 + 텍스트 입력 + hidden name·복사·지우기"
                      : "Form text input with swatch popover, hidden name input, copy & clear"}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>ColorArea</code>, <code>HueSlider</code>, <code>AlphaSlider</code>, <code>ColorSwatch</code>,{" "}
                    <code>SwatchGrid</code>, <code>ColorFormatInput</code>, <code>ColorWheel</code>,{" "}
                    <code>ContrastBadge</code>
                  </td>
                  <td>Primitives</td>
                  <td>{lang === "ko" ? "커스텀 피커를 직접 조립하는 빌딩 블록" : "Tree-shakeable building blocks"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <h2>{t.install.title}</h2>
          <p className="muted-note">{t.install.desc}</p>
          <pre className="code-block">
            <code>{`# Install via pnpm
pnpm add @blueheart0/color-picker-react   # or -vue / -svelte
pnpm add @blueheart0/color-picker-core    # logic only

# Or add via shadcn CLI registry
npx shadcn@latest add https://blueheart0.github.io/color-picker/r/color-picker.json

// Import once (standalone CSS, auto-bridges shadcn/ui tokens):
import "@blueheart0/color-picker-react/styles.css";`}</code>
          </pre>
        </section>

        <section id="api" className="section">
          <h2>{t.api.title}</h2>
          <div className="table-wrap">
            <table className="api-table">
              <thead>
                <tr>
                  <th scope="col">{t.api.propCol}</th>
                  <th scope="col">{t.api.typeCol}</th>
                  <th scope="col">{t.api.defaultCol}</th>
                  <th scope="col">{t.api.descCol}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>value</code> / <code>v-model</code>
                  </td>
                  <td>
                    <code>string</code>
                  </td>
                  <td>
                    <code>"#FF0000"</code>
                  </td>
                  <td>
                    {lang === "ko"
                      ? '제어 색상 값 (HEX / RGB / HSL / OKLCH / "transparent")'
                      : 'Controlled color value (HEX / RGB / HSL / OKLCH / "transparent").'}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>variant</code> (Popover / ColorInput)
                  </td>
                  <td>
                    <code>"default" | "chrome" | "compact" | "circle" | "swatches" | "slider" | "wheel"</code>
                  </td>
                  <td>
                    <code>"default"</code>
                  </td>
                  <td>{lang === "ko" ? "팝오버 내부 피커 프리셋" : "Preset rendered inside the popover."}</td>
                </tr>
                <tr>
                  <td>
                    <code>enableAlpha</code>
                  </td>
                  <td>
                    <code>boolean</code>
                  </td>
                  <td>
                    <code>false</code>
                  </td>
                  <td>
                    {lang === "ko" ? "알파 슬라이더 및 A% 숫자 입력 표시" : "Show alpha slider and A% numeric input."}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>theme</code>
                  </td>
                  <td>
                    <code>"neutral" | "ocean" | "emerald" | "amber" | "rose"</code>
                  </td>
                  <td>
                    <code>"neutral"</code>
                  </td>
                  <td>{lang === "ko" ? "내장 테두리/포커스 링 프리셋" : "Built-in border and focus-ring preset."}</td>
                </tr>
                <tr>
                  <td>
                    <code>disabled</code>
                  </td>
                  <td>
                    <code>boolean</code>
                  </td>
                  <td>
                    <code>false</code>
                  </td>
                  <td>{lang === "ko" ? "모든 인터랙션 비활성화" : "Disable all controls and pointer drag."}</td>
                </tr>
                <tr>
                  <td>
                    <code>outputFormat</code>
                  </td>
                  <td>
                    <code>"hex" | "rgb" | "hsl" | "oklch"</code>
                  </td>
                  <td>
                    <code>"hex"</code>
                  </td>
                  <td>
                    {lang === "ko"
                      ? "onChange · onChangeEnd · hidden input 출력 포맷"
                      : "Format passed to onChange / onChangeEnd / hidden input."}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>onChangeEnd</code> / <code>@change-end</code>
                  </td>
                  <td>
                    <code>(value: string, snapshot: ColorSnapshot) =&gt; void</code>
                  </td>
                  <td>
                    <code>undefined</code>
                  </td>
                  <td>
                    {lang === "ko"
                      ? "조작 완료 시점(드래그 종료·Enter·블러·스와치 클릭) 커밋 콜백"
                      : "Fires on interaction commit (pointer up, Enter, blur, preset click)."}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>locale</code> / <code>dir</code> / <code>labels</code>
                  </td>
                  <td>
                    <code>"en" | "ko" | "ja" | "zh" | "ar"</code> / <code>"ltr" | "rtl"</code> /{" "}
                    <code>Partial&lt;ColorPickerLabels&gt;</code>
                  </td>
                  <td>
                    <code>"en"</code>
                  </td>
                  <td>
                    {lang === "ko"
                      ? "내장 영/한/일/중/아랍어(자동 RTL) ARIA 라벨, 방향(dir) 제어 및 스크린 리더 색상 설명"
                      : "Built-in EN/KO/JA/ZH/AR (auto-RTL) ARIA labels, direction override & screen-reader color descriptions."}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>contrastAgainst</code>
                  </td>
                  <td>
                    <code>string</code>
                  </td>
                  <td>
                    <code>undefined</code>
                  </td>
                  <td>
                    {lang === "ko"
                      ? "지정 배경색 대비 실시간 WCAG 2.1 대비율·등급 배지 표시"
                      : "Renders real-time WCAG 2.1 ContrastBadge (AA / AAA) against background."}
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>name</code>, <code>clearable</code>, <code>copyable</code>, <code>allowEmpty</code>
                  </td>
                  <td>
                    <code>string</code> / <code>boolean</code>
                  </td>
                  <td>
                    <code>false</code>
                  </td>
                  <td>
                    {lang === "ko"
                      ? "폼 hidden input 및 ColorInput 복사·초기화·빈 값 허용 옵션"
                      : "Form hidden input & quick actions on ColorInput / ColorPicker."}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="theming" className="section">
          <h2>{t.theming.title}</h2>
          <p className="muted-note">{t.theming.desc}</p>
          <pre className="code-block">
            <code>{`:root {
  --cp-width: 16rem;
  --cp-radius: var(--radius, 0.5rem);
  --cp-bg: var(--popover, oklch(1 0 0));
  --cp-fg: var(--popover-foreground, oklch(0.145 0 0));
  --cp-border: var(--border, oklch(0.922 0 0));
  --cp-input-border: var(--input, oklch(0.922 0 0));
  --cp-ring: var(--ring, oklch(0.708 0 0));
  --cp-inset-border: rgb(0 0 0 / 0.12);
}

/* Public [data-slot] selectors:
   color-picker, chrome-color-picker, compact-color-picker,
   circle-color-picker, swatches-color-picker, slider-color-picker,
   popover-trigger, popover-content, area, sv-thumb, hue-slider,
   alpha-slider, format-bar, format-toggle, swatch-grid, swatch-item,
   shade-swatch, strip-swatch, hex-input, channels, channel-{r,g,b,h,s,l,a},
   wheel-color-picker, color-wheel, wheel-ring, wheel-thumb, color-input,
   color-input-trigger, color-input-field, color-input-copy, color-input-clear,
   contrast-badge, channel-oklch-{l,c,h} */`}</code>
          </pre>
        </section>
      </main>

      <footer className="site-footer">
        <span>{t.footer}</span>
        <span>
          <a
            href={`https://github.com/blueheart0/color-picker/blob/main/docs/${lang === "ko" ? "api.ko.md" : "api.md"}`}
          >
            {lang === "ko" ? "docs/api.ko.md" : "docs/api.md"}
          </a>{" "}
          ·{" "}
          <a
            href={`https://github.com/blueheart0/color-picker/blob/main/docs/${lang === "ko" ? "theming.ko.md" : "theming.md"}`}
          >
            {lang === "ko" ? "docs/theming.ko.md" : "docs/theming.md"}
          </a>
        </span>
      </footer>
    </div>
  );
}
