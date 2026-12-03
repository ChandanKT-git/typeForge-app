import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import * as Popover from "@radix-ui/react-popover";
import * as Dialog from "@radix-ui/react-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useSound } from "@/hooks/useSound";
import {
    LogOut,
    Keyboard,
    BarChart3,
    Terminal,
    Volume2,
    VolumeX,
    Settings,
    BookOpen,
    Menu,
    X,
    ChevronDown,
    User,
    Command,
} from "lucide-react";
import { toast } from "sonner";
import CommandPalette from "@/components/CommandPalette";
import { SPRING_HOVER } from "@/lib/motion";

export default function Layout({ children, hideNav = false }) {
    const { user, logout } = useAuth();
    const { enabled, toggle } = useSound();
    const navigate = useNavigate();
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [cmdOpen, setCmdOpen] = useState(false);
    const gChordRef = useRef({ active: false, timer: null });

    useEffect(() => {
        if (hideNav) return;

        const clearChord = () => {
            if (gChordRef.current.timer) clearTimeout(gChordRef.current.timer);
            gChordRef.current.active = false;
            gChordRef.current.timer = null;
        };

        const isEditable = (el) => {
            if (!el) return false;
            const tag = el.tagName;
            return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
        };

        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                clearChord();
                setCmdOpen((o) => !o);
                return;
            }

            if (cmdOpen || location.pathname.startsWith("/practice")) return;
            if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
            if (isEditable(document.activeElement)) return;

            const key = e.key.toLowerCase();

            if (gChordRef.current.active) {
                clearChord();
                if (key === "p") {
                    e.preventDefault();
                    navigate("/dashboard");
                } else if (key === "d") {
                    e.preventDefault();
                    navigate("/documents");
                } else if (key === "h") {
                    e.preventDefault();
                    navigate("/history");
                } else if (key === "s") {
                    e.preventDefault();
                    navigate("/settings");
                }
                return;
            }

            if (key === "g") {
                gChordRef.current.active = true;
                gChordRef.current.timer = setTimeout(clearChord, 900);
            } else if (key === "m") {
                e.preventDefault();
                toggle();
                toast.success(enabled ? "Typing sounds muted." : "Typing sounds enabled.");
            }
        };

        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            clearChord();
        };
    }, [hideNav, cmdOpen, location.pathname, navigate, toggle, enabled]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 12);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        setMobileOpen(false);
        setMenuOpen(false);
    }, [location.pathname]);

    const onLogout = async () => {
        setMenuOpen(false);
        await logout();
        navigate("/login");
    };

    const initials = (user?.name || user?.email || "E")
        .split(/[\s@]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join("");

    return (
        <div className="tf-shell">
            {!hideNav && (
                <header
                    data-testid="app-header"
                    className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
                        scrolled
                            ? "border-forge-line bg-forge-ground/[0.92] backdrop-blur-md"
                            : "border-forge-hairline bg-forge-ground/85 backdrop-blur-sm"
                    }`}
                >
                    <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
                                <Dialog.Trigger asChild>
                                    <button
                                        type="button"
                                        aria-label="Open navigation menu"
                                        className="md:hidden p-2 -ml-2 rounded-control text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-colors"
                                    >
                                        <Menu className="h-5 w-5" />
                                    </button>
                                </Dialog.Trigger>
                                <Dialog.Portal>
                                    <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
                                    <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-72 bg-forge-surface1 border-r border-forge-line p-6 flex flex-col justify-between shadow-2xl">
                                        <div>
                                            <div className="flex items-center justify-between mb-8">
                                                <Link to="/dashboard" className="flex items-center gap-2">
                                                    <span className="h-7 w-7 rounded-control bg-blue-600/15 border border-blue-500/30 grid place-items-center">
                                                        <Keyboard className="h-4 w-4 text-blue-400" />
                                                    </span>
                                                    <span className="font-mono text-sm tracking-tight">
                                                        <span className="text-zinc-100">Type</span>
                                                        <span className="text-blue-400">Forge</span>
                                                    </span>
                                                </Link>
                                                <Dialog.Close asChild>
                                                    <button
                                                        type="button"
                                                        aria-label="Close menu"
                                                        className="p-1.5 rounded-control text-zinc-400 hover:text-zinc-100 hover:bg-white/5"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </Dialog.Close>
                                            </div>
                                            <Dialog.Title className="sr-only">Navigation Menu</Dialog.Title>
                                            <Dialog.Description className="sr-only">
                                                Primary routes and account controls.
                                            </Dialog.Description>
                                            <nav className="space-y-1.5 font-mono text-sm">
                                                <MobileNavItem to="/dashboard" icon={<Terminal className="h-4 w-4" />}>
                                                    Practice
                                                </MobileNavItem>
                                                <MobileNavItem to="/documents" icon={<BookOpen className="h-4 w-4" />}>
                                                    Documents
                                                </MobileNavItem>
                                                <MobileNavItem to="/history" icon={<BarChart3 className="h-4 w-4" />}>
                                                    History
                                                </MobileNavItem>
                                                <MobileNavItem to="/settings" icon={<Settings className="h-4 w-4" />}>
                                                    Settings
                                                </MobileNavItem>
                                            </nav>
                                        </div>

                                        <div className="pt-6 border-t border-forge-line space-y-3">
                                            <div className="text-xs font-mono text-zinc-400 truncate">
                                                {user?.email}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={onLogout}
                                                className="w-full flex items-center justify-center gap-2 rounded-control border border-forge-line bg-white/[0.03] hover:bg-rose-500/10 hover:border-rose-500/30 hover:text-rose-300 text-zinc-200 py-2.5 text-xs font-mono transition-colors"
                                            >
                                                <LogOut className="h-3.5 w-3.5" />
                                                Sign Out
                                            </button>
                                        </div>
                                    </Dialog.Content>
                                </Dialog.Portal>
                            </Dialog.Root>

                            <Link
                                to="/dashboard"
                                data-testid="nav-logo"
                                className="flex items-center gap-2.5 group"
                            >
                                <span className="h-8 w-8 rounded-control bg-blue-600/15 border border-blue-500/30 grid place-items-center transition-colors group-hover:border-blue-400/60">
                                    <Keyboard className="h-4 w-4 text-blue-400" />
                                </span>
                                <span className="font-mono text-sm tracking-tight font-medium">
                                    <span className="text-zinc-100">Type</span>
                                    <span className="text-blue-400">Forge</span>
                                </span>
                            </Link>
                        </div>

                        <nav aria-label="Primary" className="hidden md:flex items-center gap-1 text-sm font-mono">
                            <NavItem
                                to="/dashboard"
                                testid="nav-dashboard"
                                icon={<Terminal className="h-3.5 w-3.5" />}
                            >
                                Practice
                            </NavItem>
                            <NavItem
                                to="/documents"
                                testid="nav-documents"
                                icon={<BookOpen className="h-3.5 w-3.5" />}
                            >
                                Documents
                            </NavItem>
                            <NavItem
                                to="/history"
                                testid="nav-history"
                                icon={<BarChart3 className="h-3.5 w-3.5" />}
                            >
                                History
                            </NavItem>
                        </nav>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setCmdOpen(true)}
                                title="Command palette (Ctrl/Cmd + K)"
                                aria-label="Open command palette"
                                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-control border border-forge-hairline bg-forge-surface2 hover:border-forge-line-strong text-zinc-400 hover:text-zinc-100 font-mono text-[11px] transition-colors"
                            >
                                <Command className="h-3 w-3" />
                                <span>K</span>
                            </button>

                            <button
                                type="button"
                                onClick={toggle}
                                aria-label={enabled ? "Mute typing sounds" : "Enable typing sounds"}
                                aria-pressed={enabled}
                                title={enabled ? "Mute typing sounds (M)" : "Enable typing sounds (M)"}
                                className={`px-2.5 py-1.5 rounded-control transition-colors border ${
                                    enabled
                                        ? "text-blue-400 bg-blue-500/10 border-blue-500/25 hover:bg-blue-500/15"
                                        : "text-zinc-400 hover:text-zinc-100 border-transparent hover:bg-white/5"
                                }`}
                            >
                                {enabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                            </button>

                            <Popover.Root open={menuOpen} onOpenChange={setMenuOpen}>
                                <Popover.Trigger asChild>
                                    <button
                                        type="button"
                                        aria-label="Account menu"
                                        data-testid="account-menu-trigger"
                                        className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-control border border-forge-line bg-forge-surface2 hover:border-forge-line-strong transition-colors"
                                    >
                                        <span className="h-6 w-6 rounded-control bg-blue-600/20 border border-blue-500/35 text-[10px] font-mono font-semibold text-blue-300 grid place-items-center">
                                            {initials}
                                        </span>
                                        <span
                                            data-testid="user-email"
                                            className="hidden sm:inline text-xs text-zinc-300 font-mono max-w-[145px] truncate"
                                        >
                                            {user?.name || user?.email}
                                        </span>
                                        <ChevronDown className="h-3 w-3 text-zinc-400" />
                                    </button>
                                </Popover.Trigger>
                                <Popover.Portal>
                                    <Popover.Content
                                        align="end"
                                        sideOffset={8}
                                        className="z-50 w-60 tf-surface-3 p-2 font-mono text-xs"
                                    >
                                        <div className="px-2.5 py-2 border-b border-forge-line mb-1.5">
                                            <div className="text-zinc-100 font-medium truncate">
                                                {user?.name || "Engineer"}
                                            </div>
                                            <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                                                {user?.email}
                                            </div>
                                        </div>
                                        <Link
                                            to="/settings"
                                            data-testid="nav-settings"
                                            onClick={() => setMenuOpen(false)}
                                            className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-control text-zinc-300 hover:text-zinc-100 hover:bg-white/5 transition-colors"
                                        >
                                            <span className="flex items-center gap-2">
                                                <User className="h-3.5 w-3.5 text-blue-400" />
                                                Settings & Goals
                                            </span>
                                            <kbd className="text-[10px] text-zinc-400">G S</kbd>
                                        </Link>
                                        <button
                                            type="button"
                                            data-testid="logout-btn"
                                            onClick={onLogout}
                                            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-control text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors mt-0.5"
                                        >
                                            <LogOut className="h-3.5 w-3.5" />
                                            Sign Out
                                        </button>
                                    </Popover.Content>
                                </Popover.Portal>
                            </Popover.Root>
                        </div>
                    </div>
                </header>
            )}
            <main>{children}</main>
            {!hideNav && <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />}
        </div>
    );
}

function NavItem({ to, children, icon, testid }) {
    return (
        <NavLink
            to={to}
            data-testid={testid}
            className={({ isActive }) =>
                `relative flex items-center gap-1.5 px-3.5 py-2 rounded-control transition-colors ${
                    isActive ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-100"
                }`
            }
        >
            {({ isActive }) => (
                <>
                    {isActive && (
                        <motion.span
                            layoutId="nav-active-pill"
                            transition={SPRING_HOVER}
                            className="absolute inset-0 rounded-control bg-white/[0.06] border border-forge-line -z-10"
                        />
                    )}
                    <span className={isActive ? "text-blue-400" : ""}>{icon}</span>
                    {children}
                </>
            )}
        </NavLink>
    );
}

function MobileNavItem({ to, children, icon }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-control transition-colors ${
                    isActive
                        ? "bg-blue-500/10 text-zinc-100 border border-blue-500/30"
                        : "text-zinc-400 hover:text-zinc-100 hover:bg-white/5 border border-transparent"
                }`
            }
        >
            <span className="text-blue-400">{icon}</span>
            {children}
        </NavLink>
    );
}
