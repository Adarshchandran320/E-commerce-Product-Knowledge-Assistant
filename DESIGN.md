---
name: "ShopSense Design System"
description: "Clean, minimal light-mode design system for ShopSense, an AI product knowledge assistant and electronics catalog with crisp white surfaces, soft grey cards, 12px radii, Inter typography, and an indigo accent."
---

## Overview

ShopSense is an AI-powered product knowledge assistant and electronics catalog built around clarity, technical accuracy, and source-grounded answers. The visual language is clean, minimal, and editorial: pure white backgrounds, soft neutral grey cards for product imagery and source snippets, crisp hairline borders, and a single focused indigo accent for interactive states, citations, and AI actions.

## Colors

The palette pairs a pure white canvas with neutral cool-grey card surfaces and a single **Indigo** (`#4F46E5`) primary accent. Category tiles on the catalog discovery row use six distinct editorial hues (`tile-headphones`, `tile-watches`, `tile-laptops`, `tile-speakers`, `tile-gaming`, `tile-rings`) paired with high-contrast foreground tokens.

```yaml
colors:
  primary: "#4F46E5"
  on-primary: "#FFFFFF"
  primary-container: "#EEF2FF"
  on-primary-container: "#312E81"
  secondary: "#475569"
  on-secondary: "#FFFFFF"
  secondary-container: "#F1F5F9"
  on-secondary-container: "#1E293B"
  background: "#FFFFFF"
  on-background: "#111827"
  surface: "#FFFFFF"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F8F9FA"
  surface-container: "#F3F4F6"
  surface-container-high: "#E5E7EB"
  on-surface: "#111827"
  on-surface-variant: "#6B7280"
  outline: "#9CA3AF"
  outline-variant: "#E5E7EB"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#166534"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#92400E"
  tile-headphones: "#1F2937"
  tile-watches: "#F59E0B"
  tile-laptops: "#DC2626"
  tile-speakers: "#1D4ED8"
  tile-gaming: "#E5E7EB"
  tile-rings: "#15803D"
  on-tile-dark: "#FFFFFF"
  on-tile-light: "#111827"
```

## Typography

**Inter** serves both headlines and body copy for crisp, neutral legibility across product specifications, AI answers, and dense comparison tables. **JetBrains Mono** is reserved for document page numbers, SKU codes, and inline citation indices.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.01em
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.005em
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.01em
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens target a `1280px`+ viewport with a centered `max-w-7xl` container (`24px` horizontal padding) for the catalog and product detail pages, and a full-width split-pane layout (`55%` left chat, `45%` right product panel) for the AI Assistant. All spacing follows an `8px` grid with `4px` micro-steps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal contrast (`surface` white against `surface-container-low` soft grey cards) and subtle `1px` `outline-variant` borders rather than heavy drop shadows. Sticky panels and floating inputs use a whisper-soft ambient shadow.

## Shapes

All primary cards, panels, chat bubbles, inputs, and buttons use a consistent `12px` (`rounded-md`) corner radius, with `8px` (`rounded`) for compact nested buttons and `9999px` (`rounded-full`) for filter pills, citations, and category badges.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and immediate (`150ms` ease-out) for hover states, tab switches, and button feedback, using only `transform`, `opacity`, and color properties.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is concise, factual, and technical-yet-approachable—like a knowledgeable product specialist. Use sentence case for headings, buttons, and chips. Refer to documentation types with crisp labels (`Manual`, `Warranty`, `Spec Sheet`) and ground AI answers with inline numbered citations (`[1]`, `[2]`). Never include transactional checkout language ("Add to Cart", "Checkout", "Buy Now") in the AI knowledge flows.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
