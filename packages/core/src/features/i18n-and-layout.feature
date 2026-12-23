Feature: Localization, color descriptions, palettes, popover layout, and extras
  EN/KO/JA/ZH/AR (RTL) label resolution, screen-reader color descriptions, slider swatches, popover collision flipping, and EyeDropper/recents helpers.

  Scenario: Resolving EN, KO, JA, ZH, and AR labels with RTL direction and custom overrides
    When resolving labels for English, Korean, Japanese, Chinese, Arabic, unknown fallback, and partial overrides
    Then localized labels, locale directions, and formatter helpers match the selected locale

  Scenario: Describing colors for screen readers across achromatic, chromatic, modifier, and alpha cases
    When describing black, white, grays, chromatic modifiers, and translucent colors across all supported locales
    Then describeColor returns accurate human-readable strings for all locales

  Scenario: Computing popover placement with side flipping, alignment, and viewport clamping
    When computing popover positions across bottom, top, center, end, and cramped viewports
    Then computePopoverPosition flips sides when space is tight and clamps coordinates inside padding

  Scenario: Generating palettes, managing recent colors, and handling EyeDropper availability
    When generating slider swatches and updating recent color lists
    Then swatches wrap negative hues and pushRecentColor deduplicates and caps entries
    When invoking EyeDropper when unsupported, resolved, and aborted
    Then EyeDropper helpers report support accurately and return the picked hex or null
