# AssistFlow AI - Premium Design System (Dark & Light Mode)

This document outlines the complete design system and styling architecture for **AssistFlow AI**, a modern Customer Support Intelligence Platform. The design system is engineered to feel equally premium, cohesive, and professionally polished in both Light Mode and Dark Mode, avoiding common pitfalls where light mode feels like an afterthought.

---

## 1. Complete Color Tokens

The palette is curated to reflect trust, customer success, and high-performance operations, utilizing an **Emerald-Teal-Cyan** gradient spectrum instead of standard AI blues.

| Token | Semantic Role | Dark Mode Value | Light Mode Value |
| :--- | :--- | :--- | :--- |
| `bg-base` | Core page layout background | `#0F172A` (Slate 900) | `#F8FAFC` (Slate 50) |
| `surface` | Sidebar, navigation, overlay container surface | `#1E293B` (Slate 800) | `#FFFFFF` (White) |
| `card` | Standard card container background | `#111827` (Gray 900) | `#FFFFFF` (White) |
| `primary` | Primary CTAs, active states, key highlight accents | `#10B981` (Emerald 500) | `#059669` (Emerald 600) |
| `secondary` | Secondary buttons, supporting actions, status accents | `#14B8A6` (Teal 500) | `#0D9488` (Teal 600) |
| `accent` | Decorative gradients, highlights, focus indicators | `#06B6D4` (Cyan 500) | `#0891B2` (Cyan 600) |
| `text-primary` | Headings, primary content, high-contrast labels | `#F8FAFC` (Slate 50) | `#0F172A` (Slate 900) |
| `text-secondary` | Supporting text, captions, metadata, description blocks | `#94A3B8` (Slate 400) | `#475569` (Slate 600) |
| `border-custom` | Structural dividers, grid borders, inputs, cards outline | `#334155` (Slate 700) | `#E2E8F0` (Slate 200) |
| `hover-custom` | Clickable card hover backdrops, interactive menu hovers | `#1E293B` (Slate 800) | `#F1F5F9` (Slate 100) |

### Chart & Status Indicator Colors
| Status | Semantic Role | Dark Mode Value | Light Mode Value |
| :--- | :--- | :--- | :--- |
| `success` | Positive trends, resolved states, active metrics | `#22C55E` (Green 500) | `#16A34A` (Green 600) |
| `warning` | Escalating items, caution warnings, SLA near-breach | `#F59E0B` (Amber 500) | `#D97706` (Amber 600) |
| `error` | High severity incidents, offline nodes, SLA breaches | `#EF4444` (Red 500) | `#DC2626` (Red 600) |
| `info` | Informational alerts, tooltips, neutral system notices | `#06B6D4` (Cyan 500) | `#0284C7` (Sky 600) |

---

## 2. CSS Variables

The system variables are declared inside `frontend/app/globals.css` to enable smooth transitions and dynamic re-theming.

```css
:root {
  /* Premium Light Mode Palette */
  --color-bg-base: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-card: #FFFFFF;
  --color-primary: #059669;
  --color-secondary: #0D9488;
  --color-accent: #0891B2;
  --color-text-primary: #0F172A;
  --color-text-secondary: #475569;
  --color-border-custom: #E2E8F0;
  --color-hover-custom: #F1F5F9;

  --color-success: #16A34A;
  --color-warning: #D97706;
  --color-error: #DC2626;
  --color-info: #0284C7;

  --background: var(--color-bg-base);
  --foreground: var(--color-text-primary);
}

.dark {
  /* Premium Dark Mode Palette */
  --color-bg-base: #0F172A;
  --color-surface: #1E293B;
  --color-card: #111827;
  --color-primary: #10B981;
  --color-secondary: #14B8A6;
  --color-accent: #06B6D4;
  --color-text-primary: #F8FAFC;
  --color-text-secondary: #94A3B8;
  --color-border-custom: #334155;
  --color-hover-custom: #1E293B;

  --color-success: #22C55E;
  --color-warning: #F59E0B;
  --color-error: #EF4444;
  --color-info: #06B6D4;

  --background: var(--color-bg-base);
  --foreground: var(--color-text-primary);
}
```

---

## 3. Tailwind Theme Configuration

AssistFlow AI utilizes **Tailwind CSS v4** where the design tokens and utilities are defined natively inside the CSS using `@theme`. We map standard Tailwind color utilities dynamically to our theme variables, enabling the system to re-theme automatically without layout shifts.

