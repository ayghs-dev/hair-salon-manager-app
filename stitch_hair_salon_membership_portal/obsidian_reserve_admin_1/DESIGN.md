---
name: Obsidian Reserve Admin
colors:
  surface: '#121317'
  surface-dim: '#121317'
  surface-bright: '#38393d'
  surface-container-lowest: '#0d0e12'
  surface-container-low: '#1a1b20'
  surface-container: '#1e1f24'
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
  secondary: '#c7c6cc'
  on-secondary: '#2f3035'
  secondary-container: '#46464c'
  on-secondary-container: '#b5b4bb'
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
  secondary-fixed: '#e3e2e9'
  secondary-fixed-dim: '#c7c6cc'
  on-secondary-fixed: '#1a1b20'
  on-secondary-fixed-variant: '#46464c'
  tertiary-fixed: '#b5ebff'
  tertiary-fixed-dim: '#43d6ff'
  on-tertiary-fixed: '#001f28'
  on-tertiary-fixed-variant: '#004e60'
  background: '#121317'
  on-background: '#e3e2e7'
  surface-variant: '#343439'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '600'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '500'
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
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-padding: 24px
  gutter: 16px
  section-gap: 40px
  max-width: 1440px
---

## Brand & Style

The design system is engineered for high-end B2B salon management, targeting luxury service providers who require sophisticated tools that reflect their brand's prestige. The aesthetic is rooted in **Minimalism** with a **Corporate / Modern** execution, prioritizing clarity and high-fidelity precision.

The emotional response should be one of quiet confidence, exclusivity, and professional rigor. By utilizing a deep, monochromatic base with singular, high-value accents, the interface recedes to let operational data and financial performance take center stage. The style avoids unnecessary decoration, relying instead on generous whitespace, razor-sharp typography, and subtle tonal shifts to communicate hierarchy.

## Colors

The palette is anchored by a deep obsidian core. The primary background uses a near-black charcoal to reduce eye strain during long administrative sessions and to provide a high-contrast foundation for gold-amber highlights.

- **Primary (#ffb300):** Reserved strictly for primary call-to-actions, active states, and critical financial highlights.
- **Background (#121317):** The foundation layer, used for the main application canvas.
- **Surface (#1a1b20):** Used for cards, sidebars, and containers to create a subtle lift from the background.
- **Functional Colors:** Success (Emerald), Error (Crimson), and Warning (Amber) should be used with low-chroma variants to maintain the premium, understated feel of the design system.

## Typography

This design system utilizes **Inter** exclusively to ensure maximum legibility for complex financial tables and scheduling data. The typographic scale is highly disciplined, using weight and tracking to distinguish between different types of information without needing to change font families.

- **Numerical Data:** For financial figures, use `Inter` with tabular lining figures to ensure columns of numbers align perfectly.
- **Labels:** Small labels use increased letter spacing and medium weight to maintain readability against dark backgrounds.
- **Hierarchy:** Use the `text_muted` color for secondary labels and metadata to keep the interface clean and focused.

## Layout & Spacing

The layout follows a **Fixed Grid** approach for the main content area (max-width 1440px) to ensure consistent data density across high-resolution displays typical in professional admin environments.

- **Grid:** A 12-column grid system with 16px gutters.
- **Spacing Rhythm:** Based on an 8px base unit. All margins and paddings must be multiples of 8.
- **Breakpoints:**
  - **Mobile (<768px):** Single column, 16px side margins. Navigation collapses into a bottom bar or hamburger.
  - **Tablet (768px - 1024px):** 8-column grid, 24px side margins. Sidebar may collapse to icons-only.
  - **Desktop (>1024px):** Full 12-column grid with a permanent 280px left-hand navigation sidebar.

## Elevation & Depth

In this dark-mode environment, depth is conveyed through **Tonal Layers** and **Low-contrast Outlines** rather than heavy shadows.

- **Layer 0 (Background):** #121317 - The base canvas.
- **Layer 1 (Surface):** #1a1b20 - Cards and primary containers. Use a 1px solid border of #2d2e35 for definition.
- **Layer 2 (Popovers/Modals):** #24252a - Elements that float above the surface. These are the only elements that should receive a soft, ambient shadow (Black, 40% opacity, 24px blur).
- **Interactive States:** On hover, surface elements should lighten slightly to #24252a to provide immediate tactile feedback.

## Shapes

The shape language is structured and professional. A standard **8px (0.5rem)** radius is applied to all primary UI components including cards, buttons, and input fields.

- **Standard (8px):** Default for cards, buttons, and dropdowns.
- **Large (16px):** Used for primary dashboard widgets and large modal containers.
- **Circular:** Reserved exclusively for user avatars and status indicators.

## Components

### Buttons
- **Primary:** Background #ffb300, Text #121317 (Bold). 8px radius.
- **Secondary:** Border 1px #ffb300, Text #ffb300, No background.
- **Ghost:** Text #ffffff, no background or border.

### Input Fields
- **Default:** Background #121317, Border 1px #2d2e35, Text #ffffff.
- **Focus State:** Border 1px #ffb300 with a subtle outer glow.

### Cards
- **Style:** Background #1a1b20, Border 1px #2d2e35, 8px radius.
- **Padding:** 24px internal padding is the standard for dashboard widgets.

### Data Tables
- **Header:** Background #121317, Text #94a3b8 (Label-md), Uppercase.
- **Rows:** 1px border-bottom #2d2e35. No alternating row colors; use hover states instead.

### Chips/Badges
- Small, 4px radius. Used for status (e.g., "Confirmed", "Paid"). Use low-opacity background tints of the status color with high-opacity text.