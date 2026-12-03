import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "@/lib/api";
import Layout from "@/components/Layout";
import { useSound } from "@/hooks/useSound";
import {
    ArrowRight,
    RotateCcw,
    BookOpen,
    ListOrdered,
    AlertTriangle,
    Lightbulb,
    BarChart3,
    Loader2,
    Award,
} from "lucide-react";
import {
    AreaChart,
    Area,
    ResponsiveContainer,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ReferenceLine,
} from "recharts";
import { toast } from "sonner";
import { SectionLabel, BigStat, Skeleton } from "@/components/SharedUI";
import { SkeletonLines } from "@/components/ui/ShimmerSkeleton";
import CircularProgress from "@/components/ui/CircularProgress";
import {
    CHART_TOOLTIP_STYLE,
    CHART_AXIS_COLOR,
    CHART_GRID_STROKE,
} from "@/lib/chartTheme";

export default function Results() {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const { playAchievement } = useSound();
    const [session, setSession] = useState(null);
    const [overview, setOverview] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [summary, setSummary] = useState(null);
    const [loadingAi, setLoadingAi] = useState(true);
    const [traceView, setTraceView] = useState("chart"); // "chart" | "diff"
    const [launchingTopic, setLaunchingTopic] = useState(null);

    useEffect(() => {
        Promise.all([
            api.get(`/sessions/${sessionId}`).then((r) => r.data),
            api.get("/sessions/stats/overview").then((r) => r.data).catch(() => null),
        ])
            .then(([sess, ov]) => {
                setSession(sess);
                setOverview(ov);
                if (ov && ov.total_sessions > 1 && sess.wpm >= ov.best_wpm && sess.wpm > 0) {
                    playAchievement();
                }
            })
            .catch(() => {
                toast.error("Session not found");
                navigate("/dashboard");
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionId, navigate]);

    useEffect(() => {
        if (!session) return;
        const run = async () => {
            try {
                const [aRes, sRes] = await Promise.all([
                    api.post("/ai/analyze", {
                        target: session.target_text,
                        typed: session.typed_text,
                        duration_seconds: session.duration_seconds,
                        wpm: session.wpm,
                        accuracy: session.accuracy,
                        domain: session.domain,
                        topic: session.topic,
                        question: session.question || null,
                    }),
                    api.post("/ai/summary", {
                        text: session.target_text,
                        domain: session.domain,
                        topic: session.topic,
                        question: session.question || null,
                    }),
                ]);
                setAnalysis(aRes.data);
                setSummary(sRes.data);
            } catch (e) {
                toast.error("AI feedback failed to load.");
            } finally {
                setLoadingAi(false);
            }
        };
        run();
    }, [session]);

    const retrySamePassage = () => {
        if (!session) return;
        navigate("/practice", {
            state: {
                question: session.question || null,
                mode: session.question ? "qa" : "passage",
                text: session.target_text,
                domain: session.domain,
                topic: session.topic,
                difficulty: session.difficulty,
                source_type: session.source_type,
                source_document_id: session.source_document_id || null,
            },
        });
    };

    const launchRecommendedTopic = async (topicName) => {
        if (!session || launchingTopic) return;
        const targetDomain = session.domain === "Custom Document" ? "Programming" : session.domain;
        setLaunchingTopic(topicName);
        try {
            const { data } = await api.post("/ai/generate", {
                domain: targetDomain,
                topic: topicName,
                difficulty: session.difficulty || "Intermediate",
                length: "medium",
                include_code: false,
            });
            navigate("/practice", {
                state: {
                    question: data.question || null,
                    mode: data.mode || (data.question ? "qa" : "passage"),
                    text: data.text,
                    notes: data.notes,
                    domain: targetDomain,
                    topic: topicName,
                    difficulty: session.difficulty || "Intermediate",
                    length: "medium",
                    include_code: false,
                },
            });
        } catch (e) {
            toast.error("Could not generate topic drill — routing to selector.");
            navigate("/dashboard", { state: { domain: targetDomain, topic: topicName } });
        } finally {
            setLaunchingTopic(null);
        }
    };

    if (!session) {
        return (
            <Layout>
                <div className="max-w-6xl mx-auto px-6 py-12">
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                        <div>
                            <Skeleton className="h-3 w-24 mb-3" />
                            <Skeleton className="h-10 w-64 mb-2" />
                            <Skeleton className="h-4 w-32" />
                        </div>
                        <div className="flex gap-2">
                            <Skeleton className="h-[42px] w-24" />
                            <Skeleton className="h-[42px] w-28" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <Skeleton className="h-[108px] w-full" />
                        <Skeleton className="h-[108px] w-full" />
                        <Skeleton className="h-[108px] w-full" />
                        <Skeleton className="h-[108px] w-full" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <Skeleton className="h-[300px] w-full" />
                        </div>
                        <div>
                            <Skeleton className="h-[300px] w-full" />
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    const sparkData = buildSparkData(session);
    const accColorHex =
        session.accuracy >= 95 ? "#10B981" : session.accuracy >= 85 ? "#F59E0B" : "#F43F5E";
    const historicalAvg =
        overview && overview.total_sessions > 1 ? Number(overview.avg_wpm) : null;
    const isPersonalBest =
        overview && overview.total_sessions > 1 && session.wpm >= overview.best_wpm && session.wpm > 0;

    return (
        <Layout>
            <div className="max-w-6xl mx-auto px-6 py-12">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                    <div>
                        <p className="text-label uppercase text-zinc-400 font-mono mb-2 flex items-center gap-2">
                            <span>Run Complete · Debrief</span>
                            {isPersonalBest && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 text-[10px] text-emerald-300">
                                    <Award className="h-3 w-3" />
                                    Personal Best
                                </span>
                            )}
                        </p>
                        <h1 className="font-mono text-3xl sm:text-4xl text-zinc-100 tracking-tight font-semibold">
                            <span className="text-blue-400">{session.domain}</span>
                            <span className="text-zinc-600"> / </span>
                            {session.topic}
                        </h1>
                        <p className="text-zinc-400 mt-1 text-sm font-mono">{session.difficulty}</p>
                    </div>
                    <div className="flex gap-2.5 flex-wrap">
                        <button
                            type="button"
                            onClick={retrySamePassage}
                            data-testid="results-retry-same"
                            className="inline-flex items-center gap-2 rounded-control border border-forge-line bg-forge-surface2 hover:bg-forge-surface3 text-zinc-200 px-4 py-2.5 font-mono text-sm transition-colors"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Retry Same
                        </button>
                        <Link
                            to="/dashboard"
                            data-testid="results-new-run"
                            className="inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 font-mono text-sm transition-colors"
                        >
                            New Run
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            to="/history"
                            data-testid="results-view-history"
                            className="inline-flex items-center gap-2 rounded-control border border-forge-line bg-forge-surface2 hover:bg-forge-surface3 text-zinc-200 px-4 py-2.5 font-mono text-sm transition-colors"
                        >
                            <BarChart3 className="h-4 w-4" />
                            History
                        </Link>
                    </div>
                </div>

                {session.question && (
                    <div
                        data-testid="results-question-card"
                        className="tf-surface-2 p-5 mb-6 border-blue-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                        <div className="space-y-1">
                            <div className="text-label uppercase text-blue-400 font-mono">
                                Question Answered
                            </div>
                            <div className="font-mono text-base text-zinc-100 leading-snug">
                                {session.question}
                            </div>
                        </div>
                        {typeof session.recall_ms === "number" && (
                            <div className="shrink-0 tf-surface-1 px-4 py-2 text-right font-mono">
                                <div className="text-label uppercase text-zinc-400">
                                    Think Time
                                </div>
                                <div className="text-sm text-blue-400 font-semibold tabular-nums">
                                    {(session.recall_ms / 1000).toFixed(1)}s
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 items-stretch">
                    <div className="h-full">
                        <BigStat
                            label="WPM"
                            numericValue={session.wpm}
                            decimals={1}
                            accent="blue"
                            sublabel={
                                historicalAvg
                                    ? `your avg ${historicalAvg.toFixed(1)} wpm`
                                    : undefined
                            }
                        />
                    </div>
                    <div className="h-full">
                        <BigStat label="RAW WPM" numericValue={session.raw_wpm} decimals={1} />
                    </div>
                    <div className="h-full">
                        <BigStat
                            label="ACCURACY"
                            numericValue={session.accuracy}
                            decimals={1}
                            suffix="%"
                            accent={session.accuracy >= 95 ? "green" : session.accuracy >= 85 ? "amber" : "rose"}
                            rightSlot={
                                <CircularProgress
                                    value={session.accuracy}
                                    max={100}
                                    size={40}
                                    strokeWidth={4}
                                    color={accColorHex}
                                />
                            }
                        />
                    </div>
                    <div className="h-full">
                        <BigStat
                            label="TIME"
                            numericValue={session.duration_seconds}
                            decimals={1}
                            suffix="s"
                        />
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex flex-col gap-6 w-full lg:w-2/3">
                        <div
                            className="tf-surface-2 p-6 h-fit"
                            role="region"
                            aria-label={`Typing speed trace chart averaging ${session.wpm.toFixed(1)} WPM over ${session.duration_seconds.toFixed(1)} seconds`}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                <div className="text-label uppercase text-zinc-400 font-mono">
                                    {traceView === "chart" ? "Typing Trace" : "Run Diff Replay"}
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[10px] font-mono text-zinc-400 hidden sm:inline tabular-nums">
                                        {historicalAvg
                                            ? `historical avg ${historicalAvg.toFixed(1)} wpm`
                                            : `run avg ${session.wpm.toFixed(1)} wpm`}
                                    </span>
                                    <div className="inline-flex rounded-control border border-forge-line bg-forge-ground p-0.5 font-mono text-[10px]">
                                        <button
                                            type="button"
                                            onClick={() => setTraceView("chart")}
                                            className={`px-2.5 py-1 rounded-control transition-colors ${
                                                traceView === "chart"
                                                    ? "bg-blue-500/20 text-blue-300"
                                                    : "text-zinc-400 hover:text-zinc-100"
                                            }`}
                                        >
                                            Trace
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setTraceView("diff")}
                                            className={`px-2.5 py-1 rounded-control transition-colors ${
                                                traceView === "diff"
                                                    ? "bg-blue-500/20 text-blue-300"
                                                    : "text-zinc-400 hover:text-zinc-100"
                                            }`}
                                        >
                                            Diff Replay
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {traceView === "chart" ? (
                                <div className="w-full" style={{ height: 200 }}>
                                    <ResponsiveContainer width="100%" height={200}>
                                        <AreaChart data={sparkData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="resultsWpmGradient" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.32} />
                                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                stroke={CHART_GRID_STROKE}
                                                vertical={false}
                                            />
                                            <XAxis
                                                dataKey="time"
                                                stroke={CHART_AXIS_COLOR}
                                                fontSize={10}
                                                tickLine={false}
                                                axisLine={false}
                                                tick={{ fontFamily: "IBM Plex Mono", fill: CHART_AXIS_COLOR }}
                                                tickFormatter={(v) => `${v}s`}
                                            />
                                            <YAxis
                                                domain={[0, (dataMax) => Math.max(20, Math.ceil(dataMax + 10))]}
                                                stroke={CHART_AXIS_COLOR}
                                                fontSize={10}
                                                tickLine={false}
                                                axisLine={false}
                                                width={35}
                                                tick={{ fontFamily: "IBM Plex Mono", fill: CHART_AXIS_COLOR }}
                                                tickFormatter={(v) => Math.round(v)}
                                            />
                                            <ReferenceLine
                                                y={historicalAvg || session.wpm}
                                                stroke="rgba(255,255,255,0.22)"
                                                strokeDasharray="4 4"
                                            />
                                            <Tooltip
                                                cursor={{ stroke: "rgba(96,165,250,0.4)", strokeWidth: 1 }}
                                                contentStyle={CHART_TOOLTIP_STYLE}
                                                formatter={(v) => [`${v} wpm`, "speed"]}
                                                labelFormatter={(l) => `at ${l}s`}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="wpm"
                                                stroke="#60A5FA"
                                                strokeWidth={2}
                                                fill="url(#resultsWpmGradient)"
                                                isAnimationActive={true}
                                                animationDuration={650}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <PassageDiff
                                    target={session.target_text || ""}
                                    typed={session.typed_text || ""}
                                />
                            )}

                            <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-forge-hairline">
                                <Mini label="Correct" value={session.correct_chars} color="text-emerald-400" />
                                <Mini label="Errors" value={session.incorrect_chars} color="text-rose-400" />
                                <Mini label="Chars" value={session.total_chars} color="text-zinc-200" />
                            </div>
                        </div>

                        <div className="tf-surface-2 p-6">
                            <SectionLabel icon={<AlertTriangle className="h-3.5 w-3.5" />}>
                                Mistake Analysis
                            </SectionLabel>
                            {loadingAi ? (
                                <SkeletonLines lines={6} />
                            ) : analysis ? (
                                <div data-testid="results-analysis" className="space-y-5">
                                    <p className="font-mono text-sm text-zinc-200 leading-relaxed">
                                        {analysis.summary}
                                    </p>

                                    {analysis.weak_keys?.length > 0 && (
                                        <div>
                                            <div className="text-label uppercase text-zinc-400 font-mono mb-2.5">
                                                Weak Keys
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {analysis.weak_keys.map((k, i) => (
                                                    <kbd
                                                        key={i}
                                                        className="tf-keycap rounded-control border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-sm font-mono text-rose-200"
                                                    >
                                                        {k === " " ? "␣" : k}
                                                    </kbd>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {analysis.error_patterns?.length > 0 && (
                                        <div>
                                            <div className="text-label uppercase text-zinc-400 font-mono mb-2.5">
                                                Error Patterns
                                            </div>
                                            <ul className="space-y-2">
                                                {analysis.error_patterns.map((p, i) => (
                                                    <li
                                                        key={i}
                                                        className="text-sm text-zinc-300 font-mono flex gap-2.5"
                                                    >
                                                        <span className="text-rose-400">▸</span>
                                                        <span>{p}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {analysis.recommendations?.length > 0 && (
                                        <div>
                                            <div className="text-label uppercase text-zinc-400 font-mono mb-2.5">
                                                Recommendations
                                            </div>
                                            <ul className="space-y-2">
                                                {analysis.recommendations.map((r, i) => (
                                                    <li
                                                        key={i}
                                                        className="text-sm text-zinc-200 flex gap-2.5"
                                                    >
                                                        <span className="text-emerald-400 font-mono">+</span>
                                                        <span>{r}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-xs text-zinc-400 font-mono">No Analysis Available.</p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-6 w-full lg:w-1/3">
                        <div className="tf-surface-2 p-6">
                            <SectionLabel icon={<BookOpen className="h-3.5 w-3.5" />}>
                                Concept Recap
                            </SectionLabel>
                            {loadingAi ? (
                                <SkeletonLines lines={4} />
                            ) : summary ? (
                                <div data-testid="results-summary">
                                    <div className="font-mono text-base text-zinc-100 font-medium leading-relaxed">
                                        {summary.headline}
                                    </div>
                                    <ul className="mt-4 space-y-2.5">
                                        {summary.bullets.map((b, i) => (
                                            <li key={i} className="text-sm text-zinc-300 flex gap-2.5">
                                                <span className="text-blue-400 mt-0.5">·</span>
                                                <span>{b}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    {summary.memory_hooks?.length > 0 && (
                                        <div className="mt-5 pt-4 border-t border-forge-hairline">
                                            <div className="text-label uppercase text-zinc-400 font-mono mb-2 flex items-center gap-1.5">
                                                <Lightbulb className="h-3 w-3 text-amber-400" />
                                                Memory Hooks
                                            </div>
                                            <ul className="space-y-2">
                                                {summary.memory_hooks.map((m, i) => (
                                                    <li key={i} className="text-xs text-zinc-300 italic leading-relaxed">
                                                        "{m}"
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-xs text-zinc-400 font-mono">No Summary Available.</p>
                            )}
                        </div>

                        <div className="tf-surface-2 p-6">
                            <SectionLabel icon={<ListOrdered className="h-3.5 w-3.5" />}>
                                Next Topics
                            </SectionLabel>
                            {loadingAi ? (
                                <SkeletonLines lines={4} />
                            ) : analysis?.next_topics?.length ? (
                                <ul className="space-y-2" data-testid="results-next-topics">
                                    {analysis.next_topics.map((t, i) => {
                                        const isBusy = launchingTopic === t;
                                        return (
                                            <li key={i}>
                                                <button
                                                    type="button"
                                                    onClick={() => launchRecommendedTopic(t)}
                                                    disabled={Boolean(launchingTopic)}
                                                    className="w-full flex items-center justify-between gap-2.5 text-left text-sm text-zinc-200 font-mono border border-forge-hairline bg-forge-surface1 rounded-control px-3 py-2.5 hover:border-blue-500/45 hover:bg-blue-500/[0.06] transition-colors disabled:opacity-60 group"
                                                >
                                                    <span className="flex items-center gap-2.5 min-w-0">
                                                        <span className="text-blue-400 text-xs tabular-nums shrink-0">
                                                            {String(i + 1).padStart(2, "0")}
                                                        </span>
                                                        <span className="truncate">{t}</span>
                                                    </span>
                                                    {isBusy ? (
                                                        <Loader2 className="h-3.5 w-3.5 text-blue-400 animate-spin shrink-0" />
                                                    ) : (
                                                        <ArrowRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                                                    )}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <p className="text-xs text-zinc-400 font-mono">
                                    Pick any topic from the Dashboard to continue.
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={() => navigate("/dashboard")}
                                data-testid="results-pick-next"
                                className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-control bg-white/[0.04] hover:bg-white/[0.08] border border-forge-line text-zinc-200 px-3 py-2.5 text-xs font-mono transition-colors"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Pick Another
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}

function PassageDiff({ target, typed }) {
    return (
        <div className="tf-surface-1 p-4 max-h-[200px] overflow-y-auto font-mono text-sm leading-relaxed whitespace-pre-wrap">
            {target.split("").map((ch, i) => {
                const t = typed[i];
                if (t === undefined) {
                    return (
                        <span key={i} className="text-zinc-400">
                            {ch}
                        </span>
                    );
                }
                if (t === ch) {
                    return (
                        <span key={i} className="text-zinc-200">
                            {ch}
                        </span>
                    );
                }
                return (
                    <span
                        key={i}
                        title={`Expected "${ch}", typed "${t}"`}
                        className="text-rose-300 bg-rose-500/25 rounded-[2px] px-[1px] underline decoration-rose-400/70"
                    >
                        {ch}
                    </span>
                );
            })}
        </div>
    );
}

function buildSparkData(session) {
    const ks = session.keystrokes || [];
    const buckets = 16;
    if (ks.length >= 8 && session.duration_seconds > 0) {
        const totalMs = Math.max(1, session.duration_seconds * 1000);
        const windowMs = Math.max(1500, totalMs / 6);
        const data = [];
        for (let b = 0; b < buckets; b++) {
            const tEnd = ((b + 1) / buckets) * totalMs;
            const tStart = Math.max(0, tEnd - windowMs);
            let correct = 0;
            for (const k of ks) {
                if (k.t >= tStart && k.t <= tEnd && k.correct) correct++;
            }
            const minutes = (tEnd - tStart) / 1000 / 60;
            const wpm = minutes > 0 ? correct / 5 / minutes : 0;
            data.push({ i: b, wpm: Number(wpm.toFixed(1)), time: Math.round(tEnd / 1000) });
        }
        data[data.length - 1].wpm = Number(session.wpm.toFixed(1));
        return data;
    }
    const final = Math.max(1, session.wpm);
    const data = [];
    for (let i = 0; i < buckets; i++) {
        const t = i / (buckets - 1);
        const ease = 1 / (1 + Math.exp(-10 * (t - 0.45)));
        const wpm = Math.max(0, final * ease + (Math.random() - 0.5) * (final * 0.06));
        data.push({
            i,
            wpm: Number(wpm.toFixed(1)),
            time: Math.round(((i + 1) / buckets) * session.duration_seconds),
        });
    }
    data[data.length - 1].wpm = Number(final.toFixed(1));
    return data;
}

function Mini({ label, value, color }) {
    return (
        <div className="text-center">
            <div className={`font-mono text-xl font-semibold tabular-nums ${color}`}>{value}</div>
            <div className="text-label uppercase text-zinc-400 font-mono mt-1">
                {label}
            </div>
        </div>
    );
}
