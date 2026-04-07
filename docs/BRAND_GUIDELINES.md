# Zeno Brand Guidelines

Quick-reference for developers working on the Zeno platform UI.

---

## 1. Brand Identity

| Element | Value |
|---------|-------|
| **Name** | Zeno |
| **Tagline (primary)** | L'OS de votre campus |
| **Tagline (secondary)** | On connecte tout un campus |
| **Mascot** | Android/robot character ("Zeno") |
| **Personality** | Modern, peaceful, futuristic, minimal |

Zeno is a campus operating system, not a simple school app. All copy and visuals should reflect that positioning.

---

## 2. Color Palette

### Brand Accents (Zeno theme)

| Token | CSS Variable | Hex | Usage |
|-------|-------------|-----|-------|
| **Sage Green (primary)** | `--accent-primary` | `#ADD8CE` | Primary accent, CTAs, sidebar logo area, hover highlights |
| **Dark Sage (secondary)** | `--accent-secondary` | `#5a9e8f` | Active nav items, links, section tags, secondary buttons |
| **Accent Glow** | `--accent-glow` | `rgba(173,216,206,0.15)` | Hover backgrounds on landing |

### Semantic Colors

| Token | CSS Variable | Hex | Usage |
|-------|-------------|-----|-------|
| Info | `--accent-info` | `#38BDF8` | Informational badges, tooltips |
| Warning | `--accent-warning` | `#F59E0B` | Warnings, pending states |
| Error | `--accent-error` | `#EF4444` | Errors, destructive actions |
| Success | `--accent-success` | `#10b981` | Confirmations, completed states |

### Secondary Palette (Sky Blue — Zeno's face)

Used sparingly for illustrations and secondary visuals. Defined in `tailwind.config.js` under `secondary`:

| Scale | Hex |
|-------|-----|
| 400 | `#38bdf8` |
| 500 | `#0ea5e9` |
| 600 | `#0284c7` |

### Backgrounds

| Token | CSS Variable | Hex | Usage |
|-------|-------------|-----|-------|
| Base | `--bg-base` | `#FFFFFF` | Page background |
| Surface | `--bg-surface` | `#FAFBFA` | Card / panel background |
| Elevated | `--bg-elevated` | `#F3F6F5` | Hover states, nested surfaces |

### Text

| Token | CSS Variable | Hex |
|-------|-------------|-----|
| Primary | `--text-primary` | `#1a1a2e` |
| Secondary | `--text-secondary` | `#4a4a5a` |
| Tertiary | `--text-tertiary` | `#7a7a8a` |
| Muted | `--text-muted` | `#ababba` |
| On-accent | `--text-on-accent` | `#1a1a2e` |

### Borders

| Token | CSS Variable | Hex |
|-------|-------------|-----|
| Subtle | `--border-subtle` | `#F0F0F0` |
| Default | `--border-default` | `#E5E5E5` |
| Strong | `--border-strong` | `#D4D4D4` |

### Dark Theme (`data-theme="zeno-dark"`)

The sage green accent (`#ADD8CE`) remains constant across light and dark themes. Backgrounds shift to `#0f1419` / `#161c24` / `#1e2630`. See `src/index.css` lines 155-200 for full dark palette.

### Epitech Theme (`data-theme="epitech"`)

A separate theme using Epitech's electric blue (`#013AFB`) and IBM Plex Sans font. This replaces sage green with Epitech branding. Do not mix Zeno sage colors with the Epitech theme.

---

## 3. Typography

| Property | Value |
|----------|-------|
| **Primary font** | Inter (weights: 400, 500, 600, 700, 800, 900) |
| **Monospace** | JetBrains Mono / Fira Code |
| **Epitech theme font** | IBM Plex Sans |
| **Display font** | Anton (landing page headlines only) |

### Font Sizes (Tailwind scale)

