import { clamp, type Hsva } from "./convert";

export type ColorPickerLocale = "en" | "ko" | "ja" | "zh" | "ar";
export type ColorPickerDirection = "ltr" | "rtl";

/** Returns the default text direction (`"rtl"` for Arabic, `"ltr"` otherwise) for a built-in locale. */
export function getLocaleDirection(locale: ColorPickerLocale = "en"): ColorPickerDirection {
  return locale === "ar" ? "rtl" : "ltr";
}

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
  red: string;
  green: string;
  blue: string;
  alphaPercentage: string;
  hueChannel: string;
  saturationPercentage: string;
  lightnessPercentage: string;
  oklchLightnessPercentage: string;
  oklchChroma: string;
  oklchHue: string;
  formatValue: (format: string) => string;
  selectColor: (hex: string) => string;
  describeColor: (hsva: Hsva) => string;
}

interface ColorWords {
  black: string;
  white: string;
  lightGray: string;
  darkGray: string;
  gray: string;
  dark: string;
  light: string;
  muted: string;
  vibrant: string;
  joiner: string;
  modifiersAfter?: boolean;
  alpha: (pct: number) => string;
  hues: readonly string[];
}

const COLOR_WORDS: Record<ColorPickerLocale, ColorWords> = {
  en: {
    black: "black",
    white: "white",
    lightGray: "light gray",
    darkGray: "dark gray",
    gray: "gray",
    dark: "dark",
    light: "light",
    muted: "muted",
    vibrant: "vibrant",
    joiner: " ",
    alpha: (pct) => `, ${pct}% opacity`,
    hues: [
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
    ],
  },
  ko: {
    black: "검정",
    white: "흰색",
    lightGray: "밝은 회색",
    darkGray: "어두운 회색",
    gray: "회색",
    dark: "어두운",
    light: "밝은",
    muted: "연한",
    vibrant: "선명한",
    joiner: " ",
    alpha: (pct) => `, 투명도 ${pct}%`,
    hues: ["빨강", "주황", "노랑", "연두", "초록", "청록", "시안", "하늘", "파랑", "보라", "자홍", "로즈"],
  },
  ja: {
    black: "黒",
    white: "白",
    lightGray: "明るいグレー",
    darkGray: "暗いグレー",
    gray: "グレー",
    dark: "暗い",
    light: "明るい",
    muted: "淡い",
    vibrant: "鮮やかな",
    joiner: "",
    alpha: (pct) => `、不透明度${pct}%`,
    hues: ["赤", "オレンジ", "黄", "黄緑", "緑", "青緑", "シアン", "空色", "青", "紫", "マゼンタ", "ローズ"],
  },
  zh: {
    black: "黑色",
    white: "白色",
    lightGray: "浅灰",
    darkGray: "深灰",
    gray: "灰色",
    dark: "深",
    light: "浅",
    muted: "柔和",
    vibrant: "鲜艳",
    joiner: "",
    alpha: (pct) => `，不透明度 ${pct}%`,
    hues: ["红色", "橙色", "黄色", "黄绿色", "绿色", "青绿色", "青色", "天蓝色", "蓝色", "紫色", "洋红色", "玫红色"],
  },
  ar: {
    black: "أسود",
    white: "أبيض",
    lightGray: "رمادي فاتح",
    darkGray: "رمادي داكن",
    gray: "رمادي",
    dark: "داكن",
    light: "فاتح",
    muted: "باهت",
    vibrant: "زاهٍ",
    joiner: " ",
    modifiersAfter: true,
    alpha: (pct) => `، شفافية ${pct}%`,
    hues: [
      "أحمر",
      "برتقالي",
      "أصفر",
      "أخضر مصفر",
      "أخضر",
      "أزرق مخضر",
      "سماوي",
      "أزرق سماوي",
      "أزرق",
      "بنفسجي",
      "أرجواني",
      "وردي",
    ],
  },
};

/** Returns a concise human-readable description of an HSVA color for screen readers (`aria-valuetext`). */
export function describeColor(hsva: Hsva, locale: ColorPickerLocale = "en"): string {
  const words = COLOR_WORDS[locale] ?? COLOR_WORDS.en;
  const s = clamp(hsva.s, 0, 1);
  const v = clamp(hsva.v, 0, 1);
  const a = clamp(hsva.a, 0, 1);
  const l = v * (1 - s / 2);
  const alphaSuffix = a < 1 ? words.alpha(Math.round(a * 100)) : "";

  if (v < 0.08) return words.black + alphaSuffix;
  if (s < 0.08) {
    if (v > 0.92) return words.white + alphaSuffix;
    const tone = v > 0.7 ? words.lightGray : v < 0.35 ? words.darkGray : words.gray;
    return tone + alphaSuffix;
  }

  const normalizedHue = ((hsva.h % 360) + 360) % 360;
  const band = Math.round(normalizedHue / 30) % 12;
  const hueName = words.hues[band];

  const mods: string[] = [];
  if (l < 0.32) mods.push(words.dark);
  else if (l > 0.72) mods.push(words.light);

  if (s < 0.38) mods.push(words.muted);
  else if (s > 0.8 && l >= 0.32 && l <= 0.68) mods.push(words.vibrant);

  const label =
    mods.length > 0
      ? words.modifiersAfter
        ? `${hueName}${words.joiner}${mods.join(words.joiner)}`
        : `${mods.join(words.joiner)}${words.joiner}${hueName}`
      : hueName;
  return label + alphaSuffix;
}

