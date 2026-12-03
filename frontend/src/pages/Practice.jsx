import React, { useEffect, useState, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "@/lib/api";
import Layout from "@/components/Layout";
import TypingArena from "@/components/TypingArena";
import { SkeletonLines } from "@/components/ui/ShimmerSkeleton";
import { ArrowLeft, RotateCcw, Loader2, HelpCircle, Eye } from "lucide-react";
import { toast } from "sonner";

const ACTIVE_SESSION_KEY = "tf_active_practice";

function loadSavedPractice() {
    try {
        const raw = sessionStorage.getItem(ACTIVE_SESSION_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

export default function Practice() {
    const location = useLocation();
    const navigate = useNavigate();
    const initial = location.state?.text ? location.state : loadSavedPractice();

    const [text, setText] = useState(initial.text || "");
    const [question, setQuestion] = useState(initial.question || null);
    const [mode, setMode] = useState(initial.mode || (initial.question ? "qa" : "passage"));
    const [domain] = useState(initial.domain || "Programming");
    const [topic] = useState(initial.topic || "");
    const [difficulty] = useState(initial.difficulty || "Intermediate");
    const [length] = useState(initial.length || "medium");
    const [includeCode] = useState(!!initial.include_code);

    const [phase, setPhase] = useState(initial.question ? "recall" : "typing");
    const recallStartedAtRef = useRef(Date.now());
    const [recallMs, setRecallMs] = useState(null);

    const [live, setLive] = useState({ wpm: 0, accuracy: 100, elapsedSec: 0, progress: 0 });
    const [submitting, setSubmitting] = useState(false);
    const [loadingNew, setLoadingNew] = useState(false);
    const [arenaKey, setArenaKey] = useState(0);
    const [announcement, setAnnouncement] = useState("");

    const [caretStyle] = useState(
        () => localStorage.getItem("tf_caret_style") || "bar"
    );
    const [fontSize] = useState(
        () => localStorage.getItem("tf_arena_size") || "md"
    );

    const persistPrompt = useCallback((promptState) => {
        try {
            sessionStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(promptState));
        } catch {
            /* ignore storage errors */
        }
    }, []);

    useEffect(() => {
        if (location.state?.text) {
            persistPrompt(location.state);
        }
    }, [location.state, persistPrompt]);

    useEffect(() => {
        if (!initial.text) {
            navigate("/dashboard");
        }
    }, [initial.text, navigate]);

    const handleLiveStats = useCallback((s) => {
        setLive({
            wpm: s.wpm,
            accuracy: s.accuracy,
            elapsedSec: s.elapsedSec,
            progress: s.progress,
        });
    }, []);

    const revealAnswer = useCallback(() => {
        if (phase !== "recall") return;
        const elapsed = Math.max(0, Math.round(Date.now() - recallStartedAtRef.current));
        setRecallMs(elapsed);
        setPhase("typing");
        setAnnouncement("Model answer revealed. Typing arena active.");
    }, [phase]);

    useEffect(() => {
        if (phase !== "recall") return;
        const onKeyDown = (e) => {
            if (e.target?.tagName === "INPUT" || e.target?.tagName === "TEXTAREA") return;
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                revealAnswer();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [phase, revealAnswer]);

    const onComplete = useCallback(
        async (result) => {
            if (submitting) return;
            setSubmitting(true);
            setAnnouncement("Run complete. Saving session telemetry.");
            try {
                const payload = {
                    domain,
                    topic,
                    difficulty,
                    source_type: initial.source_type || (domain === "Custom Document" ? "document" : "ai"),
                    source_document_id: initial.source_document_id || null,
                    question: question || null,
                    recall_ms: recallMs,
                    target_text: text,
                    typed_text: result.typed,
                    duration_seconds: Number(result.durationSeconds.toFixed(2)),
                    wpm: Number(result.wpm.toFixed(1)),
                    raw_wpm: Number(result.rawWpm.toFixed(1)),
                    accuracy: Number(result.accuracy.toFixed(1)),
                    correct_chars: result.correctChars,
                    incorrect_chars: result.incorrectChars,
                    total_chars: result.totalChars,
                    error_chars: result.errorChars,
                    keystrokes: (result.keystrokes || []).map((k) => ({
                        t: Math.round(k.t),
                        correct: !!k.correct,
                    })),
                };
                const { data } = await api.post("/sessions", payload);
                try {
                    sessionStorage.removeItem(ACTIVE_SESSION_KEY);
                } catch {
                    /* ignore */
                }
                navigate(`/results/${data.id}`, { replace: true });
            } catch (e) {
                toast.error("Could not save your run.");
                setSubmitting(false);
            }
        },
        [submitting, domain, topic, difficulty, question, recallMs, text, navigate, initial.source_type, initial.source_document_id]
    );

    const restart = useCallback(() => {
        setArenaKey((k) => k + 1);
        setLive({ wpm: 0, accuracy: 100, elapsedSec: 0, progress: 0 });
        setAnnouncement("Typing session reset.");
    }, []);

    const newPassage = async () => {
        if (loadingNew) return;
        setLoadingNew(true);
        try {
            let data;
            if (initial.source_document_id) {
                const res = await api.post("/documents/generate-drill", {
                    document_id: initial.source_document_id,
                    difficulty,
                    length,
                    bypass_cache: true,
                });
                data = res.data;
            } else {
                const res = await api.post("/ai/generate", {
                    domain,
                    topic,
                    difficulty,
                    length,
                    include_code: includeCode,
                    bypass_cache: true,
                });
                data = res.data;
            }

            const nextMode = data.mode || (data.question ? "qa" : "passage");
            setText(data.text);
            setQuestion(data.question || null);
            setMode(nextMode);
            recallStartedAtRef.current = Date.now();
            setRecallMs(null);
            setPhase(data.question ? "recall" : "typing");
            setLive({ wpm: 0, accuracy: 100, elapsedSec: 0, progress: 0 });
            setArenaKey((k) => k + 1);
            persistPrompt({
                ...initial,
                question: data.question || null,
                mode: nextMode,
                text: data.text,
                notes: data.notes,
            });
            setAnnouncement(data.question ? "New question prompt ready." : "New passage ready.");
        } catch (e) {
            toast.error("Could not generate a new question.");
        } finally {
            setLoadingNew(false);
        }
    };

    if (!text) {
        return (
            <Layout hideNav>
                <div className="min-h-screen grid place-items-center text-zinc-400 font-mono">
                    <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                </div>
            </Layout>
        );
    }

    const isQaMode = mode === "qa" || Boolean(question);
    const accVal = live.accuracy ?? 100;
    const accAccent = accVal >= 95 ? "green" : accVal >= 85 ? "amber" : "rose";
    const pct = Math.min(100, (live.progress || 0) * 100);

    return (
        <Layout hideNav>
            <div className="min-h-screen flex flex-col relative">
                {/* Polite phase announcer (quiet during 200ms HUD ticks) */}
                <span className="sr-only" aria-live="polite">
                    {announcement}
                </span>

                {/* Top bar */}
                <div className="relative z-10 border-b border-forge-hairline bg-forge-ground/85 backdrop-blur-md">
                    <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => navigate(initial.source_type === "document" ? "/documents" : "/dashboard")}
                            data-testid="practice-back"
                            className="flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-zinc-100 transition-colors"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Back
                        </button>
                        <div className="text-label uppercase text-zinc-400 font-mono flex items-center min-w-0">
                            <span className={domain === "Custom Document" ? "text-emerald-400 font-medium" : "text-blue-400"}>
                                {domain}
                            </span>
                            <span className="mx-2 text-zinc-600">/</span>
                            <span className="text-zinc-100 truncate max-w-[220px] inline-block" title={topic}>
                                {topic}
                            </span>
                            <span className="mx-2 text-zinc-600 hidden sm:inline">/</span>
                            <span className="hidden sm:inline">{difficulty}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {phase === "typing" && (
                                <button
                                    type="button"
                                    onClick={restart}
                                    data-testid="practice-restart"
                                    className="flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-zinc-100 px-3 py-1.5 rounded-control hover:bg-white/5 transition-colors"
                                >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">Restart</span>
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={newPassage}
                                disabled={loadingNew}
                                data-testid="practice-new-passage"
                                className="flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-zinc-100 disabled:opacity-50 px-3 py-1.5 rounded-control hover:bg-white/5 transition-colors"
                            >
                                {loadingNew && <Loader2 className="h-3 w-3 animate-spin" />}
                                {isQaMode ? "New Question" : "New Passage"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Live HUD */}
                <div className="relative z-10 max-w-5xl w-full mx-auto px-6 pt-8">
                    <div className="flex flex-wrap items-center gap-6 text-xs font-mono text-zinc-400">
                        <Hud label="WPM" value={Math.round(live.wpm || 0)} accent="blue" />
                        <Hud label="ACC" value={`${Math.round(accVal)}%`} accent={accAccent} />
                        <Hud label="TIME" value={`${(live.elapsedSec || 0).toFixed(1)}s`} />
                        <div className="flex-1 min-w-[140px]">
                            <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                                <div
                                    className="h-full bg-blue-500 transition-all duration-150"
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Practice Area: Recall Phase vs Typing Phase */}
                <div className="relative z-10 flex-1 grid place-items-center px-6 py-8">
                    <div className="max-w-4xl w-full space-y-6">
                        {phase === "recall" && question ? (
                            <div
                                data-testid="qa-recall-card"
                                className="tf-surface-2 border-blue-500/35 p-7 sm:p-8 space-y-6"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <span className="inline-flex items-center text-label uppercase font-mono text-blue-400 bg-blue-500/10 border border-blue-500/25 px-3 py-1 rounded-control">
                                        Step 1 of 2 · Think First (Active Recall)
                                    </span>
                                    <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                                        {text.split(/\s+/).filter(Boolean).length} words in model answer
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                                        Concept Question
                                    </div>
                                    <h2
                                        data-testid="qa-question-text"
                                        className="font-mono text-xl sm:text-2xl text-zinc-100 leading-relaxed"
                                    >
                                        {question}
                                    </h2>
                                </div>

                                {/* Non-leaking shimmer skeleton placeholder */}
                                <div className="tf-surface-1 p-6 space-y-4">
                                    <div aria-hidden="true">
                                        <SkeletonLines lines={3} />
                                    </div>

                                    <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-forge-hairline">
                                        <p className="text-xs font-mono text-zinc-400">
                                            Formulate your answer mentally, then reveal the model answer to type it.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={revealAnswer}
                                            data-testid="reveal-answer-btn"
                                            className="inline-flex items-center justify-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 font-mono text-xs transition-colors shrink-0"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            Reveal Answer & Type
                                            <kbd className="ml-1 rounded-chip border border-forge-line-strong bg-black/25 px-1.5 py-0.5 text-[10px]">
                                                Enter
                                            </kbd>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <>
                                {question && (
                                    <div
                                        data-testid="qa-pinned-question"
                                        className="tf-surface-2 px-5 py-4 border-blue-500/25 bg-blue-500/[0.04] flex items-start gap-3"
                                    >
                                        <HelpCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                                        <div className="space-y-1">
                                            <div className="text-label uppercase font-mono text-blue-400">
                                                Question Prompt
                                            </div>
                                            <div
                                                data-testid="qa-question-text"
                                                className="font-mono text-sm sm:text-base text-zinc-100 leading-snug"
                                            >
                                                {question}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <TypingArena
                                    key={arenaKey}
                                    text={text}
                                    onLiveStats={handleLiveStats}
                                    onComplete={onComplete}
                                    onRestartRequest={restart}
                                    finished={submitting}
                                    includeCode={includeCode}
                                    caretStyle={caretStyle}
                                    fontSize={fontSize}
                                />
                            </>
                        )}
                    </div>
                </div>

                <div className="relative z-10 pb-8 text-center text-[11px] font-mono text-zinc-400">
                    {phase === "recall"
                        ? "Think First · Press Enter Or Space To Reveal Answer"
                        : includeCode
                        ? "Code Mode Active (JetBrains Mono) · Tab Indents · Esc Restarts"
                        : "Just Start Typing · Esc To Restart"}
                </div>
            </div>
        </Layout>
    );
}

function Hud({ label, value, accent }) {
    const colorMap = {
        blue: "text-blue-400",
        green: "text-emerald-400",
        amber: "text-amber-400",
        rose: "text-rose-400",
        white: "text-zinc-100",
    };
    return (
        <div className="flex items-baseline gap-2">
            <span className="text-label uppercase text-zinc-400">{label}</span>
            <span
                className={`font-mono text-2xl font-semibold tabular-nums transition-colors duration-300 ${
                    colorMap[accent] || "text-zinc-100"
                }`}
            >
                {value}
            </span>
        </div>
    );
}
