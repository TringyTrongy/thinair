---
name: Thin Air
description: "A sports-day poster where draining the air changes the sky and how far the ball goes."
colors:
  sky: "#56b8f5"
  sky-mid: "#2468a6"
  sky-vacuum: "#060912"
  ground: "#a8321a"
  ground-deep: "#7c1f0d"
  chalk: "#ffffff"
  yellow: "#ffd321"
  yellow-hover: "#ffe37a"
  flag-red: "#e4002b"
  ink: "#000000"
  court-green: "#0b6b3f"
  night: "#14110f"
typography:
  display:
    fontFamily: "Dela, sans-serif"
    fontSize: "min(21.5vw, 27svh, 15rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Dela, sans-serif"
    fontSize: "clamp(2rem, 5.4vw, 4.75rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Dela, sans-serif"
    fontSize: "clamp(1.375rem, 2.7vw, 2.375rem)"
    fontWeight: 400
    lineHeight: 1.1
  control:
    fontFamily: "Dela, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1
  lead:
    fontFamily: "Onest, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 450
    lineHeight: 1.55
  body:
    fontFamily: "Onest, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 450
    lineHeight: 1.55
  label:
    fontFamily: "Onest, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 750
    lineHeight: "21px"
rounded:
  md: "6px"
  lg: "8px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "12px"
  lg: "24px"
  xl: "48px"
components:
  button-go:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 22px"
    height: "52px"
  button-go-hover:
    backgroundColor: "{colors.yellow-hover}"
  chip:
    textColor: "{colors.chalk}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.ink}"
  slider-thumb:
    backgroundColor: "{colors.yellow}"
    size: "36px"
  lane-flag:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    height: "21px"
---

# Design System: Thin Air

## Overview
**Creative North Star: "The Sports-Day Poster"**

The page is a school sports-day poster made of flat cut shapes: one large sky, a band of red earth, white ground lines, a small player, a flag where the ball lands, and heavy rounded lettering. The first screen is a single scene with a sentence written across the sky and the controls sitting on the ground.

The sky is also the reading of the main control. Draining the air darkens the sky from blue to near black, brings out stars, and zooms the camera out until landmarks appear for scale. Below the stage, each section is a full-width flat colour field. This is not a chart with sliders: the scene is the chart.

**Key Characteristics:**
- Flat solid fills, hard edges, no shadows.
- One huge distance numeral inside a plain sentence.
- Dela Gothic One for lettering, Onest for reading.
- Yellow marks what you can operate or what was measured out.
- Colour changes with the world and the air.

## Colors
Saturated poster colours on large areas, with white chalk and one yellow.

