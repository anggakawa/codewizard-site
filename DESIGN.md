---
name: Codewizard
description: A two-colour studio page. Turmeric and aubergine, large type, and one swarm of particles that draws every picture.
colors:
  kunyit: "#f5b700"
  terung: "#2a0f33"
  secondary: "#4f2d2a"
  idle: "#774f20"
  rule: "#b8850f"
  agen-secondary: "#d09909"
  agen-idle: "#a87713"
  agen-rule: "#674124"
typography:
  display:
    fontFamily: "Instrument Sans, Segoe UI, sans-serif"
    fontSize: "clamp(3rem, 7.1vw, 7rem)"
    fontWeight: 600
    lineHeight: 0.93
    letterSpacing: "-0.05em"
  headline:
    fontFamily: "Instrument Sans, Segoe UI, sans-serif"
    fontSize: "clamp(2.2rem, 6vw, 3.6rem)"
    fontWeight: 600
    lineHeight: 0.93
    letterSpacing: "-0.05em"
  title:
    fontFamily: "Instrument Sans, Segoe UI, sans-serif"
    fontSize: "clamp(2.4rem, 5vw, 5.2rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.05em"
  lead:
    fontFamily: "Instrument Sans, Segoe UI, sans-serif"
    fontSize: "clamp(1.2rem, 2vw, 1.45rem)"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Instrument Sans, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  nav:
    fontFamily: "Instrument Sans, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  label:
    fontFamily: "Instrument Sans, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
rounded:
  none: "0"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.25rem"
  "6": "1.5rem"
  "7": "2rem"
  "8": "2.5rem"
  "9": "3rem"
  "10": "4rem"
  sheet-x: "clamp(1.25rem, 4vw, 3.5rem)"
  section: "clamp(4rem, 8vw, 6.5rem)"
  text: "1rem"
  action: "2rem"
  action-phone: "1.25rem"
  pair: "2rem"
  pair-phone: "1.5rem"
  stage: "2rem"
  stage-phone: "1.25rem"
  column: "3rem"
  row: "4rem"
  row-phone: "3rem"
components:
  button:
    backgroundColor: "{colors.terung}"
    textColor: "{colors.kunyit}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 1.5rem"
    height: "3.25rem"
  switch:
    backgroundColor: "{colors.kunyit}"
    textColor: "{colors.terung}"
    typography: "{typography.nav}"
    rounded: "{rounded.none}"
    padding: "0 1rem"
    height: "2.75rem"
  switch-on:
    backgroundColor: "{colors.terung}"
    textColor: "{colors.kunyit}"
  link:
    textColor: "{colors.terung}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0"
  index-name:
    textColor: "{colors.idle}"
    typography: "{typography.title}"
    padding: "0"
  index-name-current:
    textColor: "{colors.terung}"
  command:
    textColor: "{colors.terung}"
    typography: "{typography.nav}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1rem"
---

# Design System: Codewizard

## Overview

**Creative North Star: "One swarm, two readers"**

Codewizard makes software for people and for AI agents, and the page shows it instead of claiming it. A switch in the header, Manusia / Agen, turns the whole page over: turmeric paper with aubergine ink becomes aubergine paper with turmeric ink, the emblem's waves go from smooth to stepped, and each product says how an agent connects to it.

One set of particles draws every picture. In the hero it is the emblem, a circle of Sasirangan waves. As the page scrolls it lets go and gathers again as candles, a trading-floor ticker, two terminals, and a memory graph.

**Key Characteristics:**

- Two colours, named after what they look like: kunyit (turmeric) and terung (aubergine)
- One swarm, one canvas, one picture at a time
- Very large type, one family, two weights
- Square corners, no shadows, no gradients
- One screen for all products, changed by scrolling, pointing, tapping, or the keyboard
- Bahasa Indonesia throughout

## Colors

