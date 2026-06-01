---
name: Obsidian Reserve
colors:
  surface: '#051424'
  surface-dim: '#051424'
  surface-bright: '#2c3a4c'
  surface-container-lowest: '#010f1f'
  surface-container-low: '#0d1c2d'
  surface-container: '#122131'
  surface-container-high: '#1c2b3c'
  surface-container-highest: '#273647'
  on-surface: '#d4e4fa'
  on-surface-variant: '#c7c4d8'
  inverse-surface: '#d4e4fa'
  inverse-on-surface: '#233143'
  outline: '#918fa1'
  outline-variant: '#464555'
  surface-tint: '#c3c0ff'
  primary: '#c3c0ff'
  on-primary: '#1d00a5'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#4d44e3'
  secondary: '#c7c6cb'
  on-secondary: '#2f3035'
  secondary-container: '#46464b'
  on-secondary-container: '#b5b4ba'
  tertiary: '#ffb95f'
  on-tertiary: '#472a00'
  tertiary-container: '#885500'
  on-tertiary-container: '#ffd4a4'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#e3e2e8'
  secondary-fixed-dim: '#c7c6cb'
  on-secondary-fixed: '#1a1b20'
  on-secondary-fixed-variant: '#46464b'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#051424'
  on-background: '#d4e4fa'
  surface-variant: '#273647'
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
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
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
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
---

## Brand & Style
This design system is engineered for the high-end B2B salon management sector, where precision and aesthetics are paramount. The brand personality is authoritative, sophisticated, and technically proficient. It aims to evoke a sense of calm control amidst the fast-paced environment of luxury service providers.

The visual style is a fusion of **Dark Mode Minimalism** and **Refined Glassmorphism**. By utilizing a dark "Obsidian" foundation, the interface reduces visual noise and eye strain for receptionists and managers. Translucent layers and deep, ambient shadows create a sense of organized depth, ensuring the UI feels like a premium tool rather than a utilitarian spreadsheet.

## Colors
The palette is anchored by **Dark Obsidian (#0b0c10)**, providing a high-contrast backdrop that allows functional elements to recede or advance through luminance. 

- **Primary (Deep Indigo):** Used for primary actions, active states, and brand-critical touchpoints.
- **Secondary (Obsidian):** The fundamental surface color, providing the "reserve" aesthetic.
- **Success (Emerald):** Reserved for confirmed appointments, completed payments, and positive growth metrics.
- **Warning/Pending (Amber):** Used for appointment alerts, low stock notifications, and urgent scheduling conflicts.
- **Neutrals:** A range of cool grays used for secondary text and subtle borders to maintain hierarchy without breaking the dark-mode immersion.

## Typography
The design system utilizes **Inter** exclusively to maintain a professional, systematic, and highly legible environment. 

The type scale is designed for density and clarity. Headings use tighter letter-spacing and heavier weights to feel "anchored" against the dark background. Labels use slightly increased letter-spacing and uppercase styling for micro-copy and metadata (like "Service Duration" or "Staff ID") to distinguish them from editable content and body text.

## Layout & Spacing
The design system employs a **12-column fluid grid** for desktop dashboards and a single-column fluid layout for mobile staff views. 

The spacing rhythm is strictly based on an **8px base unit**. This ensures vertical rhythm across dense data tables and booking calendars. 
- **Dashboards:** Use large margins (48px) to provide "breathing room" for premium feel.
- **Data Densities:** Booking grids should use `spacing.xs` for internal cell padding to maximize information visibility without compromising the 8px grid alignment.

## Elevation & Depth
Depth is communicated through **Tonal Layering** and **Glassmorphism**. 

1.  **Base Layer:** The darkest Obsidian (#0b0c10).
2.  **Surface Layer:** A slightly lighter charcoal (#1a1c23) with a 1px low-contrast stroke (10% white) to define boundaries.
3.  **Glass Layer:** Used for overlays, modals, and navigation bars. Apply a `backdrop-filter: blur(12px)` and a background color of `rgba(26, 28, 35, 0.8)`.
4.  **Shadows:** Use deep, extra-diffused shadows for floating elements like dropdowns and modals. Shadow color should be `#000000` with 40-60% opacity and a 20px-40px blur radius to suggest significant elevation.

## Shapes
A consistent **8px (0.5rem)** corner radius is applied to all primary UI containers, buttons, and input fields. This "Soft" approach balances the technical nature of the software with the approachable, human-centric nature of the salon industry.

- **Standard Elements:** 8px (Buttons, Inputs, Cards).
- **Larger Containers:** 16px (Main dashboard panels, Modal containers).
- **Selection Indicators:** Pill-shaped (fully rounded) for status chips and active toggle states.

## Components
- **Buttons:** Primary buttons use a solid Deep Indigo fill. Secondary buttons use a "Ghost" style with a 1px border and a subtle glass background.
- **Input Fields:** Darker than the surface layer, with an 8px radius. On focus, the border glows with a soft 2px Indigo outer shadow.
- **Cards:** Utilize the Surface Layer styling with a subtle top-down gradient to simulate light hitting the edge.
- **Chips (Status):** For "Confirmed" (Emerald) or "Pending" (Amber), use high-saturation text on a low-opacity (15%) background tint of the same color.
- **Calendar/Grid:** Cells should use a subtle 1px border. The current time indicator should be a vibrant Indigo line to ensure immediate orientation.
- **Lists:** Use "Divideless" lists where separation is achieved through vertical spacing and subtle hover-state background changes (`rgba(255, 255, 255, 0.03)`).