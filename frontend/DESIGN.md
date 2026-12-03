# TypeForge UI Anti-Slop Design Guardrails (`DESIGN.md`)

To keep TypeForge looking like a precision engineering tool rather than generic LLM boilerplate:

1. **Banned Colors & Gradients**
   - Do **not** use purple/violet/indigo gradients (`from-purple-*`, `from-indigo-*`, `from-violet-*`, `#8B5CF6`) or gradient-clipped hero headlines (`bg-clip-text text-transparent`).
   - Primary accent is strictly **Forge Blue (`#3B82F6`)** with semantic Emerald (`#10B981`), Amber (`#F59E0B`), and Rose (`#F43F5E`) used exclusively for live telemetry, status, and feedback.

2. **No Blurred Orbs, Floating Dust, or Fake Chrome**
   - Do **not** place decorative `blur-[100px]` ambient orbs, floating ambient dot particles, or fake macOS red/yellow/green traffic-light dots on cards.
   - Use solid architectural surfaces (`#09090B` ground, `#101014` card surface, `1px` crisp hairlines) and reserve `backdrop-filter: blur()` for sticky headers and modal overlays only.

3. **No Uniform "Icon-in-Square Bento Card" Slop or Ornamental Side Bars**
   - Vary section structure using hairline-divided architectural grids, typographic rows, and functional controls rather than repeating identical `rounded-2xl` cards with icon boxes or decorative `4px` colored side bars.

4. **Zero Fabricated Metrics or Ephemeral Badges**
   - Never hardcode vanity counters (`12,500+ users`, `99.9% satisfaction`) or fake unpersisted achievement pills. Every metric displayed must come from real catalog counts or persisted session data.

5. **Direct, Engineering-First Microcopy**
   - Avoid hype filler ("at the speed of light", "unlock your potential", "level up — for real"). Write concise, factual technical copy.

6. **Top 1% Craft Standards**
   - **Contrast & Halation**: Primary ink `#F4F4F5` (off-white, zero glare); secondary readable labels minimum `#9CA3AF` / `zinc-400` (>= 4.5:1 WCAG AA on `#101014`).
   - **Keyboard-First Navigation**: Global `Cmd+K` / `Ctrl+K` command palette (`CommandPalette.jsx`) and `Cmd+Enter` session launch on Dashboard.
   - **Tabular Alignment & Concentric Radii**: `tabular-nums` on every counter/table column; `14px` outer card radius paired with `8px`/`10px` inner controls.
   - **Media-Aware Interactions**: Gate hover effects with `@media (hover: hover)` and honor `prefers-reduced-motion`.
