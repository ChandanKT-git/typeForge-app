import React from "react";

const CATALOG_SPECS = [
    { label: "CS Domains", value: 13, suffix: "", detail: "Programming, OS, DBMS, Networking, AI/ML & more" },
    { label: "Curated Topics", value: 163, suffix: "", detail: "Structured across 3 skill tiers" },
    { label: "Recall Modes", value: 2, suffix: "", detail: "Passage fluency & Q&A active recall" },
    { label: "Document RAG", value: 22, suffix: " formats", detail: "PDF, Markdown, Python, Go, TS & SQL" },
];

export default function StatsCounter() {
    return (
        <section className="border-t border-forge-hairline bg-forge-surface1">
            <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
                {CATALOG_SPECS.map((s) => (
                    <div key={s.label}>
                        <div className="font-mono text-2xl sm:text-3xl font-semibold text-zinc-100 tracking-tight tabular-nums">
                            {s.value.toLocaleString("en-US")}
                            {s.suffix}
                        </div>
                        <div className="mt-1.5 text-label uppercase text-blue-400 font-mono">
                            {s.label}
                        </div>
                        <div className="mt-1 text-xs text-zinc-400 leading-snug">
                            {s.detail}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
