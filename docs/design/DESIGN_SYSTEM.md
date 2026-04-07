# Design System - Zeno School Management Platform

> **Note**: See [docs/architecture/DESIGN_GUIDELINES.md](../architecture/DESIGN_GUIDELINES.md) for the authoritative design reference. This document covers the visual design tokens; the guidelines document covers component usage patterns, page types, and architectural rules.

## Overview

This design system defines a modern, minimal, and compact visual language for the Zeno School Management Platform. It emphasizes clarity, efficiency, and consistency while maintaining professional aesthetics.

## Design Principles

1. **Minimalism**: Clean, uncluttered interfaces with purposeful whitespace
2. **Compactness**: Efficient use of space without sacrificing readability
3. **Consistency**: Uniform patterns across all modules and components
4. **Accessibility**: WCAG 2.1 AA compliant with proper contrast and keyboard navigation
5. **Performance**: Lightweight styles with smooth, subtle transitions

## Color Palette

### Primary Colors
```css
Primary Blue (Indigo):
- 500: #6366f1 (Main brand color)
- 600: #4f46e5 (Primary buttons, active states)
- 700: #4338ca (Hover states)
```

### Neutral Grays
```css
Gray Scale (Modern neutral):
- 50: #fafafa (Background)
- 100: #f5f5f5 (Secondary background)
- 200: #e5e5e5 (Borders)
- 300: #d4d4d4 (Disabled states)
- 500: #737373 (Secondary text)
- 600: #525252 (Primary text)
- 900: #171717 (Headings)
```

### Status Colors
```css
Success: Emerald
- 50: bg-emerald-50
- 700: text-emerald-700

Warning: Amber
- 50: bg-amber-50
- 700: text-amber-700

Error: Red
- 50: bg-red-50
- 700: text-red-700

Info: Blue
- 50: bg-blue-50
- 700: text-blue-700
```

## Typography

### Font Stack
```css
font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
```

### Font Sizes (Compact Scale)
```css
- xs: 11px / 1rem line-height
- sm: 13px / 1.25rem line-height
- base: 14px / 1.5rem line-height (default)
- lg: 16px / 1.5rem line-height
- xl: 18px / 1.75rem line-height
- 2xl: 24px / 2rem line-height
- 3xl: 30px / 2.25rem line-height
```

### Font Weights
- Regular: 400 (body text)
- Medium: 500 (labels, secondary headings)
- Semibold: 600 (primary headings, emphasis)
- Bold: 700 (only for large stats/numbers)

## Spacing System

### Compact Spacing Scale
```css
0.5: 2px   (0.125rem) - Minimal gaps
1: 4px     (0.25rem)  - Tight spacing
1.5: 6px   (0.375rem) - Small gaps
2: 8px     (0.5rem)   - Default small spacing
2.5: 10px  (0.625rem) - Medium-small
3: 12px    (0.75rem)  - Standard spacing
4: 16px    (1rem)     - Large spacing
6: 24px    (1.5rem)   - Extra large spacing
```

### Layout Spacing
- **Card padding**: p-4 (16px) or p-3 (12px) for tight layouts
- **Section gaps**: space-y-4 or space-y-3
- **Grid gaps**: gap-3 or gap-2

## Border Radius

### Refined Radius Scale
```css
- sm: 4px    - Minimal rounding
- DEFAULT: 6px - Small elements
- md: 8px    - Input fields, badges
- lg: 10px   - Cards, buttons (primary)
- xl: 12px   - Large cards (rare)
```

**Usage Guidelines:**
- Cards: `rounded-lg` (10px)
- Buttons: `rounded-lg` (10px)
- Inputs: `rounded-lg` (10px)
- Badges: `rounded-md` (8px)
- Avatars: `rounded-lg` (10px)

## Shadows

### Subtle Shadow System
```css
xs: 0 1px 2px rgba(0,0,0,0.03)      - Minimal depth
sm: 0 1px 3px rgba(0,0,0,0.05)      - Slight elevation
DEFAULT: 0 2px 4px rgba(0,0,0,0.04) - Standard cards
md: 0 4px 8px rgba(0,0,0,0.06)      - Hover states
lg: 0 8px 16px rgba(0,0,0,0.08)     - Modals, popovers
```

**Usage:**
- Cards at rest: `shadow-xs`
- Cards on hover: `shadow-sm`
- Dropdowns/Modals: `shadow-lg`

## Component Library

### 1. Buttons

#### Primary Button
```jsx
<button className="btn-primary">
  Action
</button>
```
**Specs:**
- Padding: px-3 py-1.5
- Border radius: rounded-lg
- Font: text-sm font-medium
- Shadow: shadow-xs
- Transition: all 150ms

