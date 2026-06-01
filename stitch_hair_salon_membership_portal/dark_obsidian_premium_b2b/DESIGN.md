---
name: Dark Obsidian Premium B2B
colors:
  surface: '#121317'
  surface-dim: '#121317'
  surface-bright: '#38393e'
  surface-container-lowest: '#0d0e12'
  surface-container-low: '#1a1b20'
  surface-container: '#1f1f24'
  surface-container-high: '#292a2e'
  surface-container-highest: '#343439'
  on-surface: '#e3e2e8'
  on-surface-variant: '#c5c5d4'
  inverse-surface: '#e3e2e8'
  inverse-on-surface: '#2f3035'
  outline: '#8f909e'
  outline-variant: '#454652'
  surface-tint: '#bac3ff'
  primary: '#bac3ff'
  on-primary: '#08218a'
  primary-container: '#3f51b5'
  on-primary-container: '#cacfff'
  inverse-primary: '#4355b9'
  secondary: '#ffb957'
  on-secondary: '#462b00'
  secondary-container: '#dc9000'
  on-secondary-container: '#4f3100'
  tertiary: '#3ce36a'
  on-tertiary: '#003912'
  tertiary-container: '#006928'
  on-tertiary-container: '#4cef74'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dee0ff'
  primary-fixed-dim: '#bac3ff'
  on-primary-fixed: '#00105c'
  on-primary-fixed-variant: '#293ca0'
  secondary-fixed: '#ffddb5'
  secondary-fixed-dim: '#ffb957'
  on-secondary-fixed: '#2a1800'
  on-secondary-fixed-variant: '#643f00'
  tertiary-fixed: '#69ff87'
  tertiary-fixed-dim: '#3ce36a'
  on-tertiary-fixed: '#002108'
  on-tertiary-fixed-variant: '#00531e'
  background: '#121317'
  on-background: '#e3e2e8'
  surface-variant: '#343439'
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
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
    letterSpacing: 0.15px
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
  label-lg:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.5px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.5px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 24px
  container-padding: 1.5rem
---

## Brand & Style
The design system is engineered for high-end hair salon management, balancing the rigor of B2B enterprise software with the aesthetic sophistication of the luxury beauty industry. The brand personality is authoritative, "night-mode" professional, and meticulously organized.

The visual style follows a **Modern Corporate** approach influenced by Material Design 3, utilizing a dark, obsidian-based color theory to reduce eye strain during long administrative shifts. It leverages high-contrast accents (Gold, Indigo, Emerald) to punctuate critical data points and actions within a dense information environment. The emotional response should be one of control, precision, and premium service.

## Colors
The palette is rooted in an "Obsidian" depth to provide a canvas for vibrant status indicators.

- **Obsidian (#0b0c10):** Used exclusively for the lowest level background.
- **Surface (#1f2833):** Used for containers, cards, and navigation sidebars.
- **Indigo (#3f51b5):** The primary action color for buttons, active states, and focus indicators.
- **Gold (#f9a825):** Reserved for "Premium" status tiering, high-priority alerts, and VIP client tagging.
- **Emerald (#00c853):** Denotes success, active sync states, and completed appointments.
- **Primary Text (#c5c6c7):** A soft silver-grey that ensures legibility without the harshness of pure white.

## Typography
The system utilizes **Inter** for its neutral, systematic clarity and excellent legibility in high-density data environments. 

Headlines use semi-bold weights to create a strong hierarchy against the dark background. Body text is prioritized for legibility in tables and lists, while uppercase labels with slight letter-spacing are used for metadata and table headers to distinguish them from interactive content.

## Layout & Spacing
The design system follows a strict **8dp/16dp grid** system to maintain Material Design 3 alignment. 

- **Layout Model:** A fluid grid for the main content area with a fixed-width (280px) collapsible sidebar on the left.
- **Desktop:** 12-column grid with 24px margins. Content is organized in "Surface" containers with 16px to 24px internal padding.
- **Tablet:** 8-column grid with 16px margins. Sidebar transitions to a mini-rail or drawer.
- **Mobile:** 4-column grid with 16px margins. High-density tables reflow into stacked "POS cards" for easier thumb interaction.

## Elevation & Depth
In this dark theme, elevation is communicated through **Tonal Layers** and very subtle ambient shadows.

- **Level 0 (Base):** #0b0c10.
- **Level 1 (Cards/Sidebar):** #1f2833.
- **Level 2 (Modals/Popovers):** Lightened version of the surface color with a 12% Indigo tint overlay.
- **Shadows:** Use extra-diffused shadows (`blur: 16px`, `opacity: 0.4`) with a dark indigo tint (#000000 combined with a hint of #3f51b5) to avoid the "flat" look of pure black shadows on a dark background.

## Shapes
The shape language aligns with Material Design 3 "Medium" and "Large" corner radii. 

Small components like checkboxes and input fields use a `0.5rem` radius. Cards and main dashboard containers use `1rem` (Medium), while primary navigation elements and large promotional POS cards use `1.5rem` (Large) to evoke a friendly yet professional feel.

## Components
- **Buttons:** Primary actions use Indigo fills with white text. Secondary actions use Indigo outlines. "Premium" actions use a Gold-to-Dark-Gold subtle gradient.
- **High-Density Tables:** Use #1f2833 for the header background. Row dividers are low-contrast (1px solid #c5c6c7 at 10% opacity). Cell text is `body-md`.
- **Status Chips:** Small, pill-shaped indicators. 
    - *Success:* Emerald background at 15% opacity with Emerald text.
    - *Warning/Premium:* Gold background at 15% opacity with Gold text.
- **Input Fields:** Outlined style with #c5c6c7 borders. Active focus state uses an Indigo 2px border.
- **POS/Alert Cards:** Use a left-accent border (4px) corresponding to the status (Gold for alerts, Indigo for standard). Include clear `title-md` headers and `label-sm` timestamps.
- **Sidebar Navigation:** Active items use a "pill" shape background in Indigo with high-contrast text; inactive items remain silver-grey.