### Primary
- **Sports-Day Sky** (#56b8f5): the sky with all the air, and the browser theme colour.
- **Thinning Sky** (#2468a6): the sky at half slider.
- **No-Air Black** (#060912): the sky with no air.
- **Red Earth** (#a8321a): the ground on Earth and the page background for the court section.

### Secondary
- **Control Yellow** (#ffd321): main button, slider thumb, lane flags, field length on the stage, strobe shuttles, live sentence, focus outline, selection.
- **Pale Yellow** (#ffe37a): main button hover.

### Tertiary
- **Landing Flag Red** (#e4002b): the flag planted on the stage.
- **Court Green** (#0b6b3f): the field behind the strobe drawing.

### Neutral
- **Lime Chalk** (#ffffff): ground line, distance ticks, lane fields, text on dark fields.
- **Black** (#000000): text and drawing on a light sky, flag poles, slider thumb ring.
- **Notes Black** (#14110f): the closing section.
- **Dark Earth** (#7c1f0d): scrollbar track.

Other worlds repaint the sky and ground from script: Mars rgb(222,160,110) over rgb(150,62,30), Titan rgb(226,142,32) over rgb(104,58,14), and the Moon a black sky over rgb(92,95,101).

### Named Rules
**The Sky Reads The Air Rule.** On Earth and its places the sky colour is computed from the air fraction; it is never set for decoration.

**The Computed Ink Rule.** Text and drawing on the sky are black or white according to the sky's luminance, not a fixed colour.

## Typography
**Display Font:** Dela Gothic One, self-hosted as Dela (with sans-serif)
**Body Font:** Onest, self-hosted variable (with sans-serif)

Dela is wide, heavy and round, like painted poster lettering. Onest keeps the explanations and controls plain.

### Hierarchy
- **Display** (Dela 400, min(21.5vw, 27svh, 15rem), 0.98, -0.03em, no wrap): the distance.
- **Headline** (Dela 400, clamp(2rem, 5.4vw, 4.75rem), 1.02, -0.02em, max 17ch, balanced): section headings; the last section uses clamp(1.75rem, 3.4vw, 2.75rem).
- **Title** (Dela 400, clamp(1.375rem, 2.7vw, 2.375rem), 1.1): the sentence around the distance.
- **Control** (Dela 400, 1.125rem): main button; the 'Air' label is 1.5rem.
- **Lead** (Onest 450, 1.1875rem, max 64ch): section paragraphs.
- **Body** (Onest 450, 1.0625rem, 1.55).
- **Label** (Onest 700 to 750, 14px to 16px): ticks, landmark names, flags, lane names.

### Named Rules
**The Painted Lettering Rule.** Dela carries headlines, the distance, the Air label, the main button and the stage flag. Running text is Onest.

## Layout
The stage is one screen high (100svh, between 620px and 1100px). The sentence sits at the upper left; the control deck is pinned to the bottom with 12px between its rows: air slider, main button with world chips, then ball chips. The ground line is placed 58px above the deck and the camera scales the scene to fit the shot, its field and its height.

Sections below are full-bleed colour fields with clamp(56px, 9vw, 120px) vertical and clamp(16px, 4vw, 56px) side padding. The lane chart has an 8.5em name column and 46px rows. The notes section uses two columns up to 1120px.

At 760px and below the notes become one column, the air readout drops under the slider, the main button spans the width, and the chip rows scroll sideways with a fading right edge.

## Elevation & Depth
No shadows anywhere. Depth comes from flat shapes laid over each other: landmarks are drawn in the ink colour at 24% opacity behind the flight, and sections are separated by their fill colour alone.

### Named Rules
**The Cut Paper Rule.** Every shape is a solid fill or a solid stroke. No shadows and no blur.

## Shapes
Controls have 6px corners, the slider track 8px, and the thumb is a circle. Flags are swallow-tailed pennants on 3px poles, notched on the trailing edge. Ground lines and lane rules are straight and square-ended. The player is built from thick round-capped strokes and a circle head, drawn 1.75 m tall to scale.

## Components
### Buttons
- **Main:** Control Yellow, black Dela lettering, 52px high, at least 13.5em wide, full width on phones. Hover is Pale Yellow; press moves down 2px. Its label says what it will do next.

### Chips
World and ball choices: no fill and a transparent 2px border, weight 650, 44px high. Hover adds a 20% black wash. The selected chip is solid white with black text.

### Air slider
The signature control. A 14px track with a white 2px edge, filled with a gradient from No-Air Black through Thinning Sky to Sports-Day Sky, and a 36px yellow thumb with a 3px black ring (30px in Firefox, 10px track). The position is the cube root of the air fraction, which spreads out the low end.

### Flags
The stage flag is red with white Dela lettering and flips to the left near the edge. Lane flags are yellow with black labels and flip past 80% of the lane.

### Lane chart
One row per sport on a shared ruler: name, white bar for the field length, flag where the ball lands, 2px translucent white rules between rows.

### Focus
3px Control Yellow outline, 3px offset.

## Do's and Don'ts
### Do:
- **Do** keep the stage as one scene, with controls on the ground.
- **Do** draw everything on the stage to one scale, including landmarks and the player.
- **Do** keep chips and the slider at least 44px high.
- **Do** honour reduced motion: no flight animation, no camera easing, no transitions.

### Don't:
- **Don't** add shadows, glows or glass effects.
- **Don't** put the controls or readouts in floating cards over the sky.
- **Don't** set running text in Dela.
- **Don't** fix the sky text colour; it follows luminance.
