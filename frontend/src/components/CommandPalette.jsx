import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import {
    Search,
    Terminal,
    BookOpen,
    BarChart3,
    Settings,
    Volume2,
    VolumeX,
    LogOut,
    CornerDownLeft,
    Command,
} from "lucide-react";
import { useSound } from "@/hooks/useSound";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function CommandPalette({ open, onOpenChange }) {
    const navigate = useNavigate();
    const { enabled: soundEnabled, toggle: toggleSound } = useSound();
    const { logout } = useAuth();
    const [query, setQuery] = useState("");
    const [activeIdx, setActiveIdx] = useState(0);

    const actions = useMemo(
        () => [
            {
                id: "nav-practice",
                group: "Navigate",
                label: "Practice & Topic Selector",
                shortcut: ["G", "P"],
                icon: Terminal,
                run: () => navigate("/dashboard"),
            },
            {
                id: "nav-documents",
                group: "Navigate",
                label: "Document Library & RAG",
                shortcut: ["G", "D"],
                icon: BookOpen,
                run: () => navigate("/documents"),
            },
            {
                id: "nav-history",
                group: "Navigate",
                label: "History & Progress",
                shortcut: ["G", "H"],
                icon: BarChart3,
                run: () => navigate("/history"),
            },
            {
                id: "nav-settings",
                group: "Navigate",
                label: "User Settings & Goals",
                shortcut: ["G", "S"],
                icon: Settings,
                run: () => navigate("/settings"),
            },
            {
                id: "toggle-sound",
                group: "Preferences",
                label: soundEnabled ? "Mute Typing Sounds" : "Enable Typing Sounds",
                shortcut: ["M"],
                icon: soundEnabled ? VolumeX : Volume2,
                run: () => {
                    toggleSound();
                    toast.success(soundEnabled ? "Typing sounds muted." : "Typing sounds enabled.");
                },
            },
            {
                id: "sign-out",
                group: "Account",
                label: "Sign Out",
                shortcut: [],
                icon: LogOut,
                run: async () => {
                    await logout();
                    navigate("/login");
                },
            },
        ],
        [navigate, soundEnabled, toggleSound, logout]
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return actions;
        return actions.filter(
            (a) =>
                a.label.toLowerCase().includes(q) ||
                a.group.toLowerCase().includes(q)
        );
    }, [actions, query]);

    useEffect(() => {
        setActiveIdx(0);
    }, [query, open]);

    useEffect(() => {
        if (!open) setQuery("");
    }, [open]);

    const execute = (item) => {
        if (!item) return;
        onOpenChange(false);
        item.run();
    };

    const onKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIdx((i) =>
                filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
            );
        } else if (e.key === "Enter") {
            e.preventDefault();
            execute(filtered[activeIdx]);
        }
    };

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                <Dialog.Content
                    onKeyDown={onKeyDown}
                    className="fixed left-1/2 top-[18%] z-50 -translate-x-1/2 w-[92vw] max-w-lg tf-surface-3 overflow-hidden shadow-2xl"
                >
                    <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
                    <Dialog.Description className="sr-only">
                        Navigate pages or toggle preferences using your keyboard.
                    </Dialog.Description>

                    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-forge-hairline">
                        <Search className="h-4 w-4 text-zinc-400 shrink-0" />
                        <label htmlFor="command-palette-search" className="sr-only">
                            Command palette search
                        </label>
                        <input
                            id="command-palette-search"
                            name="command-palette-search"
                            type="text"
                            autoFocus
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Type a command or destination..."
                            className="w-full bg-transparent text-sm font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
                        />
                        <kbd className="rounded-chip border border-forge-line bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-mono text-zinc-400">
                            Esc
                        </kbd>
                    </div>

                    <div className="max-h-72 overflow-y-auto p-2" role="listbox" aria-label="Commands">
                        {filtered.length === 0 ? (
                            <div className="py-8 text-center text-xs font-mono text-zinc-400">
                                No matching commands.
                            </div>
                        ) : (
                            filtered.map((item, idx) => {
                                const Icon = item.icon;
                                const active = idx === activeIdx;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        role="option"
                                        aria-selected={active}
                                        onMouseEnter={() => setActiveIdx(idx)}
                                        onClick={() => execute(item)}
                                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-control text-left font-mono text-xs transition-colors ${
                                            active
                                                ? "bg-blue-500/15 text-zinc-100 border border-blue-500/30"
                                                : "text-zinc-300 hover:bg-white/[0.04] border border-transparent"
                                        }`}
                                    >
                                        <span className="flex items-center gap-2.5">
                                            <Icon
                                                className={`h-3.5 w-3.5 ${
                                                    active ? "text-blue-400" : "text-zinc-400"
                                                }`}
                                            />
                                            <span>{item.label}</span>
                                        </span>
                                        <span className="flex items-center gap-2 text-[10px] text-zinc-400">
                                            {item.shortcut?.length > 0 && (
                                                <span className="hidden sm:inline-flex items-center gap-1">
                                                    {item.shortcut.map((k, ki) => (
                                                        <kbd
                                                            key={ki}
                                                            className="min-w-[18px] text-center rounded-chip border border-forge-line bg-white/[0.04] px-1 py-0.5 text-[9px] font-mono text-zinc-300"
                                                        >
                                                            {k}
                                                        </kbd>
                                                    ))}
                                                </span>
                                            )}
                                            {active && <CornerDownLeft className="h-3 w-3 text-blue-400" />}
                                        </span>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    <div className="px-4 py-2.5 border-t border-forge-hairline bg-forge-surface1 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                        <span className="flex items-center gap-1.5">
                            <Command className="h-3 w-3 text-blue-400" />
                            Quick Actions
                        </span>
                        <span>↑↓ Navigate · Enter Select</span>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
