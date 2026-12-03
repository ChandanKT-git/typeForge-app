import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "@/lib/api";
import Layout from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { useSound } from "@/hooks/useSound";
import {
    ArrowRight,
    Code2,
    Database,
    Cpu,
    Network,
    Brain,
    Loader2,
    TrendingUp,
    Target,
    Timer,
    Flame,
    Zap,
    CheckCircle2,
    Globe,
    Server,
    Cloud,
    Terminal,
    AppWindow,
    ServerCog,
    Eye,
    Bot,
    FileUp,
    Search,
    X,
} from "lucide-react";
import { toast } from "sonner";
import { SectionLabel, Skeleton } from "@/components/SharedUI";
import KeyboardHeatmap from "@/components/KeyboardHeatmap";
import CircularProgress from "@/components/ui/CircularProgress";
import { SPRING_HOVER } from "@/lib/motion";

const DOMAIN_ICONS = {
    Programming: Code2,
    DBMS: Database,
    OS: Cpu,
    Networking: Network,
    "AI/ML": Brain,
    "Web Development": Globe,
    "System Design": Server,
    "Cloud & DevOps": Cloud,
    Golang: Terminal,
    Frontend: AppWindow,
    Backend: ServerCog,
    "Computer Vision": Eye,
    "Gen AI": Bot,
};

const LENGTH_LABELS = {
    short: "short · ~25-40 words",
    medium: "medium · ~50-80 words",
    long: "long · ~90-130 words",
};

