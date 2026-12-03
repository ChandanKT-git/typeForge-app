import React, { useState } from "react";
import Layout from "@/components/Layout";
import { useAuth, formatApiErrorDetail } from "@/contexts/AuthContext";
import { useSound } from "@/hooks/useSound";
import { toast } from "sonner";
import api from "@/lib/api";
import { SectionLabel } from "@/components/SharedUI";
import { Save, User, Target, Lock, Loader2, Keyboard } from "lucide-react";

export default function Settings() {
    const { user, refresh } = useAuth();
    const { enabled: soundEnabled, toggle: toggleSound } = useSound();

    const [name, setName] = useState(user?.name || "");
    const [goal, setGoal] = useState(user?.daily_goal || 3);
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const [caretStyle, setCaretStyle] = useState(
        () => localStorage.getItem("tf_caret_style") || "bar"
    );
    const [fontSize, setFontSize] = useState(
        () => localStorage.getItem("tf_arena_size") || "md"
    );

    const initials = (name || user?.email || "E")
        .split(/[\s@]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join("");

    const clampGoal = (val) => {
        const parsed = parseInt(val, 10);
        if (Number.isNaN(parsed)) return 1;
        return Math.max(1, Math.min(100, parsed));
    };

    const handleCaretStyle = (style) => {
        setCaretStyle(style);
        localStorage.setItem("tf_caret_style", style);
        toast.success(`Arena caret set to ${style}.`);
    };

    const handleFontSize = (sz) => {
        setFontSize(sz);
        localStorage.setItem("tf_arena_size", sz);
        toast.success("Arena text size updated.");
    };

    const onSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {};
            const normalizedGoal = clampGoal(goal);
            if (name.trim() !== user?.name) payload.name = name;
            if (normalizedGoal !== user?.daily_goal) payload.daily_goal = normalizedGoal;
            if (password) payload.password = password;

            if (Object.keys(payload).length === 0) {
                toast("No changes to save.");
                setLoading(false);
                return;
            }

            await api.put("/auth/me", payload);
            await refresh();
            setGoal(normalizedGoal);
            toast.success("Profile updated successfully.");
            setPassword("");
        } catch (e) {
            toast.error(formatApiErrorDetail(e.response?.data?.detail));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="max-w-xl mx-auto px-6 py-12">
                <div className="flex items-center gap-4 mb-10">
                    <div className="h-12 w-12 rounded-card bg-blue-600/15 border border-blue-500/35 grid place-items-center font-mono text-lg font-semibold text-blue-300 shrink-0">
                        {initials}
                    </div>
                    <div>
                        <p className="text-label uppercase text-zinc-400 font-mono mb-1">
                            Preferences
                        </p>
                        <h1 className="font-mono text-3xl text-zinc-100 tracking-tight font-semibold">
                            User Settings
                        </h1>
                    </div>
                </div>

                <form onSubmit={onSave} className="space-y-6">
                    <div className="tf-surface-2 p-6">
                        <SectionLabel icon={<User className="h-3.5 w-3.5" />}>Profile Info</SectionLabel>
                        <div className="space-y-4">
                            <div>
                                <label
                                    htmlFor="settings-display-name"
                                    className="block text-xs font-mono text-zinc-300 mb-1.5"
                                >
                                    Display Name
                                </label>
                                <input
                                    id="settings-display-name"
                                    type="text"
                                    autoComplete="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your Name"
                                    className="w-full rounded-control border border-forge-line bg-forge-ground px-4 py-2.5 font-mono text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-blue-500/60 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-colors"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="settings-email"
                                    className="block text-xs font-mono text-zinc-300 mb-1.5"
                                >
                                    Email Address
                                </label>
                                <input
                                    id="settings-email"
                                    type="text"
                                    autoComplete="username"
                                    value={user?.email || ""}
                                    disabled
                                    className="w-full rounded-control border border-forge-hairline bg-white/[0.02] px-4 py-2.5 font-mono text-sm text-zinc-400 cursor-not-allowed"
                                />
                                <p className="text-[10px] text-zinc-400 mt-1.5 font-mono">
                                    Email cannot be changed at this time.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="tf-surface-2 p-6">
                        <SectionLabel icon={<Target className="h-3.5 w-3.5" />}>Training Goals</SectionLabel>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <label
                                    htmlFor="settings-goal-slider"
                                    className="text-xs font-mono text-zinc-300"
                                >
                                    Daily Runs Goal
                                </label>
                                <span className="font-mono text-lg text-blue-400 font-semibold tabular-nums">
                                    {goal} {Number(goal) === 1 ? "run" : "runs"}
                                </span>
                            </div>

                            <input
                                id="settings-goal-slider"
                                type="range"
                                min="1"
                                max="20"
                                value={Math.min(20, Math.max(1, Number(goal) || 1))}
                                onChange={(e) => setGoal(e.target.value)}
                                className="tf-range w-full"
                            />

                            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 tabular-nums">
                                <span>1</span>
                                <span>5 (rec)</span>
                                <span>10</span>
                                <span>15</span>
                                <span>20</span>
                            </div>

                            <div className="pt-2 flex items-center justify-between gap-3 border-t border-forge-hairline">
                                <label
                                    htmlFor="settings-goal-custom"
                                    className="text-[11px] font-mono text-zinc-400"
                                >
                                    Custom target (1–100):
                                </label>
                                <input
                                    id="settings-goal-custom"
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={goal}
                                    onChange={(e) => setGoal(e.target.value)}
                                    onBlur={(e) => setGoal(clampGoal(e.target.value))}
                                    className="w-24 rounded-control border border-forge-line bg-forge-ground px-3 py-1.5 font-mono text-xs text-zinc-100 text-right tabular-nums focus:border-blue-500/60 focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="tf-surface-2 p-6">
                        <SectionLabel icon={<Keyboard className="h-3.5 w-3.5" />}>
                            Arena Ergonomics (Local)
                        </SectionLabel>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-xs font-mono text-zinc-300">Caret Shape</span>
                                <div className="inline-flex rounded-control border border-forge-line bg-forge-ground p-1 font-mono text-[11px]">
                                    {["bar", "block", "underline"].map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => handleCaretStyle(c)}
                                            className={`px-3 py-1 rounded-control transition-colors ${
                                                caretStyle === c
                                                    ? "bg-blue-600/25 border border-blue-500/45 text-zinc-100"
                                                    : "text-zinc-400 hover:text-zinc-100 border border-transparent"
                                            }`}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-4">
                                <span className="text-xs font-mono text-zinc-300">Passage Font Size</span>
                                <div className="inline-flex rounded-control border border-forge-line bg-forge-ground p-1 font-mono text-[11px]">
                                    {[
                                        { k: "sm", label: "Compact" },
                                        { k: "md", label: "Default" },
                                        { k: "lg", label: "Large" },
                                    ].map((sz) => (
                                        <button
                                            key={sz.k}
                                            type="button"
                                            onClick={() => handleFontSize(sz.k)}
                                            className={`px-3 py-1 rounded-control transition-colors ${
                                                fontSize === sz.k
                                                    ? "bg-blue-600/25 border border-blue-500/45 text-zinc-100"
                                                    : "text-zinc-400 hover:text-zinc-100 border border-transparent"
                                            }`}
                                        >
                                            {sz.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-4 pt-1 border-t border-forge-hairline">
                                <label
                                    htmlFor="settings-sound-switch"
                                    className="text-xs font-mono text-zinc-300 cursor-pointer"
                                >
                                    Mechanical Keystroke Sounds
                                </label>
                                <button
                                    id="settings-sound-switch"
                                    type="button"
                                    role="switch"
                                    aria-checked={soundEnabled}
                                    onClick={toggleSound}
                                    className={`relative h-5 w-9 rounded-full transition-colors ${
                                        soundEnabled ? "bg-blue-600" : "bg-zinc-700"
                                    }`}
                                >
                                    <span
                                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                                            soundEnabled ? "left-[18px]" : "left-0.5"
                                        }`}
                                    />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="tf-surface-2 p-6">
                        <SectionLabel icon={<Lock className="h-3.5 w-3.5" />}>Security</SectionLabel>
                        <div>
                            <label
                                htmlFor="settings-new-password"
                                className="block text-xs font-mono text-zinc-300 mb-1.5"
                            >
                                New Password
                            </label>
                            <input
                                id="settings-new-password"
                                type="password"
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Leave blank to keep current"
                                className="w-full rounded-control border border-forge-line bg-forge-ground px-4 py-2.5 font-mono text-sm text-zinc-100 placeholder:text-zinc-400 focus:border-blue-500/60 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-colors"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-6 py-2.5 font-mono text-sm transition-colors"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