| Token | Manusia | Agen | Use |
|---|---|---|---|
| `--color-paper` | `#f5b700` kunyit | `#2a0f33` terung | The field, everywhere |
| `--color-ink` | `#2a0f33` terung | `#f5b700` kunyit | Type, particles, filled button, control borders |
| `--color-secondary` | 82% ink, about `#4f2d2a` | about `#d09909` | Lead sentence, spec labels, addresses, footer |
| `--color-idle` | 62% ink, about `#774f20` | about `#a87713` | Product names that are not showing. Large type only |
| `--color-rule` | 30% ink, about `#b8850f` | about `#674124` | Hairlines |

The three tints are mixed from ink and paper with `color-mix`, so they follow the switch without a second set of values. The canvas reads its ink from the computed `color`.

Contrast on paper: ink 9.6:1 both ways, secondary at least 6.7:1, idle at least 3.9:1.

### Named Rules

**The Two Colour Rule.** Kunyit and terung, and mixes of the two. A third hue needs the owner's decision.

**The Swap Rule.** The agent view swaps paper and ink. It never gets colours of its own.

## Typography

Instrument Sans does every job, at 400 and 600.

- **Display:** The hero sentence, “Manusia dan AI, satu gelombang.” The poetry stays here; the lead under it says plainly what the studio makes.
- **Headline:** The 404 title.
- **Title:** Product names. On a phone `min(2.1rem, 9vw)`, so the longest name stays on one line.
- **Lead:** The sentence under a headline.
- **Body:** Descriptions, actions. In the stage on a phone, 16px.
- **Nav:** The switch, commands, copy buttons.
- **Label:** Spec labels, addresses, the footer.

### Named Rules

**The One Face Rule.** No serif, and no monospace, not even for a command.

## Layout

Everything starts and ends on `--space-gutter`: `--space-sheet-x`, or the inset that centres the `--size-sheet` measure of 76rem.

- **Hero:** one screen. Words left, emblem right. On a phone the emblem sits above the words.
- **Stage:** one screen that stays put. Names left, picture right, and under them the words on the left with specs and link on the right. On a phone: picture, names, words. Each product gets 60% of a screen of scrolling.
- **Plain list:** the same products stacked under hairlines. It is what shows without JavaScript, and whenever the stage would not fit (a short window, or strong zoom). `site.js` measures this, so nothing is ever cut off.
- **Footer:** one copyright line.

### Spacing roles

`--space-1` to `--space-10` are the steps. A component uses a role where one exists, so the same relationship always has the same distance.

| Token | Wide | Phone | The gap between |
|---|---|---|---|
| `--space-text` | 1rem | 1rem | A name and its description |
| `--space-action` | 2rem | 1.25rem | Text and the action that follows |
| `--space-pair` | 2rem | 1.5rem | Two actions, or two specs, side by side |
| `--space-stage` | 2rem | 1.25rem | The parts of the stage |
| `--space-column` | 3rem | one column | Left column and right column |
| `--space-row` | 4rem | 3rem | A divider and its content, in the plain list |

The phone breakpoint is 720px. Phones shorter than 700px get a smaller title (`min(1.75rem, 8vw)`), 15px stage text, and `--space-stage` of 0.75rem.

**The Closer Together Rule.** Things that belong together sit closer than things that don't.

**The Even Ends Rule.** The plain list starts and ends with `--space-section`. The last row's own padding counts toward it.

## Borders

| Token | Value | Use |
|---|---|---|
| `--border-control` | 1px ink | The switch |
| `--border-hairline` | 1px rule | Command box, plain list, footer |
| `--border-focus` | 2px `currentColor` | Keyboard focus, everywhere |

**The Edge Rule.** The footer line crosses the full window. Lines inside the content are only as wide as the content.

## Elevation & Depth

None. No shadows and no blur.

## Shapes

`--radius-none` is `0`. Particles are squares. The one round thing is the emblem, and the circle that opens the other colour.

## Components

### Switch (Manusia / Agen)

Two buttons in one ink border, each `--size-tap` tall, with `aria-pressed`. The chosen half is filled with ink. Pressing the other half opens the swapped page as a circle from that button (760ms, View Transitions). Browsers without it, and reduced motion, change at once. The page always opens as Manusia.

### Filled button

