---
name: Hair de View Premium
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#45464d'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#904d00'
  on-secondary: '#ffffff'
  secondary-container: '#fe932c'
  on-secondary-container: '#663500'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#0d1c2f'
  on-tertiary-container: '#76859b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#ffdcc3'
  secondary-fixed-dim: '#ffb77d'
  on-secondary-fixed: '#2f1500'
  on-secondary-fixed-variant: '#6e3900'
  tertiary-fixed: '#d5e3fd'
  tertiary-fixed-dim: '#b9c7e0'
  on-tertiary-fixed: '#0d1c2f'
  on-tertiary-fixed-variant: '#3a485c'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.1px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0.5px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 24px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 24px
---

## Brand & Style

The design system is rooted in the Material Design 3 (MD3) framework, tailored specifically for the **Hair de View Balsan Branch**. The brand personality is **Professional, Clean, and Trustworthy**, catering to a high-end membership clientele who value precision and luxury service.

The visual style follows a **Corporate / Modern** aesthetic with a strong emphasis on **Minimalism**. It utilizes expansive white space, a constrained high-contrast palette, and refined typography to evoke a sense of calm and competence. The user experience is designed to feel effortless, mirroring the premium hospitality found within the physical salon.

**Visual Principles:**
- **Clarity:** Every element has a clear purpose and priority.
- **Precision:** Alignment to a strict grid reflects the technical skill of the stylists.
- **Modernity:** Subtle use of tonal depth and state-of-the-art sans-serif typefaces.

## Colors

This design system utilizes a palette that balances professional authority with premium warmth.

- **Primary (Deep Navy/Slate):** Used for key brand moments, top-level navigation, and high-emphasis buttons. It establishes the "Trustworthy" pillar of the brand.
- **Secondary (Amber/Gold):** Reserved exclusively for "Benefit" highlights, loyalty status, and premium membership indicators. It adds a touch of luxury without overwhelming the clean interface.
- **Surface (Soft Gray):** The foundation of the UI, providing a gentle backdrop that reduces eye strain compared to pure white.
- **Error:** Standardized Material Red for validation and critical alerts.

**Color Roles:**
- **On-Primary:** White (#FFFFFF)
- **On-Secondary:** White (#FFFFFF)
- **Surface Variant:** #E2E8F0 (for subtle borders and dividers)
- **Outline:** #94A3B8

## Typography

The typography system uses **Inter**, a highly legible variable typeface that supports the localized Korean requirements (Pretendard-compatible metrics). The scale follows MD3 proportions to ensure a systematic hierarchy.

**Usage Guidelines:**
- **Headline Large:** Used for page headers and welcome messages.
- **Title Medium:** Used for section headers and card titles.
- **Label Large:** Used for buttons, tabs, and small emphasized text.
- **Body Medium:** Default for all descriptive text and user input.

All type levels should maintain tight tracking for headlines to feel "premium" and slightly increased tracking for body text to maximize readability.

## Layout & Spacing

This design system is built on an **8dp grid system**, ensuring consistent rhythm across all views. 

**Grid Model:**
- **Mobile:** 4-column fluid grid with 16px margins and 16px gutters.
- **Tablet/Desktop:** 12-column fixed-center grid (max-width 1200px) with 24px margins and 24px gutters.

**Spacing Logic:**
Vertical spacing between components should always be a multiple of 8px. Use 24px (stack-lg) for separating distinct logical sections and 16px (stack-md) for elements within the same group. Use 8px (stack-sm) for label-to-input or title-to-description relationships.

## Elevation & Depth

In accordance with MD3, depth is conveyed through **Tonal Layers** and subtle **Ambient Shadows**.

- **Level 0 (Surface):** Default background (#F8FAFC). No shadow.
- **Level 1 (Cards):** Use a primary-tinted low-opacity shadow (4% opacity) to lift membership cards and list items.
- **Level 2 (Navigation/FAB):** Higher elevation with a 12% opacity shadow to indicate interactable floating elements.
- **Level 3 (Modals/Dialogs):** Maximum elevation (28dp corner radius) with a 16% opacity shadow and a 20% scrim backdrop.

Avoid heavy black shadows. Instead, use shadows tinted with the Primary Slate (#0F172A) to maintain a sophisticated, integrated look.

## Shapes

The shape language follows a "Large Component" philosophy to feel soft and approachable yet modern.

- **Cards & Modals:** 28px (rounded-xl) for large containers to create a distinct, high-end feel.
- **Small Containers:** 16px (rounded-lg) for input fields, chips, and smaller buttons.
- **FAB:** Circular (fully rounded) to maintain the iconic Material signature.
- **Logo:** The 'H' logo is minimal, utilizing sharp geometric lines within a circular or soft-square frame to contrast with the UI's rounded corners.

## Components

**Buttons & FAB:**
- **Primary FAB:** Large size, Primary (#0F172A) background with On-Primary icon. Used for "Book Appointment."
- **Membership Buttons:** Secondary (#D97706) for "Upgrade" or "Redeem" actions.

**Cards:**
- **Membership Card:** 28px radius. Use a subtle gradient or a Primary solid fill with Secondary accents for the membership tier.
- **Service Cards:** Surface color background with a 1px Slate-200 border and Level 1 elevation.

**Input Fields:**
- **Style:** Outlined MD3 style with 16px corner radius. 
- **Validation:** Clear error text in Material Red (#B3261E) with accompanying icon. Active state uses a 2px Primary border.

**Navigation:**
- **Bottom Navigation:** Fixed at base. Use active indicator pills (a horizontal oval behind the icon) in a light tint of the primary color.
- **Lists:** Clean, 1px dividers. High-density for management views; low-density for service menus.

**Chips:**
- Use for "Stylist Tags" or "Service Categories." 8px radius, Slate-100 background, Slate-900 text.