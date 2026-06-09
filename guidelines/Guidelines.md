# NEXUS HOME — Design System Guidelines

## Aesthetic Stance
**Data-dense terminal** (Bloomberg Terminal / FlightRadar reference). This is a professional IoT control portal used in dim environments. Every design decision should favour information density, functional colour coding, and precision over decoration.

## Palette
- **Background**: `#07091a` (deep navy) — Tailwind `bg-background`
- **Card surfaces**: `#0c1225` — Tailwind `bg-card`
- **Primary accent**: `#06b6d4` (cyan-500) — Tailwind `bg-primary / text-primary`
- **Sidebar**: `#060816` — Tailwind `bg-sidebar`
- **Status: Online**: `text-green-400`
- **Status: Offline**: `text-red-400`
- **Status: Warning**: `text-amber-400`
- **Status: Triggered/Active**: `text-primary` (cyan)
- **Muted text**: `text-muted-foreground` (`#4d6080`)

Never use raw hex values — always reference CSS variables via Tailwind utility classes.

## Typography
- **Headings (h1–h4)**: Rajdhani — condensed, technical. Uppercase with `letter-spacing: 0.05em+`.
- **Body/UI chrome**: system-ui — clean and readable at small sizes.
- **Data, status labels, codes, readings**: JetBrains Mono — `font-family: 'JetBrains Mono', monospace`; use for IPs, timestamps, readings, percentages, firmware versions.

## Component Patterns
- **Cards**: `bg-card border border-border rounded-xl` — subtle borders, no heavy shadows.
- **Active state cards**: add `border-primary/20 bg-primary/5` for glowing highlighted state.
- **Status badges**: always use `bg-{color}/10 text-{color} border-{color}/25` pattern for coloured pill badges.
- **Nav items (active)**: `bg-sidebar-accent text-sidebar-primary border-l-2 border-sidebar-primary`.
- **Switches**: use the shadcn `<Switch>` component — never build custom toggles.
- **Buttons (primary)**: `bg-primary text-primary-foreground hover:bg-primary/90`.

## Layout
- Sidebar fixed 224px, dark (`bg-sidebar`), left-anchored.
- Main content: `flex-1 overflow-y-auto bg-background`.
- Page padding: `p-6`.
- Section spacing: `space-y-5` or `space-y-6`.
- Grid cards: use `grid-cols-2 lg:grid-cols-4` for stat rows; `grid-cols-1 lg:grid-cols-5` for split panels.

## Data Display Rules
- Use `font-family: 'JetBrains Mono', monospace` for all numeric data, IPs, timestamps, firmware versions, signal %, sensor readings.
- Large metric numbers: Rajdhani 700 weight, 22–28px.
- Section labels / column headers: JetBrains Mono, 9–10px, uppercase, letter-spacing 0.08em, `text-muted-foreground`.

## Recharts Configuration
- Grid: `strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"`.
- Axis ticks: `fill: '#4d6080', fontSize: 9, fontFamily: "'JetBrains Mono', monospace"`.
- Tooltip: `background: '#0c1225', border: '1px solid rgba(255,255,255,0.08)'`.
- Primary line/area: `#06b6d4` (cyan).

## Do Not
- Never use raw hex values in className or style props — map through CSS variable tokens.
- Never use `lucide-react` as default for nav; always check theme tokens first.
- Never exceed 3 primary-coloured elements per view — keep cyan accent intentional.
- Never show lorem ipsum — use realistic smart home data (device names, readings, timestamps).
