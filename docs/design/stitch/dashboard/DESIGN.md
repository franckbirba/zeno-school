# Design System Document

## 1. Overview & Creative North Star: "The Ethereal Campus"

This design system is not a utility; it is a digital environment. Moving away from the rigid, spreadsheet-like density typical of academic management, we embrace **The Ethereal Campus**. This North Star defines a UI that feels lightweight, expansive, and intentionally human.

To break the "standard SaaS" template, we utilize **Organic Asymmetry**. Elements are not always trapped in strict 12-column grids; instead, they float within generous white space (`Spacing 20+`), utilizing overlapping mascot motifs and layered surfaces to create a sense of depth and approachability. The aesthetic is "Soft Tech"—where high-performance data meets a friendly, rounded soul.

---

## 2. Colors: Tonal Architecture

Our palette is anchored by the rejuvenating `primary_container` (#B2E2D4). We avoid high-contrast harshness, favoring a sophisticated interplay of mints and charcoals.

### The "No-Line" Rule
**Explicit Instruction:** Traditional 1px solid borders are strictly prohibited for sectioning or containment. Boundaries must be defined through background color shifts. Use `surface_container_low` sections to house content sitting on a `surface` background. The shift in tone is the border.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of fine, matte paper. 
- **Base Layer:** `surface` (#F7F9FB).
- **Secondary Sectioning:** `surface_container_low`.
- **Primary Interaction Cards:** `surface_container_lowest` (#FFFFFF) creates a natural "pop" against the grey background without artificial shadows.

### The "Glass & Gradient" Rule
To add editorial polish, floating headers or navigation bars should utilize **Glassmorphism**. Apply `surface` at 70% opacity with a `24px` backdrop blur. For high-impact areas, use a subtle linear gradient from `primary` (#3A675C) to `primary_container` (#B2E2D4) at a 135° angle to give CTAs a "lit-from-within" glow.

---

## 3. Typography: Editorial Authority

We use a dual-font strategy to balance character with readability.

*   **Display & Headlines (Plus Jakarta Sans):** Chosen for its modern, geometric curves that mirror our mascot. High-impact headers (`display-lg`) should use a `-0.02em` letter-spacing to feel "locked" and professional.
*   **Body & Labels (Manrope):** A workhorse font with high legibility. `body-lg` is the standard for campus communication, ensuring long-form text feels effortless.

**Hierarchy Note:** Use `on_surface_variant` (#404846) for secondary body text. The slight reduction in contrast from the charcoal `on_surface` creates a sophisticated visual hierarchy that guides the eye naturally through the page.

---

## 4. Elevation & Depth: Tonal Layering

We reject the "drop shadow" defaults of the early web. Depth here is atmospheric.

*   **The Layering Principle:** Hierarchy is achieved by stacking. A `surface_container_highest` element suggests an urgent modal or floating action, while `surface_container_low` suggests a background utility area.
*   **Ambient Shadows:** For "floating" elements like primary cards, use a multi-layered shadow: 
    *   `box-shadow: 0 10px 40px -10px rgba(25, 28, 30, 0.06);` 
    *   This shadow is tinted with the `on_surface` color, making it feel like a natural light blockage rather than a grey smudge.
*   **The "Ghost Border" Fallback:** If a border is required for accessibility, use `outline_variant` at **15% opacity**. It should be felt, not seen.

---

## 5. Components: Soft Geometry

All components inherit the mascot’s rounded DNA, utilizing the `full` (9999px) or `xl` (3rem) corner radius.

### Buttons (The Interaction Pillar)
*   **Primary:** Pill-shaped, `primary` background with `on_primary` text. Use the gradient rule for Hover states.
*   **Secondary:** Pill-shaped, `primary_container` background. No border.
*   **Tertiary:** Text-only in `primary`, with an underline that appears only on hover.

### Cards & Lists
*   **Card Architecture:** No dividers. Use `Spacing 6` (2rem) as a minimum internal padding. 
*   **The "Vertical Breath":** To separate list items, use a `surface_container` background shift on hover rather than a line. This keeps the interface "open."

### Input Fields
*   **Styling:** Large `xl` (3rem) corner radius. Use `surface_container_highest` for the background. 
*   **States:** On focus, the background transitions to `surface_container_lowest` with a 2px `primary_fixed_dim` "Ghost Border."

### Chips
*   **Selection:** Use `primary_fixed` with `on_primary_fixed` text for active states. Use `surface_container_high` for inactive states.

---

## 6. Do’s and Don’ts

### Do:
*   **Do** use asymmetrical layouts. Let the mascot elements "peek" from the edges of containers to break the box.
*   **Do** use the `Spacing 16` and `20` tokens for section margins. Breathing room is our premium signature.
*   **Do** use `primary_container` as a highlight background for important text fragments to create a "marker highlight" effect.

### Don’t:
*   **Don’t** use pure black (#000000) or pure white (#FFFFFF) for everything. Stick to the `surface` and `on_surface` tokens to maintain the soft, tech-focused atmosphere.
*   **Don’t** use 90-degree corners. Even "square" elements should have at least a `sm` (0.5rem) radius to stay on-brand.
*   **Don’t** use high-contrast dividers. If you feel the need for a line, add more space instead.

---
**Director's Closing Note:** 
This system is designed to feel like a concierge, not a tool. Every interaction should feel soft to the touch and easy on the eyes. Use white space as a functional element—not just an absence of content, but a way to focus the user’s intent.