#### Secondary Button
```jsx
<button className="btn-secondary">
  Action
</button>
```

#### Ghost Button
```jsx
<button className="btn-ghost">
  Action
</button>
```

#### Size Variants
```jsx
<button className="btn-primary btn-sm">Small</button>
<button className="btn-primary">Default</button>
<button className="btn-primary btn-lg">Large</button>
```

### 2. Cards

#### Basic Card
```jsx
<div className="card">
  <!-- Content -->
</div>
```
**Specs:**
- Background: bg-white
- Border: border border-gray-200/80
- Border radius: rounded-lg
- Shadow: shadow-xs

#### Hoverable Card
```jsx
<div className="card-hover">
  <!-- Content -->
</div>
```
Adds smooth hover effect with shadow-sm and border-gray-300

#### Interactive Card
```jsx
<div className="card-interactive">
  <!-- Content -->
</div>
```
Includes hover effects + active scale animation

### 3. Badges

#### Status Badges
```jsx
<span className="badge-success">Active</span>
<span className="badge-warning">Pending</span>
<span className="badge-error">Inactive</span>
<span className="badge-info">Draft</span>
<span className="badge-neutral">Archived</span>
```

**Specs:**
- Padding: px-2 py-0.5
- Font: text-xs font-medium
- Border radius: rounded-md
- Border: border (subtle)

#### Small Badge
```jsx
<span className="badge-sm badge-success">New</span>
```

### 4. Input Fields

#### Text Input
```jsx
<input type="text" className="input" placeholder="Enter text..." />
```

**Specs:**
- Padding: px-3 py-1.5
- Border: border-gray-200
- Border radius: rounded-lg
- Font: text-sm
- Focus: ring-2 ring-primary-500/20

#### Select Dropdown
```jsx
<select className="select">
  <option>Option 1</option>
</select>
```

### 5. Icon Badges

Circular/rounded containers for icons with colored backgrounds.

```jsx
<div className="icon-badge icon-badge-sm bg-emerald-50 text-emerald-700">
  <Icon size={16} />
</div>

<div className="icon-badge icon-badge-md bg-primary-50 text-primary-600">
  <Icon size={20} />
</div>

<div className="icon-badge icon-badge-lg bg-red-50 text-red-700">
  <Icon size={24} />
</div>
```

**Sizes:**
- sm: w-8 h-8 (icon: 16px)
- md: w-10 h-10 (icon: 20px)
- lg: w-12 h-12 (icon: 24px)

### 6. Statistics Display

```jsx
<div>
  <p className="stat-value">1,234</p>
  <p className="stat-label">Total Students</p>
</div>
```

**Specs:**
- Value: text-2xl font-semibold text-gray-900
- Label: text-xs text-gray-500 font-medium

### 7. Section Headers

```jsx
<h3 className="section-header">Section Title</h3>
<p className="section-subheader">Optional subtitle</p>
```

## Layout Components

### Sidebar

**Dimensions:**
- Expanded: w-60 (240px)
- Collapsed: w-16 (64px)
- Height: h-14 (56px) for header

**Navigation Items:**
- Padding: px-2 py-1.5
- Gap: gap-2
- Border radius: rounded-lg
- Font: text-sm font-medium
- Icon size: 18px (parent), 16px (child)

### Header

**Dimensions:**
- Height: h-14 (56px)
- Padding: px-4

**Search Input:**
- Width: w-56 (224px)
- Padding: px-3 py-1.5

### Main Content

**Container:**
- Padding: p-6 or p-4 for compact
- Background: bg-gray-50
- Gap between sections: space-y-4

## Icon Guidelines

### Icon Library
Using **Lucide React** throughout the application.

### Icon Sizes
```css
- 12px: Trend indicators, micro icons
- 14px: Button icons, small UI elements
- 16px: Badge icons, list items
- 18px: Sidebar icons, input icons
- 20px: Card headers, medium emphasis
- 24px: Large stats, hero sections
```

### Stroke Width
```css
- 1.5: Default for most icons
- 2: Active/selected states, emphasis
```

## Transitions & Animations

### Standard Transitions
```css
transition-all duration-150  // Fast interactions (buttons, hover)
transition-all duration-200  // Standard (cards, modals)
transition-all duration-300  // Slow (page transitions)
```

### Hover States
- Buttons: Darken background by 1 shade
- Cards: Add shadow-sm, darken border
- Interactive items: bg-gray-50 or bg-gray-100

### Active States
- Buttons: Scale down slightly (scale-[0.98])
- Cards: Scale down (scale-[0.99])

## Responsive Breakpoints

```css
sm: 640px   // Mobile landscape
md: 768px   // Tablet
lg: 1024px  // Desktop
xl: 1280px  // Large desktop
```

