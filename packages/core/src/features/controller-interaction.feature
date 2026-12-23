Feature: ColorController state and pointer/keyboard interactions
  Stateful ColorController updates, snapshot formatting, SV area, wheel geometry, and keyboard stepping contracts.

  Scenario: ColorController initializes safely and manages subscriptions
    When creating a controller with default, valid, and invalid initial strings
    Then default and invalid inputs fall back to red while valid inputs initialize cleanly
    When subscribing, updating valid and invalid colors, and unsubscribing
    Then subscribers receive initial and valid updates only and stop receiving updates after unsubscribing

  Scenario: ColorController channel setters clamp inputs, preserve hue, and guard NaN values
    Given a controller initialized to "#336699"
    When updating SV, hue, alpha, RGB, HSL, and OKLCH including non-finite values
    Then each setter preserves valid untouched channels and formats snapshots across all output formats

  Scenario: Pointer and keyboard helpers control the 2D saturation-value area
    When mapping pointer coordinates to SV including boundaries and zero-sized rectangles
    Then pointToSV clamps saturation and value safely
    When stepping SV via all supported keyboard keys with and without Shift
    Then stepSVFromKey returns clamped SV steps and null for unsupported keys

  Scenario: Wheel geometry and numeric channel keyboard stepping wrap and clamp predictably
    When mapping wheel pointer angles and computing thumb coordinates
    Then pointToWheelHue places 0 degrees at 12 o'clock and wheelHueThumbPosition places thumbs on the ring
    When stepping hue and numeric channels via keyboard with and without Shift
    Then stepHueFromKey wraps around 0 and 360 and stepChannelFromKey clamps to channel bounds