```css
@theme {
  /* Declare custom tokens */
  --color-primary: var(--color-primary);
  --color-secondary: var(--color-secondary);
  --color-accent: var(--color-accent);
  --color-bg-base: var(--color-bg-base);
  --color-surface: var(--color-surface);
  --color-card: var(--color-card);
  --color-border-custom: var(--color-border-custom);
  --color-hover-custom: var(--color-hover-custom);
  --color-text-primary: var(--color-text-primary);
  --color-text-secondary: var(--color-text-secondary);

  --color-success: var(--color-success);
  --color-warning: var(--color-warning);
  --color-error: var(--color-error);
  --color-info: var(--color-info);

  /* Override standard Tailwind classes dynamically based on the active theme variables */
  --color-slate-950: var(--color-bg-base);
  --color-slate-900: var(--color-card);
  --color-slate-800: var(--color-surface);
  --color-slate-700: var(--color-border-custom);
  
  --color-slate-100: var(--color-text-primary);
  --color-slate-400: var(--color-text-secondary);
  --color-slate-500: var(--color-text-secondary);

  --color-indigo-600: var(--color-primary);
  --color-indigo-500: var(--color-primary);
  --color-indigo-400: var(--color-secondary);
  
  --color-purple-600: var(--color-accent);
  --color-purple-500: var(--color-accent);

  --color-green-500: var(--color-success);
  --color-yellow-500: var(--color-warning);
  --color-red-500: var(--color-error);
  
  /* Smooth theme transition config */
  --animate-fade: fade 0.2s ease-in-out;
}
```

---

## 4. next-themes Setup

The theme provider wraps the entire application using Next.js client-side injection. This ensures no page flickers and automatically hydrates user preference from local storage.

### Client Wrapper Component (`frontend/components/Providers.tsx`)
```tsx
"use client";

import React, { useState } from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/hooks/useAuth";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <AuthProvider>{children}</AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
```

---

## 5. Theme Toggle Component

The toggle uses **Framer Motion** to animate the transitions between the Sun and Moon icons with scale, rotation, and opacity states. It is fully keyboard accessible (`aria-label="Toggle visual theme"`) and safe from SSR hydration mismatches.

### Component Code (`frontend/components/ThemeToggle.tsx`)
```tsx
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-xl border border-slate-700 bg-slate-900/40 flex items-center justify-center shrink-0">
        <div className="h-4 w-4 rounded-full bg-slate-800 animate-pulse" />
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="h-9 w-9 rounded-xl border border-slate-700 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 transition-all duration-200 flex items-center justify-center relative select-none shrink-0"
      aria-label="Toggle visual theme"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={isDark ? "dark" : "light"}
          initial={{ scale: 0.6, rotate: 90, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          exit={{ scale: 0.6, rotate: -90, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="flex items-center justify-center"
        >
          {isDark ? (
            <Sun className="h-4.5 w-4.5 text-yellow-500 fill-current" />
          ) : (
            <Moon className="h-4.5 w-4.5 text-indigo-600 fill-current" />
          )}
        </motion.div>
      </AnimatePresence>
    </button>
  );
}
```

---

## 6. Component Styling Guidelines

To maintain consistent visuals and proper contrast across components, developers must strictly adhere to the following styling specifications:

### Focus Rings & States
- **Focus Rings**: Standardize focus states using high-contrast borders and halos.
  - Class: `focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base focus-visible:outline-none`
- **Disabled State**: Reduce opacity and change pointer events.
  - Class: `disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed`
- **Active State**: Apply slight compression scale.
  - Class: `active:scale-[0.98] transition-transform`

### 1. Navbars & Sidebars
- **Dark Mode**: Translucent slate backdrop (`bg-slate-950/60 backdrop-blur-md`), dark borders (`border-slate-900`), items fade from slate text (`text-slate-400`) to white hover (`hover:text-white`).
- **Light Mode**: Translucent light base backdrop (`bg-white/70 backdrop-blur-md`), light borders (`border-slate-100`), items fade from dark slate text (`text-slate-600`) to primary green hover (`hover:text-primary`).

### 2. Dashboard & Knowledge Base Cards
- **Dark Mode**: Hard card boundaries (`bg-slate-900 border border-slate-800`), hover adds card elevation glows (`hover:border-slate-700/60 hover:shadow-lg hover:shadow-primary/5`).
- **Light Mode**: Solid white cards (`bg-white border border-slate-100`), hover adds soft elevation drop-shadows (`hover:shadow-md hover:border-slate-200/80`).

