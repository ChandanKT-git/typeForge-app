import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Keyboard } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import AmbientBackground from "@/components/landing/AmbientBackground";
import InteractiveDemo from "@/components/landing/InteractiveDemo";
import StatsCounter from "@/components/landing/StatsCounter";

const CAPABILITIES = [
    {
        num: "01",
        title: "Concept-grounded passages",
        body: "Groq generates ASCII-clean technical prose or Q&A drills calibrated to your selected domain and difficulty.",
    },
    {
        num: "02",
        title: "Think-first active recall",
        body: "Q&A mode shows only the prompt first so you recall the answer before revealing and typing the model explanation.",
    },
    {
        num: "03",
        title: "Custom document RAG",
        body: "Upload PDFs, notes, or source files. Type raw passages directly or generate targeted drills from embedded chunks.",
    },
    {
        num: "04",
        title: "Keystroke telemetry",
        body: "Per-keystroke timestamps capture rolling WPM curves, strict accuracy, and character-level error heatmaps.",
    },
    {
        num: "05",
        title: "Mistake & concept debrief",
        body: "Every completed run surfaces weak keys, recurring error patterns, a concept recap, and suggested next topics.",
    },
    {
        num: "06",
        title: "Auto-adapting progression",
        body: "Difficulty and passage length recommendations adjust automatically from your recent 5 sessions.",
    },
];

export default function Landing() {
    const { user } = useAuth();
    const isAuthenticated = Boolean(user && typeof user === "object");

    return (
        <div className="tf-shell">
            <header className="sticky top-0 z-40 border-b border-forge-hairline bg-forge-ground/85 backdrop-blur-md">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2.5 group">
                        <span className="h-8 w-8 rounded-control bg-blue-600/15 border border-blue-500/30 grid place-items-center transition-colors group-hover:border-blue-400/60">
                            <Keyboard className="h-4 w-4 text-blue-400" />
                        </span>
                        <span className="font-mono text-sm tracking-tight font-medium">
                            <span className="text-zinc-100">Type</span>
                            <span className="text-blue-400">Forge</span>
                        </span>
                    </Link>
                    <div className="flex items-center gap-3">
                        {isAuthenticated ? (
                            <Link
                                to="/dashboard"
                                data-testid="landing-dashboard"
                                className="inline-flex items-center gap-1.5 text-sm font-mono bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-control transition-colors"
                            >
                                Go to Dashboard
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    data-testid="landing-login"
                                    className="text-sm font-mono text-zinc-400 hover:text-zinc-100 px-3.5 py-1.5 rounded-control hover:bg-white/5 transition-colors"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    to="/register"
                                    data-testid="landing-register"
                                    className="text-sm font-mono bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-control transition-colors"
                                >
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <section className="relative overflow-hidden">
                <AmbientBackground />
                <div className="max-w-6xl mx-auto px-6 pt-20 sm:pt-24 pb-20 relative">
                    <div className="text-label uppercase font-mono text-blue-400 mb-6">
                        Groq AI · Technical Typing & Active Recall
                    </div>

                    <h1 className="font-mono tracking-tighter text-4xl sm:text-5xl lg:text-6xl text-zinc-100 leading-[1.06] max-w-3xl font-semibold">
                        Type Real CS Concepts.
                        <br />
                        <span className="text-zinc-400">Retain What You Ship.</span>
                    </h1>

                    <p className="mt-6 max-w-xl text-zinc-400 text-base leading-relaxed">
                        TypeForge replaces random word lists with technically precise CS passages
                        and recall prompts across systems, databases, networking, AI/ML, and your
                        own uploaded documents.
                    </p>

                    <div className="mt-10 flex flex-col sm:flex-row gap-3.5">
                        <Link
                            to={isAuthenticated ? "/dashboard" : "/register"}
                            data-testid="hero-cta"
                            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 text-sm font-mono transition-colors"
                        >
                            {isAuthenticated ? "Open Dashboard" : "Start Practicing"}
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        {!isAuthenticated && (
                            <Link
                                to="/login"
                                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-control border border-forge-line bg-forge-surface2 hover:bg-forge-surface3 hover:border-forge-line-strong text-zinc-200 px-6 py-3 text-sm font-mono transition-colors"
                            >
                                I Have An Account
                            </Link>
                        )}
                    </div>

                    <InteractiveDemo />
                </div>
            </section>

            {/* Real Catalog Specifications */}
            <StatsCounter />

            {/* Architectural Hairline-Divided Capabilities Grid */}
            <section className="border-t border-forge-hairline">
                <div className="max-w-6xl mx-auto px-6 py-24">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                        <div>
                            <div className="text-label uppercase text-blue-400 font-mono mb-2">
                                System Architecture
                            </div>
                            <h2 className="font-mono text-2xl sm:text-3xl text-zinc-100 tracking-tight font-semibold">
                                Built For Deliberate Practice.
                            </h2>
                        </div>
                        <p className="text-sm text-zinc-400 max-w-md font-mono">
                            Every session logs keystroke timing, targets weak keys, and reinforces the concept you just typed.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-forge-hairline">
                        {CAPABILITIES.map((item) => (
                            <div
                                key={item.num}
                                className="p-7 border-r border-b border-forge-hairline bg-forge-ground hover:bg-forge-surface2 transition-colors"
                            >
                                <div className="font-mono text-xs text-blue-400 mb-4">
                                    {item.num}
                                </div>
                                <h3 className="font-mono text-zinc-100 text-base font-medium">
                                    {item.title}
                                </h3>
                                <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">
                                    {item.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="border-t border-forge-hairline bg-forge-surface1">
                <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                    <div>
                        <h2 className="font-mono text-2xl sm:text-3xl text-zinc-100 font-semibold tracking-tight">
                            Stop drilling throwaway words.
                        </h2>
                        <p className="text-zinc-400 mt-2 max-w-lg text-sm sm:text-base">
                            Practice typing speed directly on the engineering concepts and codebases you work with daily.
                        </p>
                    </div>
                    <Link
                        to={isAuthenticated ? "/dashboard" : "/register"}
                        className="inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 text-sm font-mono transition-colors shrink-0"
                    >
                        {isAuthenticated ? "Start A Run" : "Start Your First Run"}
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </section>

            <footer className="border-t border-forge-hairline py-8 bg-forge-ground">
                <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row gap-2 items-center justify-between text-xs font-mono text-zinc-400 text-center sm:text-left">
                    <span>TypeForge · 2026</span>
                    <span className="sm:text-right">Technical Typing & Active Recall Arena</span>
                </div>
            </footer>
        </div>
    );
}
