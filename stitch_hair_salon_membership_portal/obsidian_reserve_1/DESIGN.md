---
name: Obsidian Reserve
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
  on-surface-variant: '#c7c4d8'
  inverse-surface: '#e3e2e8'
  inverse-on-surface: '#2f3035'
  outline: '#918fa1'
  outline-variant: '#464555'
  surface-tint: '#c3c0ff'
  primary: '#c3c0ff'
  on-primary: '#1d00a5'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#4d44e3'
  secondary: '#ffc640'
  on-secondary: '#402d00'
  secondary-container: '#e3aa00'
  on-secondary-container: '#5a4100'
  tertiary: '#4edea3'
  on-tertiary: '#003824'
  tertiary-container: '#006e4b'
  on-tertiary-container: '#67f4b7'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#ffdf9f'
  secondary-fixed-dim: '#f9bd22'
  on-secondary-fixed: '#261a00'
  on-secondary-fixed-variant: '#5c4300'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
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
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
  numeric-data:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 24px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 0.5rem
  sm: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  container-margin: 24px
  gutter: 16px
---

## Brand & Style

The design system is engineered for high-end salon management, prioritizing a "luxury professional" aesthetic. It targets business owners who require deep data density without sacrificing the premium feel of a boutique brand. The style is **Modern Corporate with Glassmorphic accents**, utilizing a dark obsidian foundation to make data visualizations and high-quality photography pop.

The emotional response should be one of "controlled power"—sophisticated, calm, and highly organized. By using deep blacks and subtle translucency, the interface recedes to let the salon's performance metrics and appointment schedules take center stage.

## Colors

The palette is anchored in an **Obsidian Dark** theme. The background uses a deep, ink-like black (`#0b0c10`) to establish a sense of depth and luxury. 

- **Primary (Indigo):** Used for primary actions, active navigation states, and focus indicators. It represents the brand's reliability.
- **Secondary (Gold):** Reserved specifically for alerts, VIP client statuses, and urgent warnings. It provides a high-contrast focal point against the dark background.
- **Success (Emerald):** Utilized for positive growth trends, ROI metrics, and confirmed bookings.
- **Surface Strategy:** Layers are built using varying opacities of white or subtle grays over the obsidian base, creating a tiered hierarchy of information.

## Typography

This design system employs **Inter** exclusively to maintain a systematic, utilitarian, yet modern feel. 

- **Hierarchy:** Large display sizes are used for high-level revenue figures. 
- **Readability:** Body text uses a slightly increased line-height to ensure legibility against the dark background.
- **Data Density:** For tables and schedules, `body-sm` and `label-caps` are the workhorses. 
- **Numerical Treatment:** Always enable tabular numbers (`tnum`) for financial data and timestamps to ensure vertical alignment in dashboards and reports.

## Layout & Spacing

The layout follows a **12-column fluid grid** for the main content area, paired with a fixed 280px left-hand navigation rail. 

- **Density:** The design system prioritizes high information density. Internal card padding should default to `sm` (16px) to maximize the amount of visible data on a single screen.
- **Breakpoints:** 
    - Desktop: 1440px+ (12 columns)
    - Tablet: 768px - 1439px (8 columns, nav collapses to icons)
    - Mobile: <767px (4 columns, bottom navigation bar)
- **Rhythm:** All spacing must be a multiple of the 4px base unit to maintain a tight, mathematical rigor.

## Elevation & Depth

Visual hierarchy in this design system is achieved through **Glassmorphism and Tonal Layering**. 

1. **Base Layer:** The deepest background (#0b0c10).
2. **Card Layer:** Semi-transparent surfaces (approx. 60% opacity) with a `16px` backdrop blur. This creates the "glass" effect that suggests a premium interface.
3. **Stroke/Border:** Cards must have a 1px solid border at 10% white opacity to define edges against the dark background.
4. **Shadows:** Avoid heavy black shadows. Instead, use "Glow" shadows for active elements, where the shadow color matches the primary Indigo or Gold accent at a very low 5% opacity.

## Shapes

The design system uses a consistent **12px (0.75rem)** radius for all primary containers and cards. This specific curvature strikes a balance between the clinical sharpness of enterprise software and the soft luxury of consumer apps.

- **Buttons & Inputs:** Follow the standard `rounded-md` (8px) for a tighter look.
- **Large Sections:** Use `rounded-xl` (12px-16px) for main dashboard panels.
- **Status Pills:** Always use fully rounded (pill-shaped) geometry to distinguish them from interactive buttons.

## Components

### Buttons
- **Primary:** Solid Indigo background with white text. High-gloss finish.
- **Secondary:** Ghost style with the 1px white-opacity border and Indigo text.
- **Tertiary:** Purely text-based with Indigo color, used for "Cancel" or "Back" actions.

### Data Cards
- Must utilize backdrop-blur (glassmorphism).
- Headers should have a subtle bottom separator.
- Include a "Context Menu" (three dots) in the top right for secondary actions.

### Form Inputs
- Backgrounds should be slightly darker than the card surface to create an "inset" feel.
- Focus state: 1px Indigo border with a subtle Indigo outer glow.

### Status Chips
- **VIP:** Gold background (20% opacity) with solid Gold text.
- **Confirmed:** Emerald background (20% opacity) with solid Emerald text.
- **Pending:** Indigo background (20% opacity) with solid Indigo text.

### Appointment Blocks
- Use vertical color-coded strips on the left edge of the block to indicate service category (Hair, Nails, Spa) while keeping the main block surface neutral glass.