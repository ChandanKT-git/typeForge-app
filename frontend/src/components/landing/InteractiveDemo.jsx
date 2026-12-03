import React, { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Play } from "lucide-react";

const DEMO_PASSAGES = [
    {
        domain: "DBMS",
        topic: "SQL Joins",
        difficulty: "Intermediate",
        text: "An INNER JOIN returns rows that match in both tables based on the join condition.",
    },
    {
        domain: "OS",
        topic: "Virtual Memory",
        difficulty: "Intermediate",
        text: "A page fault occurs when a running process accesses a virtual page not mapped in RAM.",
    },
    {
        domain: "AI/ML",
        topic: "Gradient Descent",
        difficulty: "Advanced",
        text: "Gradient descent updates model weights along the negative gradient of the loss surface.",
    },
];

export default function InteractiveDemo() {
    const [passageIdx, setPassageIdx] = useState(0);
    const [typed, setTyped] = useState("");
    const [autoMode, setAutoMode] = useState(true);
    const [startedAt, setStartedAt] = useState(null);
    const [now, setNow] = useState(Date.now());
    const inputRef = useRef(null);

    const passage = DEMO_PASSAGES[passageIdx];
    const target = passage.text;

    useEffect(() => {
        if (!autoMode) return;
        if (!startedAt && typed.length === 0) {
            setStartedAt(Date.now());
        }

        if (typed.length >= target.length) {
            const pauseId = setTimeout(() => {
                setPassageIdx((i) => (i + 1) % DEMO_PASSAGES.length);
                setTyped("");
                setStartedAt(Date.now());
            }, 2200);
            return () => clearTimeout(pauseId);
        }

        const nextChar = target[typed.length];
        const baseDelay = nextChar === " " ? 78 : 56 + (typed.length % 5) * 14;
        const id = setTimeout(() => {
            setTyped(() => target.slice(0, typed.length + 1));
            setNow(Date.now());
        }, baseDelay);

        return () => clearTimeout(id);
    }, [autoMode, typed, target, startedAt]);

    useEffect(() => {
        if (autoMode || !startedAt || typed.length >= target.length) return;
        const id = setInterval(() => setNow(Date.now()), 200);
        return () => clearInterval(id);
    }, [autoMode, startedAt, typed.length, target.length]);

    const stats = useMemo(() => {
        let correct = 0;
        let errors = 0;
        for (let i = 0; i < typed.length; i++) {
            if (typed[i] === target[i]) correct++;
            else errors++;
        }
        const elapsedMin = startedAt ? Math.max(0.01, (now - startedAt) / 60000) : 0.01;
        const wpm = typed.length > 0 ? Math.round(correct / 5 / elapsedMin) : 64;
        const acc = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
        const progress = Math.min(100, Math.round((typed.length / target.length) * 100));
        return { wpm, acc, errors, progress };
    }, [typed, target, startedAt, now]);

    const enterInteractiveMode = () => {
        if (autoMode) {
            setAutoMode(false);
            setTyped("");
            setStartedAt(null);
        }
        inputRef.current?.focus();
    };

    const resumeAuto = (e) => {
        e.stopPropagation();
        setAutoMode(true);
        setTyped("");
        setStartedAt(Date.now());
    };

    return (
        <div
            onClick={enterInteractiveMode}
            className="mt-14 tf-surface-3 p-6 sm:p-8 relative cursor-text transition-colors hover:border-blue-500/35"
        >
            <label htmlFor="interactive-demo-input" className="sr-only">
                Interactive typing demo input
            </label>
            <textarea
                ref={inputRef}
                id="interactive-demo-input"
                name="interactive-demo-input"
                value={autoMode ? "" : typed}
                onChange={(e) => {
                    if (autoMode) return;
                    if (!startedAt) setStartedAt(Date.now());
                    setTyped(e.target.value.slice(0, target.length));
                    setNow(Date.now());
                }}
                className="absolute opacity-0 pointer-events-none w-px h-px"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-forge-hairline">
                <div className="flex items-center gap-2 text-label uppercase text-zinc-400 font-mono">
                    <span className="text-blue-400 font-semibold">{passage.domain}</span>
                    <span>/</span>
                    <span className="text-zinc-200">{passage.topic}</span>
                    <span>/</span>
                    <span>{passage.difficulty}</span>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-label font-mono uppercase text-zinc-400">
                        {autoMode ? "Live Preview · Click To Type" : "Interactive Mode"}
                    </span>
                    {!autoMode && (
                        <button
                            type="button"
                            onClick={resumeAuto}
                            className="inline-flex items-center gap-1 text-[10px] font-mono text-blue-400 hover:text-blue-300 px-2 py-1 rounded-chip bg-blue-500/10 border border-blue-500/25"
                        >
                            {typed.length >= target.length ? <RotateCcw className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                            Auto Play
                        </button>
                    )}
                </div>
            </div>

            <p className="font-mono text-lg sm:text-2xl leading-[1.68] min-h-[4.2em]">
                {target.split("").map((ch, i) => {
                    const isTyped = i < typed.length;
                    const isCorrect = isTyped && typed[i] === ch;
                    const isCurrent = i === typed.length;
                    return (
                        <span
                            key={i}
                            className={
                                isTyped
                                    ? isCorrect
                                        ? "text-zinc-100"
                                        : "text-rose-400 bg-rose-500/20 rounded-chip"
                                    : isCurrent
                                    ? "text-zinc-100 border-l-2 border-blue-400 pl-[1px] -ml-[1px]"
                                    : "text-zinc-400"
                            }
                        >
                            {ch}
                        </span>
                    );
                })}
            </p>

            <div className="mt-6 h-1 rounded-full bg-white/5 overflow-hidden">
                <div
                    className="h-full bg-blue-500 transition-all duration-150"
                    style={{ width: `${stats.progress}%` }}
                />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-4">
                <DemoStat label="WPM" value={stats.wpm} />
                <DemoStat label="ACC" value={`${stats.acc}%`} accent="green" />
                <DemoStat label="ERR" value={String(stats.errors).padStart(2, "0")} accent="rose" />
            </div>
        </div>
    );
}

function DemoStat({ label, value, accent }) {
    const colorMap = {
        green: "text-emerald-400",
        rose: "text-rose-400",
    };
    return (
        <div className="tf-surface-1 px-4 py-3">
            <div className="text-label uppercase text-zinc-400 font-mono">
                {label}
            </div>
            <div className={`mt-1 font-mono text-xl sm:text-2xl tabular-nums ${colorMap[accent] || "text-zinc-100"}`}>
                {value}
            </div>
        </div>
    );
}