### Grid Patterns
```jsx
// Stats Grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">

// Content Grid
<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

// Action Grid
<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
```

## Accessibility

### Color Contrast
All text meets WCAG AA standards:
- Normal text (14px+): 4.5:1 minimum
- Large text (18px+): 3:1 minimum

### Focus Indicators
```css
.focus-ring {
  focus:outline-none
  focus:ring-2
  focus:ring-primary-500/20
  focus:ring-offset-1
}
```

### Semantic HTML
- Use proper heading hierarchy (h1 → h2 → h3)
- Use `<button>` for clickable actions
- Use `<nav>` for navigation
- Use `<main>` for main content

### Keyboard Navigation
- All interactive elements must be keyboard accessible
- Tab order should follow visual flow
- Escape key closes modals/dropdowns

## Best Practices

### Do's ✓
- Use design system classes whenever possible
- Maintain consistent spacing (multiples of 4px)
- Use semantic color names (success, warning, error)
- Keep border radius consistent within component types
- Use icon-badge for all colored icon containers
- Apply hover states to all interactive elements

### Don'ts ✗
- Don't use inline styles
- Don't use arbitrary values (use spacing scale)
- Don't mix rounded-2xl with rounded-lg inconsistently
- Don't use heavy shadows (avoid shadow-xl)
- Don't use font weights above 700
- Don't use colors outside the design system

## Migration Guide

### From Old Design to New Design

**Border Radius:**
```diff
- rounded-2xl (16px)
+ rounded-lg (10px)

- rounded-xl (12px)
+ rounded-lg (10px)
```

**Padding:**
```diff
- p-6 (24px)
+ p-4 (16px) or p-3 (12px)

- p-5 (20px)
+ p-4 (16px)
```

**Gaps:**
```diff
- gap-4 (16px)
+ gap-3 (12px) or gap-2 (8px)

- space-y-6
+ space-y-4 or space-y-3
```

**Shadows:**
```diff
- shadow-lg
+ shadow-sm or shadow-md

- shadow-xl
+ shadow-lg
```

**Font Sizes:**
```diff
- text-lg (18px)
+ text-sm (13px) or text-base (14px)

- text-3xl (30px)
+ text-2xl (24px)
```

## Component Examples

### Dashboard Stat Card
```jsx
<div className="card-hover p-4">
  <div className="flex items-start justify-between mb-3">
    <div className="icon-badge icon-badge-md bg-primary-50 text-primary-600">
      <Users size={20} strokeWidth={2} />
    </div>
    <span className="badge-success">+12%</span>
  </div>
  <p className="stat-value">1,234</p>
  <p className="stat-label">Active Students</p>
</div>
```

### Student Card (Grid View)
```jsx
<div className="card-interactive p-4">
  <div className="flex items-start gap-3">
    <div className="w-11 h-11 rounded-lg bg-primary-600 text-white font-semibold text-sm flex items-center justify-center">
      JD
    </div>
    <div className="flex-1">
      <h3 className="text-sm font-semibold text-gray-900">John Doe</h3>
      <p className="text-xs text-gray-500">MAT-2024-001</p>
    </div>
    <span className="badge-success">Active</span>
  </div>
  <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-gray-200">
    <div className="text-center">
      <p className="text-base font-semibold text-primary-600">3.8</p>
      <p className="text-xs text-gray-500">GPA</p>
    </div>
    <div className="text-center">
      <p className="text-base font-semibold text-emerald-700">92%</p>
      <p className="text-xs text-gray-500">Attendance</p>
    </div>
    <div className="text-center">
      <p className="text-base font-semibold text-gray-900">45</p>
      <p className="text-xs text-gray-500">Credits</p>
    </div>
  </div>
</div>
```

### Page Layout
```jsx
<div className="space-y-4">
  {/* Page Header */}
  <div className="flex items-center justify-between">
    <div>
      <h1 className="section-header">Students</h1>
      <p className="section-subheader">Manage all enrolled students</p>
    </div>
    <div className="flex gap-2">
      <button className="btn-secondary">
        <Download size={14} />
        Export
      </button>
      <button className="btn-primary">
        <Plus size={14} />
        Add Student
      </button>
    </div>
  </div>

  {/* Content Cards */}
  <div className="card p-4">
    {/* Card content */}
  </div>
</div>
```

## Resources

### Tailwind Config
Full configuration available in `/tailwind.config.js`

### Global Styles
Component definitions in `/src/index.css`

### Icons
[Lucide React Documentation](https://lucide.dev/icons/)

### Typography
[Inter Font Family](https://fonts.google.com/specimen/Inter)

---

**Last Updated**: January 2026
**Version**: 2.0 (Modern Compact Redesign)
