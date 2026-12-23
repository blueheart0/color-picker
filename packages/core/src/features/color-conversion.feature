Feature: Color conversion, parsing, formatting, and WCAG contrast
  Core color space conversion, CSS color string parsing/formatting, and WCAG 2.1 contrast calculation contracts.

  Scenario: Parsing HEX, RGB, HSL, OKLCH, and transparent color strings
    When parsing valid CSS color strings across HEX, RGB, HSL, OKLCH, and transparent formats
    Then each parsed RGBA result matches its expected channels and alpha
    When parsing invalid color strings
    Then parseColor returns null

  Scenario: Converting across HSV, RGB, HSL, and OKLCH spaces preserves fidelity and hue hints
    When converting HSV colors across all six hue sectors including negative angles
    Then hsvToRgb and rgbToHsv round-trip accurately
    And rgbToHsv preserves the hue hint on achromatic colors
    When converting between HSV and HSL including black and white endpoints
    Then hsvToHsl and hslToHsv round-trip accurately
    When converting between RGB and OKLCH including achromatic hue hints and out-of-gamut clamping
    Then rgbToOklch and oklchToRgb remain within sRGB tolerance

  Scenario: Formatting HEX, RGB, HSL, and OKLCH strings respects alpha and clamping
    When formatting opaque and translucent colors in HEX, RGB, HSL, and OKLCH
    Then opaque outputs omit alpha and translucent outputs include rounded alpha
    And clamp guards NaN, Infinity, and out-of-range numbers

  Scenario: Computing WCAG 2.1 luminance, contrast ratio, compliance levels, and readable foregrounds
    When evaluating WCAG contrast reports across AAA, AA, AA Large, Fail, and invalid inputs
    Then each report exposes the expected ratio, level, and pass flags
    When choosing a readable foreground color with getContrastColor
    Then light backgrounds return black, dark or vibrant mid-tone backgrounds return white, and invalid inputs default to white
    When comparing colors with isSameColor
    Then RGB equality ignores format differences while checkAlpha enforces alpha equality and invalid inputs compare case-insensitively
