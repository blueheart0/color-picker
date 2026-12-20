import { clamp, type Hsva } from "./convert";

export type ColorPickerLocale = "en" | "ko";

export interface ColorPickerLabels {
  colorArea: string;
  hueSlider: string;
  alphaSlider: string;
  colorWheel: string;
  eyedropper: string;
  formatToggle: string;
  copyColor: string;
  copied: string;
  clearColor: string;
  openPicker: string;
  emptyColor: string;
  contrastLabel: string;
  colorPicker: string;
  recentColors: string;
  colorSwatches: string;
  hexValue: string;
  formatValue: (format: string) => string;
  selectColor: (hex: string) => string;
}

const EN_LABELS: ColorPickerLabels = {
  colorArea: "Saturation and brightness",
  hueSlider: "Hue",
  alphaSlider: "Opacity",
  colorWheel: "Hue wheel",
  eyedropper: "Pick color from screen",
  formatToggle: "Cycle color format",
  copyColor: "Copy color",
  copied: "Copied",
  clearColor: "Clear color",
  openPicker: "Open color picker",
  emptyColor: "No color selected",
  contrastLabel: "Contrast",
  colorPicker: "Color picker",
  recentColors: "Recent colors",
  colorSwatches: "Color swatches",
  hexValue: "Hex color value",
  formatValue: (format) => `${format.toUpperCase()} color value`,
  selectColor: (hex) => `Select ${hex}`,
};

const KO_LABELS: ColorPickerLabels = {
  colorArea: "채도 및 명도",
  hueSlider: "색상",
  alphaSlider: "투명도",
  colorWheel: "색상환",
  eyedropper: "화면에서 색상 추출",
  formatToggle: "색상 형식 전환",
  copyColor: "색상 복사",
  copied: "복사됨",
  clearColor: "색상 지우기",
  openPicker: "색상 선택기 열기",
  emptyColor: "선택된 색상 없음",
  contrastLabel: "대비",
  colorPicker: "색상 선택기",
  recentColors: "최근 색상",
  colorSwatches: "색상 팔레트",
  hexValue: "HEX 색상 값",
  formatValue: (format) => `${format.toUpperCase()} 색상 값`,
  selectColor: (hex) => `${hex} 선택`,
};

export function getLabels(locale: ColorPickerLocale = "en", overrides?: Partial<ColorPickerLabels>): ColorPickerLabels {
  const base = locale === "ko" ? KO_LABELS : EN_LABELS;
  return overrides ? { ...base, ...overrides } : base;
}

const EN_HUES: readonly string[] = [
  "red",
  "orange",
  "yellow",
  "yellow-green",
  "green",
  "teal",
  "cyan",
  "sky blue",
  "blue",
  "purple",
  "magenta",
  "rose",
];

const KO_HUES: readonly string[] = [
  "빨강",
  "주황",
  "노랑",
  "연두",
  "초록",
  "청록",
  "시안",
  "하늘",
  "파랑",
  "보라",
  "자홍",
  "로즈",
];

/** Returns a concise human-readable description of an HSVA color for screen readers (`aria-valuetext`). */
export function describeColor(hsva: Hsva, locale: ColorPickerLocale = "en"): string {
  const s = clamp(hsva.s, 0, 1);
  const v = clamp(hsva.v, 0, 1);
  const a = clamp(hsva.a, 0, 1);
  const l = v * (1 - s / 2);
  const alphaSuffix =
    a < 1 ? (locale === "ko" ? `, 투명도 ${Math.round(a * 100)}%` : `, ${Math.round(a * 100)}% opacity`) : "";

  if (v < 0.08) return (locale === "ko" ? "검정" : "black") + alphaSuffix;
  if (s < 0.08) {
    if (v > 0.92) return (locale === "ko" ? "흰색" : "white") + alphaSuffix;
    const tone =
      v > 0.7
        ? locale === "ko"
          ? "밝은 회색"
          : "light gray"
        : v < 0.35
          ? locale === "ko"
            ? "어두운 회색"
            : "dark gray"
          : locale === "ko"
            ? "회색"
            : "gray";
    return tone + alphaSuffix;
  }

  const normalizedHue = ((hsva.h % 360) + 360) % 360;
  const band = Math.round(normalizedHue / 30) % 12;
  const hueName = locale === "ko" ? KO_HUES[band] : EN_HUES[band];

  const mods: string[] = [];
  if (l < 0.32) mods.push(locale === "ko" ? "어두운" : "dark");
  else if (l > 0.72) mods.push(locale === "ko" ? "밝은" : "light");

  if (s < 0.38) mods.push(locale === "ko" ? "연한" : "muted");
  else if (s > 0.8 && l >= 0.32 && l <= 0.68) mods.push(locale === "ko" ? "선명한" : "vibrant");

  const label = mods.length > 0 ? `${mods.join(" ")} ${hueName}` : hueName;
  return label + alphaSuffix;
}