### 3. Data Tables
- **Dark Mode**: Header row (`bg-slate-900/65 text-slate-400 font-semibold border-b border-slate-800`), cell hover rows (`hover:bg-slate-900/30`).
- **Light Mode**: Header row (`bg-slate-50 text-slate-600 font-semibold border-b border-slate-100`), cell hover rows (`hover:bg-slate-50/50`).

### 4. Ticket Management (Kanban Board)
- **Dark Mode**: Column backdrops (`bg-slate-950/40 rounded-2xl border border-slate-900`), tickets use dark cards (`bg-slate-900 border-slate-800 hover:border-slate-700`), with status tags colored per priority.
- **Light Mode**: Column backdrops (`bg-slate-50/80 rounded-2xl border border-slate-100`), tickets use white cards (`bg-white border-slate-150 shadow-sm hover:shadow-md hover:border-slate-200`).

### 5. Forms, Inputs & Search Bars
- **Dark Mode**: Dark slate backdrops (`bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus:border-primary focus:bg-slate-950`).
- **Light Mode**: Cool white inputs (`bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary`).

### 6. Buttons
- **Primary (Action)**:
  - Dark: `bg-primary text-slate-950 hover:bg-primary/95 shadow-md shadow-primary/10`
  - Light: `bg-primary text-white hover:bg-primary/95 shadow-md shadow-primary/20`
- **Secondary (Outline)**:
  - Dark: `border border-slate-800 bg-slate-900/40 text-slate-300 hover:bg-slate-800 hover:text-white`
  - Light: `border border-slate-200 bg-white text-slate-650 hover:bg-slate-50 hover:text-slate-900`
- **Ghost**:
  - Dark: `text-slate-400 hover:bg-slate-900 hover:text-white`
  - Light: `text-slate-600 hover:bg-slate-50 hover:text-slate-900`

---

## 7. High-Fidelity Mockup Descriptions

To illustrate the seamless, flicker-free parity between both themes, these textual mockups specify the exact layer orders, borders, opacity masks, and colors used.

### Mockup A: High-Contrast Light Mode
- **Layout Structure**: 
  - **Outer Frame**: The layout is surrounded by a soft `#F8FAFC` background. Dynamic backdrop lighting features subtle `#0D9488` (Teal) blur spots set to 3% opacity. A very thin grid pattern covers the page in `#E2E8F0`.
  - **Sidebar**: Styled in pure white (`#FFFFFF`) with a clean right border in `#E2E8F0`. Sidebar tabs are formatted in `#475569` text; the active tab has a subtle background fill of `#059669` (Emerald 5% opacity) with a solid left indicator block.
- **Interactive Ticket Kanban Board**:
  - **Column Slots**: Three columns (New, In Progress, Resolved) set in `#F1F5F9` rounded-2xl panels. 
  - **Ticket Cards**: Pure white (`#FFFFFF`) rounded containers with custom outer borders in `#E2E8F0`. Text is rendered in sharp `#0F172A`. A priority tag for high priority has a clean pastel backdrop (`#DC2626` text with `#FEE2E2` background fill).
- **Dashboard Charts**:
  - **Chart Frame**: Recharts vectors drawn with `#0D9488` lines on a white grid, utilizing `#16A34A` dots for success resolution rates.

### Mockup B: Premium Dark Mode
- **Layout Structure**:
  - **Outer Frame**: Set in deep `#0F172A` (Slate 900) with dynamic lighting masks (`#10B981` at 8% opacity) casting soft radial emerald gradients across the hero dashboard section.
  - **Sidebar**: Glassmorphism layer in translucent `#1E293B/40` with a sharp right border in `#334155`. The active navigation item is filled with `#10B981` at 10% opacity, utilizing a bright emerald left-edge highlight line.
- **Interactive Ticket Kanban Board**:
  - **Column Slots**: Columns styled in `#111827/50` panels with `#334155` borders.
  - **Ticket Cards**: Deep charcoal cards (`#111827`) with `#334155` borders. Interactive hover triggers a bright cyan border glow (`#06B6D4` light overlay), with ticket descriptions rendered in `#F8FAFC` (Slate 50).
- **Dashboard Charts**:
  - **Chart Frame**: SVG paths rendered in `#14B8A6` (Teal) lines, set against a dark background grid with active dots highlighted in `#22C55E` (Success green).