| Class | Size | Line Height |
|-------|------|-------------|
| `text-xs` | 0.75rem (12px) | 1rem |
| `text-sm` | 0.8125rem (13px) | 1.25rem |
| `text-base` | 0.875rem (14px) | 1.5rem |
| `text-lg` | 1rem (16px) | 1.5rem |
| `text-xl` | 1.125rem (18px) | 1.75rem |
| `text-2xl` | 1.25rem (20px) | 1.75rem |
| `text-3xl` | 1.75rem (28px) | 2.25rem |

Base body font-size is **14px** with line-height **1.55**.

The `--font-mono` CSS variable is set to Inter (not a monospace font despite the name) so theme switching works at runtime via Tailwind's `font-sans` class.

---

## 4. Logo Usage

### Components

| Component | Default Size | Border Radius | Import |
|-----------|-------------|---------------|--------|
| `ZenoLogo` | 44x44 | 10px (>32px) or 6px | `import { ZenoLogo } from '../components/ui/ZenoLogo'` |
| `ZenoLogoMini` | 28x28 | 6px | `import { ZenoLogoMini } from '../components/ui/ZenoLogo'` |

Both components render the same image (`/public/zeno-new-logo.png`) at different sizes via the `size` prop.

### Files

| File | Purpose |
|------|---------|
| `/public/zeno-new-logo.png` | Main logo (android mascot) |
| `/public/zeno-new-favicon.png` | Favicon variant |

### Guidelines

- **Minimum size**: 28px (use `ZenoLogoMini` for anything below 44px).
- **Spacing**: The sidebar logo area uses the sage green background (`#ADD8CE`) with the logo at 44px. Always give the logo breathing room.
- **Contexts**: Sidebar header, login page, landing page hero. The logo should never float unsupported in white space without a branded container.
- **Do not** manually reference image paths in JSX. Always use the `ZenoLogo` or `ZenoLogoMini` components, which handle `BASE_URL` resolution.

---

## 5. Component Patterns

The design system is documented in detail in `docs/architecture/DESIGN_GUIDELINES.md`. Below are brand-specific visual patterns.

### Cards
- `rounded-lg bg-white` (radius 12px via Tailwind `lg`)
- No box-shadow by default (shadow is disabled in Tailwind config)
- Landing page cards: `rounded-2xl` with hover shadow

### Sidebar Logo Area
```css
background: #ADD8CE;
border-bottom: 1px solid rgba(173,216,206,0.4);
```
Text in the logo area uses `--text-primary` (`#1a1a2e`) — dark on sage green.

### Active Navigation
Active sidebar links use `--accent-secondary` (`#5a9e8f`) for text color.

### Buttons
- Primary CTA: sage green accent background
- Links and interactive text: `--accent-secondary` color
- Hover states on landing: border transitions to `--accent` color

### Animations
Three standard animations are defined in Tailwind config:
- `fade-in` (0.15s ease-out)
- `slide-up` (0.15s ease-out, 4px Y translate)
- `slide-in` (0.18s ease-out, 6px X translate)

### Spacing Scale
Use the custom Tailwind spacing tokens: `xs` (4px), `sm` (6px), `md` (8px), `lg` (12px), `xl` (16px), `2xl` (24px), `3xl` (32px).

---

## 6. Do's and Don'ts

### Do

- Use `ZenoLogo` / `ZenoLogoMini` components for all logo rendering
- Use CSS variables (`var(--accent-primary)`) or Tailwind tokens (`bg-accent-primary`) for brand colors
- Keep the sage green accent consistent across light and dark themes
- Reference `docs/architecture/DESIGN_GUIDELINES.md` for component rules
- Use Inter as the default body/heading font
- Use the `section-tag` class pattern (uppercase, letter-spaced, `--accent-secondary`) for section labels

### Don't

- Use hardcoded hex values like `#ADD8CE` in components — always go through CSS variables or Tailwind classes
- Mix Zeno sage green with the Epitech blue theme — they are separate `data-theme` contexts
- Use "Epitech Africa" branding in the Zeno UI (Zeno is the product name)
- Add box-shadows to cards in the app (shadows are disabled; only the landing page uses them)
- Use raw `<img>` tags for the logo — use the components
- Override `--font-mono` per-component — change it at the theme level if needed
