import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as Tabs from "@radix-ui/react-tabs";
import { motion } from "framer-motion";
import api from "@/lib/api";
import Layout from "@/components/Layout";
import {
    AreaChart,
    Area,
    ResponsiveContainer,
    XAxis,
    YAxis,
    Tooltip,
    BarChart,
    Bar,
    CartesianGrid,
    Cell,
} from "recharts";
import { ArrowRight, Download, Keyboard } from "lucide-react";
import { toast } from "sonner";
import { SectionLabel, BigStat, Skeleton } from "@/components/SharedUI";
import { SPRING_HOVER } from "@/lib/motion";
import {
    CHART_TOOLTIP_STYLE,
    CHART_AXIS_COLOR,
    CHART_GRID_STROKE,
} from "@/lib/chartTheme";

export default function History() {
    const [stats, setStats] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [domainFilter, setDomainFilter] = useState("All");
    const [chartMetric, setChartMetric] = useState("both"); // "both" | "wpm" | "acc"
    const [visibleCount, setVisibleCount] = useState(15);
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([
            api.get("/sessions/stats/overview").then((r) => r.data),
            api.get("/sessions").then((r) => r.data),
        ])
            .then(([s, ss]) => {
                setStats(s);
                setSessions(ss);
            })
            .finally(() => setLoading(false));
    }, []);

    const domains = useMemo(() => {
        const set = new Set(sessions.map((s) => s.domain).filter(Boolean));
        return ["All", ...Array.from(set)];
    }, [sessions]);

    const filteredSessions = useMemo(() => {
        if (domainFilter === "All") return sessions;
        return sessions.filter((s) => s.domain === domainFilter);
    }, [sessions, domainFilter]);

    // Chronological WPM series (max 6 runs) per domain for table sparklines
    const domainTrendMap = useMemo(() => {
        const map = {};
        for (const s of [...sessions].reverse()) {
            if (!s.domain) continue;
            if (!map[s.domain]) map[s.domain] = [];
            map[s.domain].push(Number(s.wpm) || 0);
        }
        for (const k of Object.keys(map)) {
            map[k] = map[k].slice(-6);
        }
        return map;
    }, [sessions]);

    const visibleSessions = filteredSessions.slice(0, visibleCount);
    const empty = !stats || stats.total_sessions === 0;

    const handleExport = async () => {
        try {
            const response = await api.get("/sessions/export", { responseType: "blob" });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "typeforge_export.csv");
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success("Export successful.");
        } catch (e) {
            toast.error("Failed to export history.");
        }
    };

    const toggleDomainBar = (data) => {
        const clicked = data?.domain || data?.payload?.domain;
        if (!clicked) return;
        setDomainFilter((prev) => (prev === clicked ? "All" : clicked));
    };

    return (
        <Layout>
            <div className="max-w-6xl mx-auto px-6 py-12">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                    <div>
                        <p className="text-label uppercase text-zinc-400 font-mono mb-2">
                            Session Analytics
                        </p>
                        <h1 className="font-mono text-3xl sm:text-4xl text-zinc-100 tracking-tight font-semibold">
                            History & Progress
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={handleExport}
                            className="inline-flex items-center gap-2 rounded-control border border-forge-line bg-forge-surface2 hover:bg-forge-surface3 text-zinc-100 px-4 py-2.5 font-mono text-sm transition-colors"
                        >
                            <Download className="h-4 w-4" />
                            Export CSV
                        </button>
                        <Link
                            to="/dashboard"
                            data-testid="history-new-run"
                            className="inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 font-mono text-sm transition-colors"
                        >
                            New Run
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>

                {loading ? (
                    <>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <Skeleton className="h-[108px] w-full" />
                            <Skeleton className="h-[108px] w-full" />
                            <Skeleton className="h-[108px] w-full" />
                            <Skeleton className="h-[108px] w-full" />
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2">
                                <Skeleton className="h-[340px] w-full" />
                            </div>
                            <div>
                                <Skeleton className="h-[340px] w-full" />
                            </div>
                            <div className="lg:col-span-3">
                                <Skeleton className="h-64 w-full" />
                            </div>
                        </div>
                    </>
                ) : empty ? (
                    <div className="tf-surface-2 p-14 text-center">
                        <div className="mx-auto mb-5 w-16 h-16 rounded-card border border-forge-line bg-forge-surface1 flex items-center justify-center">
                            <Keyboard className="h-7 w-7 text-zinc-400" />
                        </div>
                        <p className="font-mono text-xl text-zinc-100">No Runs Yet.</p>
                        <p className="text-sm text-zinc-400 mt-2 max-w-md mx-auto">
                            Complete your first typing session to track speed, accuracy, and domain progress.
                        </p>
                        <Link
                            to="/dashboard"
                            className="mt-6 inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 text-sm font-mono transition-colors"
                        >
                            Start Now
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <BigStat label="TOTAL RUNS" numericValue={stats.total_sessions} />
                            <BigStat label="AVG WPM" numericValue={stats.avg_wpm} decimals={1} accent="blue" />
                            <BigStat label="BEST WPM" numericValue={stats.best_wpm} decimals={1} accent="green" />
                            <BigStat label="AVG ACC" numericValue={stats.avg_accuracy} decimals={1} suffix="%" />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div
                                className="tf-surface-2 p-6 lg:col-span-2"
                                role="region"
                                aria-label="WPM and accuracy progression over recent sessions"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                    <div className="text-label uppercase text-zinc-400 font-mono">
                                        WPM & Accuracy Over Time
                                    </div>
                                    <div className="inline-flex rounded-control border border-forge-line bg-forge-ground p-0.5 font-mono text-[10px]">
                                        {[
                                            { id: "both", label: "Both" },
                                            { id: "wpm", label: "WPM" },
                                            { id: "acc", label: "Accuracy" },
                                        ].map((m) => (
                                            <button
                                                key={m.id}
                                                type="button"
                                                onClick={() => setChartMetric(m.id)}
                                                className={`px-2.5 py-1 rounded-control transition-colors ${
                                                    chartMetric === m.id
                                                        ? "bg-blue-500/20 text-blue-300"
                                                        : "text-zinc-400 hover:text-zinc-100"
                                                }`}
                                            >
                                                {m.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="w-full" style={{ height: 256 }}>
                                    <ResponsiveContainer width="100%" height={256}>
                                        <AreaChart data={stats.last_30}>
                                            <defs>
                                                <linearGradient id="historyWpmGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                                </linearGradient>
                                                <linearGradient id="historyAccGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.22} />
                                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid stroke={CHART_GRID_STROKE} vertical={false} />
                                            <XAxis
                                                dataKey="date"
                                                stroke={CHART_AXIS_COLOR}
                                                fontSize={10}
                                                tickLine={false}
                                                axisLine={false}
                                                tick={{ fontFamily: "IBM Plex Mono", fill: CHART_AXIS_COLOR }}
                                            />
                                            <YAxis
                                                yAxisId="wpm"
                                                stroke={CHART_AXIS_COLOR}
                                                fontSize={10}
                                                tickLine={false}
                                                axisLine={false}
                                                width={34}
                                                hide={chartMetric === "acc"}
                                                tick={{ fontFamily: "IBM Plex Mono", fill: CHART_AXIS_COLOR }}
                                            />
                                            <YAxis
                                                yAxisId="acc"
                                                orientation="right"
                                                domain={[60, 100]}
                                                stroke="#10B981"
                                                fontSize={10}
                                                tickLine={false}
                                                axisLine={false}
                                                width={36}
                                                hide={chartMetric === "wpm"}
                                                tickFormatter={(v) => `${v}%`}
                                                tick={{ fontFamily: "IBM Plex Mono", fill: "#34D399" }}
                                            />
                                            <Tooltip
                                                cursor={{ stroke: "rgba(96,165,250,0.35)", strokeWidth: 1 }}
                                                contentStyle={CHART_TOOLTIP_STYLE}
                                            />
                                            {(chartMetric === "both" || chartMetric === "wpm") && (
                                                <Area
                                                    yAxisId="wpm"
                                                    type="monotone"
                                                    dataKey="avg_wpm"
                                                    stroke="#3B82F6"
                                                    strokeWidth={2.5}
                                                    fill="url(#historyWpmGrad)"
                                                    dot={{ r: 2.5, fill: "#60A5FA" }}
                                                    activeDot={{ r: 5 }}
                                                    name="avg wpm"
                                                />
                                            )}
                                            {(chartMetric === "both" || chartMetric === "acc") && (
                                                <Area
                                                    yAxisId="acc"
                                                    type="monotone"
                                                    dataKey="avg_accuracy"
                                                    stroke="#10B981"
                                                    strokeWidth={2}
                                                    fill="url(#historyAccGrad)"
                                                    dot={false}
                                                    name="avg accuracy (%)"
                                                />
                                            )}
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div
                                className="tf-surface-2 p-6"
                                role="region"
                                aria-label="Average WPM breakdown by computer science domain"
                            >
                                <SectionLabel
                                    right={
                                        <span className="text-[10px] font-mono text-zinc-400">
                                            click bar to filter
                                        </span>
                                    }
                                >
                                    By Domain
                                </SectionLabel>
                                <div className="w-full" style={{ height: 256 }}>
                                    <ResponsiveContainer width="100%" height={256}>
                                        <BarChart data={stats.by_domain} layout="vertical">
                                            <XAxis type="number" hide />
                                            <YAxis
                                                type="category"
                                                dataKey="domain"
                                                stroke={CHART_AXIS_COLOR}
                                                fontSize={10}
                                                axisLine={false}
                                                tickLine={false}
                                                width={88}
                                                tick={{ fontFamily: "IBM Plex Mono", fill: CHART_AXIS_COLOR }}
                                            />
                                            <Tooltip
                                                cursor={{ fill: "rgba(255,255,255,0.03)" }}
                                                contentStyle={CHART_TOOLTIP_STYLE}
                                            />
                                            <Bar
                                                dataKey="avg_wpm"
                                                radius={[0, 6, 6, 0]}
                                                maxBarSize={28}
                                                className="cursor-pointer"
                                                onClick={toggleDomainBar}
                                            >
                                                {(stats.by_domain || []).map((entry) => {
                                                    const selected = domainFilter === entry.domain;
                                                    const dimmed = domainFilter !== "All" && !selected;
                                                    return (
                                                        <Cell
                                                            key={entry.domain}
                                                            fill={selected ? "#60A5FA" : "#3B82F6"}
                                                            fillOpacity={dimmed ? 0.35 : 1}
                                                        />
                                                    );
                                                })}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Recent Runs Table with Domain Tabs + Mobile Cards */}
                            <div className="tf-surface-2 p-6 lg:col-span-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                                    <SectionLabel className="mb-0">Recent Runs</SectionLabel>

                                    <Tabs.Root value={domainFilter} onValueChange={setDomainFilter}>
                                        <Tabs.List className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
                                            {domains.map((dom) => {
                                                const active = domainFilter === dom;
                                                return (
                                                    <Tabs.Trigger
                                                        key={dom}
                                                        value={dom}
                                                        className={`relative px-3 py-1.5 rounded-control text-[11px] font-mono whitespace-nowrap transition-colors ${
                                                            active
                                                                ? "text-zinc-100"
                                                                : "text-zinc-400 hover:text-zinc-100"
                                                        }`}
                                                    >
                                                        {active && (
                                                            <motion.span
                                                                layoutId="history-domain-tab"
                                                                transition={SPRING_HOVER}
                                                                className="absolute inset-0 rounded-control bg-blue-500/15 border border-blue-500/35 -z-10"
                                                            />
                                                        )}
                                                        {dom}
                                                    </Tabs.Trigger>
                                                );
                                            })}
                                        </Tabs.List>
                                    </Tabs.Root>
                                </div>

                                {/* Mobile stacked session cards (< sm) */}
                                <div className="sm:hidden space-y-2.5">
                                    {visibleSessions.map((s) => (
                                        <Link
                                            key={s.id}
                                            to={`/results/${s.id}`}
                                            className="block tf-surface-1 p-4 hover:border-blue-500/40 transition-colors"
                                        >
                                            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                                                <span className="text-blue-400 font-medium">{s.domain}</span>
                                                <span className="text-zinc-400 tabular-nums">
                                                    {new Date(s.created_at).toLocaleDateString(undefined, {
                                                        month: "short",
                                                        day: "numeric",
                                                    })}
                                                </span>
                                            </div>
                                            <div className="font-mono text-sm text-zinc-100 mt-1 truncate">
                                                {s.topic}
                                            </div>
                                            <div className="mt-2.5 flex items-center justify-between text-xs font-mono tabular-nums">
                                                <span className="text-zinc-400">{s.difficulty}</span>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-zinc-100 font-medium">
                                                        {s.wpm.toFixed(1)} WPM
                                                    </span>
                                                    <span className={s.accuracy >= 95 ? "text-emerald-400" : "text-zinc-300"}>
                                                        {s.accuracy.toFixed(1)}%
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>

                                {/* Desktop & tablet full telemetry table */}
                                <div className="hidden sm:block overflow-x-auto">
                                    <table className="w-full text-left font-mono text-sm" data-testid="history-table">
                                        <thead>
                                            <tr className="text-label uppercase text-zinc-400 border-b border-forge-hairline">
                                                <th className="py-3 pr-4">Date</th>
                                                <th className="py-3 pr-4">Domain</th>
                                                <th className="py-3 pr-4">Topic</th>
                                                <th className="py-3 pr-4">Diff</th>
                                                <th className="py-3 pr-4 hidden lg:table-cell">Trend</th>
                                                <th className="py-3 pr-4 text-right">WPM</th>
                                                <th className="py-3 pr-4 text-right">Acc</th>
                                                <th className="py-3 pr-4 text-right">Time</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {visibleSessions.map((s) => (
                                                <tr
                                                    key={s.id}
                                                    onClick={() => navigate(`/results/${s.id}`)}
                                                    className="group border-b border-forge-hairline hover:bg-white/[0.04] transition-colors cursor-pointer"
                                                >
                                                    <td className="py-3.5 pr-4 pl-2 text-zinc-400 border-l-2 border-transparent group-hover:border-blue-500 transition-colors tabular-nums">
                                                        {new Date(s.created_at).toLocaleString(undefined, {
                                                            month: "short",
                                                            day: "numeric",
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                        })}
                                                    </td>
                                                    <td className="py-3.5 pr-4 text-blue-400">{s.domain}</td>
                                                    <td className="py-3.5 pr-4 text-zinc-100">
                                                        <Link
                                                            to={`/results/${s.id}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="hover:text-blue-300 transition-colors focus-visible:underline"
                                                        >
                                                            {s.topic}
                                                        </Link>
                                                        {s.question && (
                                                            <div
                                                                title={s.question}
                                                                className="text-[11px] text-zinc-400 truncate max-w-[260px] mt-0.5"
                                                            >
                                                                Q: {s.question}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 pr-4 text-zinc-400">{s.difficulty}</td>
                                                    <td className="py-3.5 pr-4 hidden lg:table-cell">
                                                        <DomainSparkline values={domainTrendMap[s.domain]} />
                                                    </td>
                                                    <td className="py-3.5 pr-4 text-right text-zinc-100 tabular-nums font-medium">
                                                        {s.wpm.toFixed(1)}
                                                    </td>
                                                    <td
                                                        className={`py-3.5 pr-4 text-right tabular-nums ${
                                                            s.accuracy >= 95 ? "text-emerald-400" : "text-zinc-300"
                                                        }`}
                                                    >
                                                        {s.accuracy >= 95 && (
                                                            <span className="sr-only">High accuracy: </span>
                                                        )}
                                                        {s.accuracy.toFixed(1)}%
                                                    </td>
                                                    <td className="py-3.5 pr-4 text-right text-zinc-400 tabular-nums">
                                                        {s.duration_seconds.toFixed(1)}s
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {filteredSessions.length > visibleCount && (
                                    <div className="mt-5 flex justify-center">
                                        <button
                                            type="button"
                                            onClick={() => setVisibleCount((c) => c + 15)}
                                            className="px-4 py-2 rounded-control border border-forge-line bg-white/[0.03] hover:bg-white/[0.07] text-xs font-mono text-zinc-200 transition-colors"
                                        >
                                            Load More ({filteredSessions.length - visibleCount} remaining)
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </Layout>
    );
}

function DomainSparkline({ values = [] }) {
    if (!values || values.length < 2) {
        return <span className="text-[10px] text-zinc-600">—</span>;
    }
    const w = 48;
    const h = 16;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(1, max - min);
    const pts = values
        .map((v, idx) => {
            const x = (idx / (values.length - 1)) * w;
            const y = h - 2 - ((v - min) / span) * (h - 4);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");

    return (
        <svg
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            aria-hidden="true"
            className="overflow-visible"
        >
            <polyline
                fill="none"
                stroke="#3B82F6"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pts}
            />
        </svg>
    );
}