export default function Dashboard() {
    const { user } = useAuth();
    const { playAchievement } = useSound();
    const navigate = useNavigate();
    const location = useLocation();
    const [catalog, setCatalog] = useState({ domains: [], difficulties: [] });
    const [domain, setDomain] = useState("");
    const [topic, setTopic] = useState("");
    const [topicQuery, setTopicQuery] = useState("");
    const [difficulty, setDifficulty] = useState("Intermediate");
    const [length, setLength] = useState("medium");
    const [includeCode, setIncludeCode] = useState(false);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        api.get("/topics").then((r) => {
            setCatalog(r.data);
            const domains = r.data.domains || [];
            if (!domains.length) return;

            const preDomain = location.state?.domain;
            const preTopic = location.state?.topic;
            const matchedDomain = preDomain && domains.find((d) => d.name === preDomain);

            if (matchedDomain) {
                setDomain(matchedDomain.name);
                setTopic(
                    preTopic && matchedDomain.topics.includes(preTopic)
                        ? preTopic
                        : matchedDomain.topics[0]
                );
            } else {
                setDomain(domains[0].name);
                setTopic(domains[0].topics[0]);
            }
        });
        api.get("/sessions/stats/overview")
            .then((r) => {
                setStats(r.data);
                if (r.data?.streak?.goal_met) {
                    const todayKey = new Date().toISOString().slice(0, 10);
                    if (localStorage.getItem("tf_goal_chime_date") !== todayKey) {
                        localStorage.setItem("tf_goal_chime_date", todayKey);
                        playAchievement();
                    }
                }
            })
            .catch(() => {});
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const domainTopics = useMemo(() => {
        return catalog.domains?.find((d) => d.name === domain)?.topics || [];
    }, [catalog, domain]);

    const visibleTopics = useMemo(() => {
        const q = topicQuery.trim().toLowerCase();
        if (!q) {
            return domainTopics.map((t) => ({ domain, topic: t, crossDomain: false }));
        }
        const results = [];
        for (const d of catalog.domains || []) {
            for (const t of d.topics || []) {
                if (t.toLowerCase().includes(q) || d.name.toLowerCase().includes(q)) {
                    results.push({ domain: d.name, topic: t, crossDomain: d.name !== domain });
                }
            }
        }
        return results;
    }, [topicQuery, domainTopics, catalog.domains, domain]);

    const onDomainChange = (name) => {
        setDomain(name);
        setTopicQuery("");
        const d = catalog.domains.find((x) => x.name === name);
        setTopic(d?.topics?.[0] || "");
    };

    const startSession = async () => {
        if (!domain || !topic) {
            toast.error("Pick a domain and topic.");
            return;
        }
        setLoading(true);
        try {
            const { data } = await api.post("/ai/generate", {
                domain,
                topic,
                difficulty,
                length,
                include_code: includeCode,
            });
            navigate("/practice", {
                state: {
                    question: data.question || null,
                    mode: data.mode || (data.question ? "qa" : "passage"),
                    text: data.text,
                    notes: data.notes,
                    domain,
                    topic,
                    difficulty,
                    length,
                    include_code: includeCode,
                },
            });
        } catch (e) {
            toast.error("AI failed to generate content. Try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !loading && domain && topic) {
                e.preventDefault();
                startSession();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loading, domain, topic, difficulty, length, includeCode]);

    return (
        <Layout>
            <div className="max-w-6xl mx-auto px-6 py-10 sm:py-12">
                {/* Header */}
                <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
                    <div>
                        <p className="text-label uppercase text-zinc-400 font-mono mb-2">
                            Workspace
                        </p>
                        <h1 className="font-mono text-3xl sm:text-4xl text-zinc-100 tracking-tight font-semibold">
                            Welcome back, {user?.name || "Engineer"}.
                        </h1>
                    </div>
                    {stats && stats.total_sessions > 0 && (
                        <div className="flex items-center gap-3 flex-wrap" data-testid="dashboard-stats-row">
                            <MiniStat
                                icon={<TrendingUp className="h-3.5 w-3.5" />}
                                label="Avg WPM"
                                numericValue={Number(stats.avg_wpm) || 0}
                                decimals={1}
                            />
                            <MiniStat
                                icon={<Target className="h-3.5 w-3.5" />}
                                label="Avg Acc"
                                numericValue={Number(stats.avg_accuracy) || 0}
                                decimals={1}
                                suffix="%"
                            />
                            <MiniStat
                                icon={<Timer className="h-3.5 w-3.5" />}
                                label="Runs"
                                numericValue={Number(stats.total_sessions) || 0}
                            />
                        </div>
                    )}
                </div>

                {/* Streak + Daily Goal + Auto-Adapt */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-9">
                    {stats ? (
                        <>
                            <StreakCard streak={stats.streak} />
                            <DailyGoalCard streak={stats.streak} />
                            <RecommendationCard
                                recommendation={stats.recommendation}
                                onApply={(r) => {
                                    if (r.difficulty) setDifficulty(r.difficulty);
                                    if (r.length) setLength(r.length);
                                    toast.success("Auto-adapt applied.");
                                    document
                                        .querySelector("[data-testid=start-session-btn]")
                                        ?.scrollIntoView({ behavior: "smooth", block: "center" });
                                }}
                            />
                        </>
                    ) : (
                        <>
                            <Skeleton className="h-[146px] w-full" />
                            <Skeleton className="h-[146px] w-full" />
                            <Skeleton className="h-[146px] w-full" />
                        </>
                    )}
                </div>

                {stats && stats.heatmap && Object.keys(stats.heatmap).length > 0 && (
                    <div className="mb-9">
                        <KeyboardHeatmap heatmapData={stats.heatmap} />
                    </div>
                )}

                {/* Domain selector */}
                <section className="mb-7">
                    <SectionLabel>1 · Choose Your Domain</SectionLabel>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                        {catalog.domains.map((d) => {
                            const Icon = DOMAIN_ICONS[d.name] || Terminal;
                            const active = domain === d.name;
                            return (
                                <button
                                    key={d.name}
                                    type="button"
                                    onClick={() => onDomainChange(d.name)}
                                    data-testid={`domain-${d.name.toLowerCase().replace(/\W+/g, "-")}`}
                                    className={`relative tf-surface-2 px-3.5 py-3 text-left transition-colors group ${
                                        active
                                            ? "border-blue-500/60 bg-blue-500/[0.08]"
                                            : "hover:border-forge-line-strong hover:bg-forge-surface3"
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <Icon
                                            className={`h-4 w-4 transition-colors ${
                                                active ? "text-blue-400" : "text-zinc-400 group-hover:text-zinc-200"
                                            }`}
                                        />
                                        <span className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-mono tabular-nums">
                                            {d.topics.length}
                                            {active && (
                                                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                                            )}
                                        </span>
                                    </div>
                                    <div className="font-mono text-xs sm:text-sm text-zinc-100 font-medium truncate">
                                        {d.name}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Document upload card */}
                <section className="mb-8">
                    <SectionLabel>Or · Type From Your Documents</SectionLabel>
                    <button
                        type="button"
                        onClick={() => navigate("/documents")}
                        data-testid="open-documents-btn"
                        className="tf-surface-2 p-5 w-full text-left hover:border-blue-500/40 hover:bg-blue-500/[0.03] transition-colors group"
                    >
                        <div className="flex items-center gap-4">
                            <div className="h-11 w-11 rounded-card grid place-items-center border border-forge-line bg-white/[0.03] group-hover:border-blue-500/35 group-hover:bg-blue-500/10 transition-colors">
                                <FileUp className="h-5 w-5 text-zinc-400 group-hover:text-blue-400 transition-colors" />
                            </div>
                            <div>
                                <div className="font-mono text-sm text-zinc-100 font-medium">
                                    My Document Library
                                </div>
                                <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                                    Upload PDFs, notes, or source code · Practice custom typing passages or generate RAG drills
                                </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-zinc-400 ml-auto group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                        </div>
                    </button>
                </section>

                {/* Topic + difficulty + length */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <div className="lg:col-span-2 tf-surface-2 p-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                            <SectionLabel
                                className="mb-0"
                                right={
                                    <span className="text-[10px] font-mono text-zinc-400 tabular-nums">
                                        {visibleTopics.length} {topicQuery.trim() ? "matches" : "available"}
                                    </span>
                                }
                            >
                                2 · Pick a Topic
                            </SectionLabel>

                            <div className="relative w-full sm:w-56">
                                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400 pointer-events-none" />
                                <label htmlFor="dashboard-topic-search" className="sr-only">
                                    Filter topics across all domains
                                </label>
                                <input
                                    id="dashboard-topic-search"
                                    type="text"
                                    value={topicQuery}
                                    onChange={(e) => setTopicQuery(e.target.value)}
                                    placeholder="Filter 163 topics..."
                                    className="w-full bg-forge-ground border border-forge-line rounded-control pl-8 pr-7 py-1.5 text-xs font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500/60"
                                />
                                {topicQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setTopicQuery("")}
                                        aria-label="Clear topic filter"
                                        className="absolute right-2 top-2 text-zinc-400 hover:text-zinc-100"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {visibleTopics.length === 0 ? (
                            <div className="py-12 text-center font-mono text-xs text-zinc-400">
                                No matching topics for "{topicQuery}".
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[296px] overflow-y-auto pr-1">
                                {visibleTopics.map((item) => {
                                    const active = domain === item.domain && topic === item.topic;
                                    return (
                                        <button
                                            type="button"
                                            key={`${item.domain}-${item.topic}`}
                                            onClick={() => {
                                                setDomain(item.domain);
                                                setTopic(item.topic);
                                            }}
                                            data-testid={`topic-${item.topic.toLowerCase().replace(/\W+/g, "-")}`}
                                            className={`relative flex items-center justify-between gap-2 text-left rounded-control border px-3.5 py-2.5 text-sm font-mono transition-colors ${
                                                active
                                                    ? "border-blue-500/45 text-zinc-100"
                                                    : "border-forge-hairline text-zinc-400 hover:border-forge-line hover:text-zinc-100"
                                            }`}
                                        >
                                            {active && (
                                                <motion.span
                                                    layoutId="topic-active-bg"
                                                    transition={SPRING_HOVER}
                                                    className="absolute inset-0 rounded-control bg-blue-500/10 -z-10"
                                                />
                                            )}
                                            <span className="flex items-center gap-2.5 min-w-0">
                                                <span
                                                    className={`h-2 w-2 rounded-full shrink-0 transition-all ${
                                                        active
                                                            ? "bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.9)]"
                                                            : "border border-zinc-600 bg-transparent"
                                                    }`}
                                                />
                                                <span className="truncate">{item.topic}</span>
                                            </span>
                                            {topicQuery.trim() && (
                                                <span className="text-label uppercase px-1.5 py-0.5 rounded-chip bg-white/[0.04] text-zinc-400 shrink-0">
                                                    {item.domain}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="tf-surface-2 p-6 flex flex-col justify-between gap-6">
                        <div className="space-y-5">
                            <SectionLabel className="mb-1">3 · Tune Your Run</SectionLabel>

                            <div>
                                <div className="text-label uppercase text-zinc-400 font-mono mb-2">
                                    Difficulty
                                </div>
                                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-card bg-forge-ground border border-forge-hairline">
                                    {(catalog.difficulties || ["Beginner", "Intermediate", "Advanced"]).map((d) => {
                                        const active = difficulty === d;
                                        return (
                                            <button
                                                key={d}
                                                type="button"
                                                onClick={() => setDifficulty(d)}
                                                data-testid={`difficulty-${d.toLowerCase()}`}
                                                className={`relative w-full rounded-control px-1 py-1.5 text-[11px] font-mono transition-colors truncate ${
                                                    active ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-100"
                                                }`}
                                            >
                                                {active && (
                                                    <motion.span
                                                        layoutId="difficulty-active-pill"
                                                        transition={SPRING_HOVER}
                                                        className="absolute inset-0 rounded-control bg-blue-600/25 border border-blue-500/45 -z-0"
                                                    />
                                                )}
                                                <span className="relative z-10">{d.toLowerCase()}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <div className="text-label uppercase text-zinc-400 font-mono mb-2">
                                    Length
                                </div>
                                <div className="space-y-2">
                                    {Object.entries(LENGTH_LABELS).map(([k, label]) => {
                                        const active = length === k;
                                        return (
                                            <button
                                                key={k}
                                                type="button"
                                                onClick={() => setLength(k)}
                                                data-testid={`length-${k}`}
                                                className={`w-full flex items-center gap-2.5 text-left rounded-control border px-3 py-2 text-xs font-mono transition-all ${
                                                    active
                                                        ? "border-blue-500/50 bg-blue-500/10 text-zinc-100"
                                                        : "border-forge-hairline text-zinc-400 hover:border-forge-line hover:text-zinc-100"
                                                }`}
                                            >
                                                <span
                                                    className={`h-2 w-2 rounded-full shrink-0 ${
                                                        active ? "bg-blue-400" : "border border-zinc-600"
                                                    }`}
                                                />
                                                {label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-1">
                                <label
                                    htmlFor="include-code-switch"
                                    className="text-xs font-mono text-zinc-400 cursor-pointer"
                                >
                                    Include Code Snippet
                                </label>
                                <button
                                    id="include-code-switch"
                                    type="button"
                                    role="switch"
                                    aria-checked={includeCode}
                                    onClick={() => setIncludeCode((v) => !v)}
                                    data-testid="include-code-toggle"
                                    className={`relative h-5 w-9 rounded-full transition-colors ${
                                        includeCode ? "bg-blue-600" : "bg-zinc-700"
                                    }`}
                                >
                                    <span
                                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                                            includeCode ? "left-[18px]" : "left-0.5"
                                        }`}
                                    />
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={startSession}
                            disabled={loading || !domain || !topic}
                            data-testid="start-session-btn"
                            className="w-full inline-flex items-center justify-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-6 py-3 font-mono text-sm transition-colors"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Generating passage...
                                </>
                            ) : (
                                <>
                                    Begin Run
                                    <kbd className="hidden sm:inline-block ml-1 rounded-chip border border-forge-line-strong bg-black/20 px-1.5 py-0.5 text-[10px] font-normal">
                                        ⌘↵
                                    </kbd>
                                    <ArrowRight className="h-4 w-4" />
                                </>
                            )}
                        </button>
                    </div>
                </section>
            </div>
        </Layout>
    );
}

function MiniStat({ icon, label, numericValue, decimals = 0, suffix = "" }) {
    return (
        <div className="tf-surface-2 px-4 py-2.5 flex items-center gap-3">
            <span className="text-blue-400">{icon}</span>
            <div>
                <div className="text-label uppercase text-zinc-400 font-mono">
                    {label}
                </div>
                <div className="font-mono text-sm text-zinc-100 font-medium tabular-nums">
                    {numericValue.toFixed(decimals)}
                    {suffix}
                </div>
            </div>
        </div>
    );
}

function StreakCard({ streak }) {
    const cur = streak?.current ?? 0;
    const longest = streak?.longest ?? 0;
    const hot = cur >= 3;
    return (
        <div
            className={`tf-surface-2 p-5 h-full flex items-center gap-4 ${
                hot ? "border-amber-500/35" : ""
            }`}
            data-testid="streak-card"
        >
            <div
                className={`h-12 w-12 rounded-control grid place-items-center border shrink-0 ${
                    hot
                        ? "bg-amber-500/15 border-amber-500/35 text-amber-400"
                        : cur > 0
                        ? "bg-blue-500/10 border-blue-500/30 text-blue-400"
                        : "bg-white/[0.03] border-forge-line text-zinc-400"
                }`}
            >
                <Flame className="h-5 w-5" />
            </div>
            <div className="flex-1">
                <div className="text-label uppercase text-zinc-400 font-mono">
                    Current Streak
                </div>
                <div className="font-mono text-2xl text-zinc-100 mt-0.5 font-semibold tabular-nums" data-testid="streak-value">
                    {cur}{" "}
                    <span className="text-zinc-400 text-sm font-normal">
                        {cur === 1 ? "day" : "days"}
                    </span>
                </div>
                <div className="text-[11px] text-zinc-400 font-mono mt-1 tabular-nums">
                    longest · {longest}d
                </div>
            </div>
        </div>
    );
}

function DailyGoalCard({ streak }) {
    const today = streak?.today ?? 0;
    const goal = streak?.goal ?? 3;
    const met = streak?.goal_met;
    return (
        <div
            className={`tf-surface-2 p-5 h-full flex items-center gap-4 ${
                met ? "border-emerald-500/30 bg-emerald-500/[0.03]" : ""
            }`}
            data-testid="daily-goal-card"
        >
            <CircularProgress
                value={today}
                max={goal}
                size={64}
                strokeWidth={5}
                color={met ? "#10B981" : "#3B82F6"}
            >
                <span className="font-mono text-xs font-semibold text-zinc-100 tabular-nums">
                    {today}/{goal}
                </span>
            </CircularProgress>

            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-label uppercase text-zinc-400 font-mono">
                        Daily Goal
                    </span>
                    {met && (
                        <span
                            className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full"
                            data-testid="goal-met-badge"
                        >
                            <CheckCircle2 className="h-3 w-3" />
                            Complete
                        </span>
                    )}
                </div>
                <div className="font-mono text-xl text-zinc-100 font-semibold tabular-nums">
                    {today}{" "}
                    <span className="text-zinc-400 text-xs font-normal">/ {goal} runs</span>
                </div>
                <div className="text-[11px] text-zinc-400 font-mono mt-1 leading-snug">
                    {met
                        ? "Goal complete. Keep your streak rolling."
                        : `${Math.max(0, goal - today)} more to keep your streak alive.`}
                </div>
            </div>
        </div>
    );
}

function RecommendationCard({ recommendation, onApply }) {
    const r = recommendation;
    if (!r) return null;
    return (
        <div className="tf-surface-2 border-blue-500/35 p-5 h-full flex flex-col justify-between">
            <div data-testid="recommendation-card" className="relative">
                <div className="flex items-center gap-2 mb-2">
                    <Zap className="h-3.5 w-3.5 text-blue-400" />
                    <span className="text-label uppercase text-blue-400 font-mono">
                        Auto-adapt
                    </span>
                </div>
                <div
                    className="font-mono text-xs sm:text-sm text-zinc-100 leading-relaxed"
                    data-testid="recommendation-reason"
                >
                    {r.reason}
                </div>
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <span className="px-2 py-0.5 rounded-control bg-white/5 border border-forge-line text-[10px] font-mono text-zinc-300">
                        {r.difficulty}
                    </span>
                    <span className="px-2 py-0.5 rounded-control bg-white/5 border border-forge-line text-[10px] font-mono text-zinc-300">
                        {r.length}
                    </span>
                    {r.based_on_sessions > 0 && (
                        <span className="text-[10px] font-mono text-zinc-400 tabular-nums">
                            last {r.based_on_sessions} runs
                        </span>
                    )}
                </div>
            </div>
            <button
                type="button"
                onClick={() => onApply(r)}
                data-testid="apply-recommendation-btn"
                className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-control bg-blue-600/90 hover:bg-blue-500 text-white px-3 py-2 text-xs font-mono transition-colors"
            >
                Apply Settings
                <ArrowRight className="h-3.5 w-3.5" />
            </button>
        </div>
    );
}
