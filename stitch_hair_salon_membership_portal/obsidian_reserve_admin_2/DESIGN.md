---
name: Obsidian Reserve Admin
colors:
  surface: '#031427'
  surface-dim: '#031427'
  surface-bright: '#2a3a4f'
  surface-container-lowest: '#000f21'
  surface-container-low: '#0b1c30'
  surface-container: '#102034'
  surface-container-high: '#1b2b3f'
  surface-container-highest: '#26364a'
  on-surface: '#d3e4fe'
  on-surface-variant: '#d6c4ac'
  inverse-surface: '#d3e4fe'
  inverse-on-surface: '#213145'
  outline: '#9e8e78'
  outline-variant: '#514532'
  surface-tint: '#ffba38'
  primary: '#ffd79b'
  on-primary: '#432c00'
  primary-container: '#ffb300'
  on-primary-container: '#6b4900'
  inverse-primary: '#7e5700'
  secondary: '#b9c8de'
  on-secondary: '#233143'
  secondary-container: '#39485a'
  on-secondary-container: '#a7b6cc'
  tertiary: '#a4e7ff'
  on-tertiary: '#003543'
  tertiary-container: '#00d2fe'
  on-tertiary-container: '#00566a'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdeac'
  primary-fixed-dim: '#ffba38'
  on-primary-fixed: '#281900'
  on-primary-fixed-variant: '#604100'
  secondary-fixed: '#d4e4fa'
  secondary-fixed-dim: '#b9c8de'
  on-secondary-fixed: '#0d1c2d'
  on-secondary-fixed-variant: '#39485a'
  tertiary-fixed: '#b5ebff'
  tertiary-fixed-dim: '#43d6ff'
  on-tertiary-fixed: '#001f28'
  on-tertiary-fixed-variant: '#004e60'
  background: '#031427'
  on-background: '#d3e4fe'
  surface-variant: '#26364a'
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
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  mono-data:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 40px
  xl: 64px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style

The design system is engineered for high-end, luxury salon management, prioritizing a sense of exclusivity, technical precision, and absolute reliability. The aesthetic is rooted in **Modern Minimalism** with a **Corporate/Technical** edge, utilizing a sophisticated dark-mode environment to reduce eye strain during long administrative sessions.

The emotional goal is to evoke "Quiet Luxury"—the UI should feel like a premium concierge tool. Visual hierarchy is established through meticulous contrast and subtle light-play rather than heavy ornamentation. Every interaction must feel intentional, sturdy, and high-performance, catering to business owners who value both style and operational efficiency.

## Colors

The palette is anchored by **Deep Obsidian charcoal**, providing a rich, "ink-black" backdrop that allows data and imagery to pop. **Slate-grey surfaces** are used to create structural containers, ensuring a clear distinction between the canvas and interactive zones.

**Gold-Amber** is the high-visibility primary accent. It is used sparingly for primary actions, critical status indicators, and premium branding elements to maintain its impact. 

*   **Primary (Gold-Amber):** Call-to-actions, active states, and focus indicators.
*   **Surface:** Card backgrounds and navigation rails.
*   **Subtle Border:** #2D2E35 used for defining boundaries without breaking the dark immersion.
*   **Success:** Emerald #10B981 (muted).
*   **Error:** Crimson #EF4444 (muted).

## Typography

The typography system utilizes **Inter** exclusively to leverage its technical clarity and exceptional legibility in dark environments. 

High contrast is maintained by using pure white (#FFFFFF) for primary headings and a slightly muted grey (#CBD5E1) for body text to prevent "halating" (visual vibration of white text on black). Labels and metadata should use uppercase with slight letter-spacing for a refined, architectural feel. For data-heavy tables, a slightly smaller 13px size is permitted to increase information density without sacrificing clarity.

## Layout & Spacing

This design system employs a **Fixed Grid** model for the dashboard content (max-width: 1440px) to ensure a controlled, premium presentation, while the sidebar remains at a fixed width of 280px.

A strict **8px base unit** governs all spacing. 
- **Desktop:** 12-column grid with 24px gutters.
- **Tablet:** 8-column grid with 24px gutters.
- **Mobile:** 4-column grid with 16px margins.

Alignment should be "top-heavy," with critical KPIs and navigation appearing in consistent, predictable locations to facilitate expert-level workflow speed. Use generous padding (32px+) inside cards to maintain the "luxury" feel of the interface.

## Elevation & Depth

In this dark-mode system, depth is communicated through **Tonal Layering** and **Low-Contrast Outlines** rather than heavy shadows.

1.  **Level 0 (Floor):** #0D0E12 - The main application background.
2.  **Level 1 (Card/Surface):** #1A1B20 - Used for content containers.
3.  **Level 2 (Modals/Popovers):** #26272D - Higher brightness to indicate proximity.

Shadows, when used (primarily for modals), should be extra-diffused: `0px 20px 40px rgba(0, 0, 0, 0.6)`. To add a touch of premium quality, an extremely thin (1px) inner border of #FFFFFF at 5% opacity can be applied to the top edge of cards to simulate a subtle "rim light."

## Shapes

The shape language is precise and geometric. A standard **8px (0.5rem)** corner radius is applied to all primary UI elements, including buttons, input fields, and cards. This radius strikes a balance between professional rigidity and modern approachability.

Interactive elements like checkboxes use a smaller 4px radius, while circular shapes are reserved exclusively for user avatars and status pips to ensure they stand out against the rectilinear grid.

## Components

### Buttons
- **Primary:** Solid Gold-Amber (#FFB300) with black text. No gradient.
- **Secondary:** Ghost style with #2D2E35 border and white text.
- **Tertiary:** Text-only with Gold-Amber color for high-priority actions or White for neutral actions.

### Input Fields
Inputs use the Surface color (#1A1B20) with a 1px border (#2D2E35). On focus, the border transitions to Gold-Amber. Placeholder text should be muted (#64748B).

### Data Tables
Tables are the heart of the admin experience. Use a zebra-striping effect with a very subtle difference in background color or simple 1px horizontal dividers (#2D2E35). Row hover states should use a slight brightness increase.

### Chips/Badges
Badges for appointment status (e.g., "Confirmed," "Completed") should use a "Tinted Monochromatic" approach: a dark background with a colored border and colored text to avoid overwhelming the dark UI with bright blocks of color.

### Navigation Rails
The sidebar should use the Floor color (#0D0E12) to recede visually, allowing the main Surface area (#1A1B20) to take focus. Active states are indicated by a vertical Gold-Amber bar on the left edge.