const LABELS: Record<ColorPickerLocale, ColorPickerLabels> = {
  en: {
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
    red: "Red",
    green: "Green",
    blue: "Blue",
    alphaPercentage: "Alpha percentage",
    hueChannel: "Hue",
    saturationPercentage: "Saturation percentage",
    lightnessPercentage: "Lightness percentage",
    oklchLightnessPercentage: "OKLCH lightness percentage",
    oklchChroma: "OKLCH chroma",
    oklchHue: "OKLCH hue",
    formatValue: (format) => `${format.toUpperCase()} color value`,
    selectColor: (hex) => `Select ${hex}`,
    describeColor: (hsva) => describeColor(hsva, "en"),
  },
  ko: {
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
    red: "빨강",
    green: "초록",
    blue: "파랑",
    alphaPercentage: "투명도 백분율",
    hueChannel: "색상",
    saturationPercentage: "채도 백분율",
    lightnessPercentage: "명도 백분율",
    oklchLightnessPercentage: "OKLCH 명도 백분율",
    oklchChroma: "OKLCH 채도",
    oklchHue: "OKLCH 색상",
    formatValue: (format) => `${format.toUpperCase()} 색상 값`,
    selectColor: (hex) => `${hex} 선택`,
    describeColor: (hsva) => describeColor(hsva, "ko"),
  },
  ja: {
    colorArea: "彩度と明度",
    hueSlider: "色相",
    alphaSlider: "不透明度",
    colorWheel: "色相環",
    eyedropper: "画面から色を抽出",
    formatToggle: "カラー形式を切り替え",
    copyColor: "色をコピー",
    copied: "コピーしました",
    clearColor: "色をクリア",
    openPicker: "カラーピッカーを開く",
    emptyColor: "色が選択されていません",
    contrastLabel: "コントラスト",
    colorPicker: "カラーピッカー",
    recentColors: "最近使った色",
    colorSwatches: "カラースウォッチ",
    hexValue: "HEXカラー値",
    red: "赤",
    green: "緑",
    blue: "青",
    alphaPercentage: "不透明度（%）",
    hueChannel: "色相",
    saturationPercentage: "彩度（%）",
    lightnessPercentage: "輝度（%）",
    oklchLightnessPercentage: "OKLCH明度（%）",
    oklchChroma: "OKLCH彩度",
    oklchHue: "OKLCH色相",
    formatValue: (format) => `${format.toUpperCase()}カラー値`,
    selectColor: (hex) => `${hex}を選択`,
    describeColor: (hsva) => describeColor(hsva, "ja"),
  },
  zh: {
    colorArea: "饱和度与明度",
    hueSlider: "色相",
    alphaSlider: "不透明度",
    colorWheel: "色相环",
    eyedropper: "从屏幕取色",
    formatToggle: "切换颜色格式",
    copyColor: "复制颜色",
    copied: "已复制",
    clearColor: "清除颜色",
    openPicker: "打开颜色选择器",
    emptyColor: "未选择颜色",
    contrastLabel: "对比度",
    colorPicker: "颜色选择器",
    recentColors: "最近使用的颜色",
    colorSwatches: "色板",
    hexValue: "HEX 颜色值",
    red: "红",
    green: "绿",
    blue: "蓝",
    alphaPercentage: "不透明度百分比",
    hueChannel: "色相",
    saturationPercentage: "饱和度百分比",
    lightnessPercentage: "亮度百分比",
    oklchLightnessPercentage: "OKLCH 亮度百分比",
    oklchChroma: "OKLCH 色度",
    oklchHue: "OKLCH 色相",
    formatValue: (format) => `${format.toUpperCase()} 颜色值`,
    selectColor: (hex) => `选择 ${hex}`,
    describeColor: (hsva) => describeColor(hsva, "zh"),
  },
  ar: {
    colorArea: "التشبع والسطوع",
    hueSlider: "درجة اللون",
    alphaSlider: "الشفافية",
    colorWheel: "عجلة الألوان",
    eyedropper: "التقاط لون من الشاشة",
    formatToggle: "تبديل صيغة اللون",
    copyColor: "نسخ اللون",
    copied: "تم النسخ",
    clearColor: "مسح اللون",
    openPicker: "فتح منتقي الألوان",
    emptyColor: "لم يتم اختيار لون",
    contrastLabel: "التباين",
    colorPicker: "منتقي الألوان",
    recentColors: "الألوان الأخيرة",
    colorSwatches: "عينات الألوان",
    hexValue: "قيمة اللون HEX",
    red: "أحمر",
    green: "أخضر",
    blue: "أزرق",
    alphaPercentage: "نسبة الشفافية",
    hueChannel: "درجة اللون",
    saturationPercentage: "نسبة التشبع",
    lightnessPercentage: "نسبة الإضاءة",
    oklchLightnessPercentage: "نسبة إضاءة OKLCH",
    oklchChroma: "تشبع OKLCH",
    oklchHue: "درجة لون OKLCH",
    formatValue: (format) => `قيمة اللون ${format.toUpperCase()}`,
    selectColor: (hex) => `اختيار ${hex}`,
    describeColor: (hsva) => describeColor(hsva, "ar"),
  },
};

export function getLabels(locale: ColorPickerLocale = "en", overrides?: Partial<ColorPickerLabels>): ColorPickerLabels {
  const base = LABELS[locale] ?? LABELS.en;
  return overrides ? { ...base, ...overrides } : base;
}