One per page: “Salin untuk agen Anda”. Ink fill, paper text, `--size-button` tall. It copies a prompt that points an agent to `llms.txt`. The label becomes “Tersalin”, or “Gagal” if the browser refuses, for 1.8s, and a status line says it to screen readers.

### Links

The action text (`.buka-aksi`) is semibold with a hairline underline. Hover shifts it by `--shift-nudge` and redraws the line. The address under a product link is plain text.

**The One Underline Rule.** One link, one underline.

### Product index

Product names as buttons, at title size. The one showing is ink and 0.12em to the right, the others are idle. A mouse previews by pointing. A click, a tap, or keyboard focus scrolls to that product.

### Product words

Description, two specs, link. In the agent view the description becomes one sentence on what an agent can do, and a command to copy when there is one. A product without agent features says so. All products share one grid cell, so nothing jumps.

### The swarm

`swarm.js`, one canvas that stays with the window behind the hero and the stage. 9,500 square particles, 4,200 on a phone.

- **Emblem:** a circle and thirteen wave lines, leaning, after the Sasirangan *gigi haruan* motif. Neighbours share their swell so they nest and do not cross. Rounded peaks travel along them. In the agent view the same waves are sampled into square steps.
- **Candles (Chartwizard):** rising hollow, falling solid. The tape slides left at about one candle every two seconds, and the newest one stretches out from its open and wavers until it closes.
- **Ticker (Running Trade Radar):** a trading-floor board. Rows of lamps in a 5 by 7 letter grid run left at slightly different speeds: a code, a price, a triangle up or down, the change. Four rows, three on a phone. Added at the owner's request, 2026-12-28.
- **Terminals (zchat):** two panes marked by corners, words as bars. Every 3.2s a message is typed on one side, crosses in pieces, and settles into the same words on the other. Your own words are solid, the other person's hollow.
- **Memory graph (Brain):** hexagons are topics, small shapes are memories. They drift a little, and every 3.6s a recall runs out from one topic: links thicken and shapes swell as it passes.
- **Two small secrets:** MAKP and MYNA, codes the owner asked for, run past on the ticker like any other. Three taps on the emblem turn it into two haruan, the snakehead fish its waves are named after, for a little over twenty seconds. The one in smooth lines is the human, the one in pixels is the AI, and their swim is a story in three parts: they circle out of step, the AI stiff and jerky; the human leads the way around the page while the AI follows and picks up the rhythm; then they circle as one wave and become the emblem again. The AI stays in pixels to the end, because it learns the rhythm and not the shape. On the way both shrink to fit the margins so the words stay readable, and side by side only where there is room under the words. Asked for by the owner. Added 2026-12-28. Never hint at either on the page.
- **No picture set:** the emblem again.

Particles spring to their places, with a cross-wind while they travel, and move aside for a mouse. Once in place they ride along with their picture, so it stays sharp while it moves or scrolls. All of it is seeded. Codes and prices are invented: never use a real ticker, price, or name.

The loop stops when the tab is hidden and when the canvas is off screen. Pixel ratio is capped at 2. Reduced motion draws each picture in place, once, without a loop.

### Motion

The swarm is the only thing that moves on its own, one picture at a time. Text is there from the first paint. Everything else that moves answers something the visitor did.

### Logo and icons

`brand/emblem.svg` is the master, `brand/icon.svg` the six-line icon for 16–127px, both terung on no background. The favicons are the icon on kunyit. `og.png` is built from `brand/og.html`. The header keeps the text wordmark.

## Do's and Don'ts

### Do:

- **Do** add a product in `products.js` and mirror the article in `index.html`, agent sentence included.
- **Do** check any agent claim or command against the product before writing it.
- **Do** use a spacing role for a gap, and add a role before typing a raw value twice.
- **Do** check both views, Manusia and Agen, for every change.

### Don't:

- **Don't** add a third colour, a gradient, a glow, or a shadow.
- **Don't** add a second canvas or a second moving picture beside the swarm.
- **Don't** put body text in the idle colour.
- **Don't** hide words behind the animation or behind a failed script.
- **Don't** invent products, prices, or screenshots.
- **Don't** imply this studio is CODE WIZARD INC or Code Wiz.
