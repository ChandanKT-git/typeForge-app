/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
    theme: {
        extend: {
            fontSize: {
                /* Canonical micro-label: uppercase eyebrows, field labels, stat
                   captions and table headers. One size and one tracking so the
                   ~50 ad-hoc text-[9/10/11px] + tracking-[0.18-0.25em] variants
                   collapse to a single, legible spec. */
                label: ["11px", { lineHeight: "1.4", letterSpacing: "0.18em" }],
            },
            fontFamily: {
                sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
                mono: ["'IBM Plex Mono'", "'JetBrains Mono'", "ui-monospace", "monospace"],
                code: ["'JetBrains Mono'", "'IBM Plex Mono'", "ui-monospace", "monospace"],
                display: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
            },
            colors: {
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
                popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
                primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
                secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
                muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
                accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
                destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                // Canonical surface scale (mirrors --tf-* in index.css). Prefer these in new code:
                // forge-ground, forge-surface1, forge-surface2, forge-surface3, forge-floating.
                // The duplicate keys below (bg, surface, elev, text) are legacy aliases.
                forge: {
                    void: "#050507",
                    bg: "#09090B",
                    ground: "#09090B",
                    surface1: "#0C0C0F",
                    surface: "#101014",
                    surface2: "#101014",
                    elev: "#141419",
                    surface3: "#141419",
                    floating: "#1C1C21",
                    line: "rgba(255,255,255,0.08)",
                    // Canonical 3-step hairline scale for borders and dividers.
                    // Everything subtle is 0.06, everything structural is 0.10.
                    hairline: "rgba(255, 255, 255, 0.06)",
                    "line-strong": "rgba(255, 255, 255, 0.20)",
                    ink: "#F4F4F5",
                    text: "#F4F4F5",
                    muted: "#A1A1AA",
                    dim: "#71717A",
                    blue: "#3B82F6",
                    blueHi: "#60A5FA",
                    blueDeep: "#2563EB",
                    green: "#10B981",
                    rose: "#F43F5E",
                    amber: "#F59E0B",
                },
                chart: {
                    "1": "hsl(var(--chart-1))",
                    "2": "hsl(var(--chart-2))",
                    "3": "hsl(var(--chart-3))",
                    "4": "hsl(var(--chart-4))",
                    "5": "hsl(var(--chart-5))",
                },
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
                /* Canonical 3-step radius scale: cards 14px, controls 10px, chips 6px. */
                card: "14px",
                control: "10px",
                chip: "6px",
            },
            keyframes: {
                "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
                "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
                caretBlink: { "0%,49%": { opacity: 1 }, "50%,100%": { opacity: 0.18 } },
                fadeUp: { from: { opacity: 0, transform: "translateY(8px)" }, to: { opacity: 1, transform: "translateY(0)" } },
                shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
                letterShake: {
                    "0%,100%": { transform: "translateX(0)" },
                    "25%": { transform: "translateX(-1.5px)" },
                    "75%": { transform: "translateX(1.5px)" },
                },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
                "caret-blink": "caretBlink 1s steps(2, end) infinite",
                "fade-up": "fadeUp 0.28s cubic-bezier(0.22, 1, 0.36, 1) both",
                "letter-shake": "letterShake 0.16s ease-in-out",
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
};
