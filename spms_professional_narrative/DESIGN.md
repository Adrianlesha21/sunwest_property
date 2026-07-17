---
name: SPMS Professional Narrative
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#444650'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#757682'
  outline-variant: '#c5c6d2'
  surface-tint: '#435b9f'
  primary: '#00113a'
  on-primary: '#ffffff'
  primary-container: '#002366'
  on-primary-container: '#758dd5'
  inverse-primary: '#b3c5ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#201100'
  on-tertiary: '#ffffff'
  tertiary-container: '#3c2300'
  on-tertiary-container: '#c88000'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b3c5ff'
  on-primary-fixed: '#00174a'
  on-primary-fixed-variant: '#2a4386'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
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
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 32px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 40px
---

## Brand & Style

The design system is rooted in the principles of **Modern Corporate** design, emphasizing precision, efficiency, and unwavering reliability. Designed for property managers who require high-density information delivery without cognitive overload, the aesthetic is clean, structured, and utilitarian.

The system utilizes a refined balance of high-contrast typography against expansive white space to evoke a sense of professional calm. Soft shadows and subtle tonal shifts replace heavy decorative elements, ensuring that the user's focus remains entirely on property performance and tenant management. The emotional response is one of institutional trust and modern operational excellence.

## Colors

The palette is anchored by a commanding **Deep Navy Blue**, representing the foundation of the management system. Success, Warning, and Danger states are clearly demarcated through a semantic system of Emerald, Amber, and Rose, optimized for instant recognition of financial and operational status.

- **Primary (Deep Navy):** Used for navigation, primary actions, and brand identification.
- **Surface & Background:** A layered approach using #F9FAFB for the canvas and pure #FFFFFF for cards and containers to create a "lifted" hierarchy.
- **Text Tiers:** Slate 900 for primary headings, Slate 600 for body and secondary labels, and Slate 400 for de-emphasized metadata.

## Typography

This design system employs a dual-font strategy. **Plus Jakarta Sans** provides a modern, slightly rounded geometric character for headlines to soften the professional tone, while **Inter** is utilized for body text and data-heavy interfaces due to its exceptional legibility and systematic structure.

Headlines use a tighter letter-spacing to appear more cohesive, while labels utilize an uppercase treatment with increased tracking for clear categorization in compact layouts.

## Layout & Spacing

The system follows a strict **8px grid** rhythm. The layout is **mobile-centered**, prioritizing a single-column flow that expands into a multi-column dashboard on larger displays. 

- **Mobile:** 16px horizontal margins with stacked cards. Primary interaction occurs within the thumb-zone via bottom-fixed navigation.
- **Desktop:** Transition to a fixed-width sidebar (280px) with a fluid content area. 
- **Touch Targets:** All interactive elements maintain a minimum size of 44x44px to ensure ease of use for on-site property inspections.

## Elevation & Depth

Hierarchy is established through **Ambient Shadows** and **Tonal Layering**. The background (#F9FAFB) acts as the lowest level. 

- **Level 1 (Cards):** Pure white background with a 1px border (#E2E8F0) and a soft, low-opacity shadow (Y: 2, Blur: 4, 2% Black).
- **Level 2 (Dropdowns/Modals):** High-diffusion shadows (Y: 10, Blur: 20, 5% Black) to indicate temporary overlay.
- **Level 3 (Active Elements):** Primary Navy Blue elements use high-contrast tonal shifts rather than shadows to denote selection.

## Shapes

The shape language is consistently **Rounded**, striking a balance between the rigidity of corporate software and the friendliness of modern SaaS. 

- **Containers & Cards:** 0.5rem (8px) corner radius.
- **Buttons:** Fully circular (pill-shaped) for high-frequency actions to distinguish them from data containers.
- **Profile Images:** Strictly circular to maintain a human-centric feel within the management interface.

## Components

### Buttons
- **Primary:** Pill-shaped, Deep Navy background, white text.
- **Action (FAB):** Circular buttons for quick property additions, using the primary color with a center-aligned icon.

### Status Badges
- High-contrast, rounded-md (4px) badges.
- **Paid:** Emerald background (10% opacity) with Emerald-700 text.
- **Overdue:** Rose background (10% opacity) with Rose-700 text.

### Cards
- White background, 8px radius, 1px subtle border.
- Content is grouped using 16px internal padding.

### Bottom Navigation
- Fixed to the bottom on mobile devices.
- Active states use the primary Navy color for icons; inactive states use Slate-400.
- Blurred backdrop (Glassmorphism effect) to allow content to peek through while maintaining legibility.

### Segmented Controls
- Used for filtering (e.g., All, Vacant, Occupied). 
- Encased in a light gray (#F1F5F9) track with a white, shadowed "sliding" pill to indicate the active selection.

### Input Fields
- 8px radius with a 1px Slate-200 border.
- Transitions to a 2px Navy Blue border on focus for clear accessibility.