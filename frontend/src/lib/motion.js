/**
 * Motion system — one vocabulary for the whole app.
 *
 * Three timings cover every non-physics transition; two springs cover pointer
 * interaction; three caret springs are kept exact because they drive the
 * keystroke feel. Import from here instead of hand-tuning stiffness/duration
 * inline, so unrelated surfaces move in the same rhythm.
 */

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

/* ── The three timings (seconds) ──────────────────────────────────────────
   fast · micro hand-offs, exits               (0.18s)
   base · entrances, staggers, default state   (0.28s)
   slow · section reveals, data fills          (0.40s)                     */
export const DUR = { fast: 0.18, base: 0.28, slow: 0.4 };

export const TRANSITION_FAST = { duration: DUR.fast, ease: EASE_OUT_EXPO };
export const TRANSITION_BASE = { duration: DUR.base, ease: EASE_OUT_EXPO };
export const TRANSITION_SLOW = { duration: DUR.slow, ease: EASE_OUT_EXPO };

/* ── Interaction springs ───────────────────────────────────────────────── */
export const SPRING_HOVER = { type: "spring", stiffness: 420, damping: 28 };
export const SPRING_TAP = { type: "spring", stiffness: 500, damping: 30 };

/* ── Typing caret physics (kept exact — tuned to the character advance) ── */
export const SPRING_CARET_LINE = { type: "spring", stiffness: 520, damping: 42 };
export const SPRING_CARET_GLOW = { type: "spring", stiffness: 360, damping: 34, mass: 0.6 };
export const SPRING_CARET = { type: "spring", stiffness: 820, damping: 50, mass: 0.45 };

/* ── Composed presets ──────────────────────────────────────────────────── */

// Snappy compositor-only page transition (no expensive filter blur passes)
export const pageEnter = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -4 },
    transition: TRANSITION_FAST,
};

export const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.045,
            delayChildren: 0.03,
        },
    },
};

export const staggerItem = {
    hidden: { opacity: 0, y: 12 },
    visible: {
        opacity: 1,
        y: 0,
        transition: TRANSITION_BASE,
    },
};

export const cardHover = {
    whileHover: {
        y: -2,
        transition: SPRING_HOVER,
    },
    whileTap: { scale: 0.99 },
};

export const buttonTap = {
    whileHover: { y: -1 },
    whileTap: { scale: 0.97 },
    transition: SPRING_TAP,
};

export const scrollReveal = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: TRANSITION_SLOW,
};
