---
name: Obsidian Reserve
colors:
  surface: '#121317'
  surface-dim: '#121317'
  surface-bright: '#38393d'
  surface-container-lowest: '#0d0e12'
  surface-container-low: '#1a1b20'
  surface-container: '#1f1f24'
  surface-container-high: '#292a2e'
  surface-container-highest: '#343439'
  on-surface: '#e3e2e7'
  on-surface-variant: '#d6c4ac'
  inverse-surface: '#e3e2e7'
  inverse-on-surface: '#2f3035'
  outline: '#9e8e78'
  outline-variant: '#514532'
  surface-tint: '#ffba38'
  primary: '#ffd79b'
  on-primary: '#432c00'
  primary-container: '#ffb300'
  on-primary-container: '#6b4900'
  inverse-primary: '#7e5700'
  secondary: '#c6c5cf'
  on-secondary: '#2f3038'
  secondary-container: '#4a4b53'
  on-secondary-container: '#bcbbc5'
  tertiary: '#dddce9'
  on-tertiary: '#2f303a'
  tertiary-container: '#c1c0cd'
  on-tertiary-container: '#4e4e59'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdeac'
  primary-fixed-dim: '#ffba38'
  on-primary-fixed: '#281900'
  on-primary-fixed-variant: '#604100'
  secondary-fixed: '#e3e1ec'
  secondary-fixed-dim: '#c6c5cf'
  on-secondary-fixed: '#1a1b22'
  on-secondary-fixed-variant: '#46464e'
  tertiary-fixed: '#e2e1ef'
  tertiary-fixed-dim: '#c6c5d2'
  on-tertiary-fixed: '#1a1b24'
  on-tertiary-fixed-variant: '#454651'
  background: '#121317'
  on-background: '#e3e2e7'
  surface-variant: '#343439'
  surface-obsidian: '#0d0e12'
  gold-glint: '#ffd79b'
  error-ruby: '#ffb4ab'
  success-emerald: '#4ade80'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  caption-caps:
    fontFamily: Inter
    fontSize: 10px
    fontWeight: '800'
    lineHeight: 12px
    letterSpacing: 0.2em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  gutter: 24px
  margin-desktop: 40px
  margin-mobile: 16px
  container-max: 1440px
---

## Brand & Style

Obsidian Reserve is a luxury-tier administrative interface designed for high-end service environments. The brand personality is exclusive, authoritative, and sophisticated, catering to elite management who require precision and elegance. 

The design style is **Dark Glassmorphism**. It utilizes a deep "Obsidian" base layer paired with translucent surfaces that feature subtle backdrop blurs and gold-tinted gradient borders. This approach creates a high-end "dashboard-as-instrument" feel, emphasizing depth and premium materials over flat shapes. The emotional response should be one of calm control and professional prestige.

## Colors

The palette is anchored by **Obsidian (#0d0e12)**, a near-black neutral that provides a sophisticated backdrop. 

- **Primary:** A refined "Reserve Gold" (#ffb300) used for critical actions, branding, and highlighting key metrics.
- **Secondary:** A muted "Steel Lavender" (#c6c5cf) for secondary navigation and icons, ensuring they remain legible but subordinate to primary gold elements.
- **Accents:** Semantic colors are desaturated to maintain the luxury feel; Errors use a soft ruby red, and growth metrics use a dimmed emerald green.
- **Glass Effects:** Surfaces utilize varying opacities of the container colors with a 10px backdrop blur to simulate frosted dark glass.

## Typography

The system relies exclusively on **Inter**, leveraging its utilitarian clarity to balance the more decorative glass elements. 

- **Hierarchy:** High contrast in weight and letter-spacing is used to differentiate roles. 
- **Brand Identity:** Use `caption-caps` for sub-branding and category headers to evoke a luxury fashion or editorial feel.
- **Numeric Data:** Use `display-lg` for primary financial metrics to ensure maximum impact and readability at a glance.
- **System Icons:** Material Symbols Outlined are used with a specific font-variation-setting (FILL 0, wght 400) to maintain a thin, elegant stroke consistent with the light borders.

## Layout & Spacing

The layout utilizes a **Fixed-Fluid Hybrid** model. The main content is contained within a 1440px max-width wrapper, centered on the screen, while the sidebar remains fixed at 256px (64 units).

- **Grid:** A 12-column bento-style grid for primary dashboard widgets. 
- **Vertical Rhythm:** A base 8px unit dictates all padding and margins. 
- **Responsive Behavior:** On mobile devices, the sidebar collapses into a bottom navigation bar, and the 3-column bento metrics reflow into a single-column stack. Desktop margins of 40px compress to 16px on mobile.

## Elevation & Depth

Depth is established through **Layered Translucency** rather than traditional shadows. 

1. **Base Layer:** Pure Obsidian (#0d0e12) background.
2. **Surface Layer:** Glass cards with a 135-degree linear gradient from 80% opacity to 90% opacity.
3. **Accent Depth:** "Gradient Borders" are applied to the most important cards using a CSS mask technique. This creates a 1px pseudo-border that glows with a subtle gold-to-transparent gradient, simulating a light catch on a physical glass edge.
4. **Interaction:** Hover states trigger a subtle scale-up (1.02x), increasing the perceived "closeness" of the card to the user.

## Shapes

The shape language is consistently **Rounded**, using generous corner radii to soften the dark, technical aesthetic.

- **Standard Cards/Containers:** 0.75rem (12px) to 1rem (16px) radius.
- **Buttons & Inputs:** 0.5rem (8px) for standard actions, with a specific "Pill" shape (9999px) used for search bars and decorative tags.
- **Avatars:** Strictly circular (full roundedness) with a 1px primary-color border.

## Components

### Buttons
- **Primary:** High-contrast Gold (#ffb300) background with dark text. 
- **Ghost/Quick Action:** Surface-container-low background with a gold-tinted border that illuminates on hover.

### Cards (Glass-Card)
Cards must include a `backdrop-filter: blur(10px)` and a `gradient-border`. Content within cards should follow the 24px (3-unit) padding rule.

### Data Tables
Tables use a minimal approach: no vertical lines, only 1px horizontal dividers at 30% opacity. Headers are styled with `label-lg` and `on-surface-variant` color.

### Input Fields
Inputs are pill-shaped with a 40px height. They feature a `surface-container-lowest` background to "recess" into the glass cards, providing clear affordance for text entry.

### Metrics (Bento-Widgets)
Top-level metrics should always feature a leading icon in a tinted container (10% opacity of the icon color) and a percentage-change chip in the top right.