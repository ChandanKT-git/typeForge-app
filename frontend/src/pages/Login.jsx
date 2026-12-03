import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth, formatApiErrorDetail } from "@/contexts/AuthContext";
import { Keyboard, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { GoogleLogin } from "@react-oauth/google";
import { TRANSITION_BASE } from "@/lib/motion";

const QUOTES = [
    {
        quote: "An INNER JOIN returns rows that match in both tables.",
        meta: "DBMS · SQL Joins · Intermediate",
    },
    {
        quote: "A process is an instance of a program in active execution.",
        meta: "OS · Process Management · Beginner",
    },
    {
        quote: "Gradient descent updates weights along the negative gradient of the loss.",
        meta: "AI/ML · Optimization · Advanced",
    },
    {
        quote: "Consistent hashing minimizes key remapping when cluster nodes scale.",
        meta: "System Design · Distributed Cache · Advanced",
    },
];

export default function Login() {
    const { login, googleLogin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [emailErr, setEmailErr] = useState("");
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");
    const [quoteIdx, setQuoteIdx] = useState(0);

    useEffect(() => {
        const id = setInterval(() => setQuoteIdx((i) => (i + 1) % QUOTES.length), 5000);
        return () => clearInterval(id);
    }, []);

    const validateEmail = (val) => {
        if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) {
            setEmailErr("Enter a valid email address.");
        } else {
            setEmailErr("");
        }
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setErr("");
        setLoading(true);
        try {
            await login(email.trim(), password);
            const dest = location.state?.from?.pathname || "/dashboard";
            toast.success("Welcome back.");
            navigate(dest, { replace: true });
        } catch (ex) {
            setErr(formatApiErrorDetail(ex.response?.data?.detail) || ex.message);
        } finally {
            setLoading(false);
        }
    };

    const activeQuote = QUOTES[quoteIdx];

    return (
        <div className="tf-shell min-h-screen grid lg:grid-cols-2">
            {/* Brand Showcase */}
            <div className="hidden lg:flex relative overflow-hidden border-r border-forge-hairline">
                <div
                    className="absolute inset-0 bg-grid-faint opacity-55"
                    style={{
                        maskImage:
                            "radial-gradient(ellipse 80% 70% at 50% 50%, #000 30%, transparent 100%)",
                        WebkitMaskImage:
                            "radial-gradient(ellipse 80% 70% at 50% 50%, #000 30%, transparent 100%)",
                    }}
                />

                <div className="relative p-12 flex flex-col justify-between w-full">
                    <Link to="/" className="flex items-center gap-2.5 group w-fit">
                        <span className="h-8 w-8 rounded-control bg-blue-600/15 border border-blue-500/30 grid place-items-center group-hover:border-blue-400/60 transition-colors">
                            <Keyboard className="h-4 w-4 text-blue-400" />
                        </span>
                        <span className="font-mono text-sm font-medium">
                            <span className="text-zinc-100">Type</span>
                            <span className="text-blue-400">Forge</span>
                        </span>
                    </Link>

                    <div className="min-h-[140px] flex flex-col justify-center">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={quoteIdx}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={TRANSITION_BASE}
                            >
                                <p className="font-mono text-2xl text-zinc-100 leading-relaxed max-w-md">
                                    "{activeQuote.quote}"
                                </p>
                                <p className="mt-4 text-blue-400 text-xs uppercase tracking-[0.18em] font-mono">
                                    {activeQuote.meta}
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="text-xs font-mono text-zinc-400">
                        Type Real CS Concepts. Retain What You Ship.
                    </div>
                </div>
            </div>

            {/* Auth Form */}
            <div className="flex items-center justify-center p-6 sm:p-8">
                <motion.form
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={TRANSITION_BASE}
                    onSubmit={onSubmit}
                    data-testid="login-form"
                    className="w-full max-w-sm tf-surface-2 p-7 sm:p-8 space-y-6"
                >
                    <div>
                        <h1 className="font-mono text-3xl text-zinc-100 tracking-tight font-semibold">
                            Sign In
                        </h1>
                        <p className="mt-2 text-sm text-zinc-400">
                            Enter your credentials to continue your practice.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <Field
                            id="email"
                            label="Email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (emailErr) validateEmail(e.target.value);
                            }}
                            onBlur={(e) => validateEmail(e.target.value)}
                            testid="login-email"
                            autoComplete="email"
                            error={emailErr}
                        />
                        <div className="space-y-2">
                            <label
                                htmlFor="password"
                                className="block text-label uppercase text-zinc-400 font-mono"
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                data-testid="login-password"
                                autoComplete="current-password"
                                className="w-full bg-forge-ground border border-forge-line rounded-control px-4 py-2.5 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/60 transition-colors font-mono text-sm"
                            />
                        </div>
                    </div>

                    <AnimatePresence>
                        {err && (
                            <motion.div
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                data-testid="login-error"
                                className="text-xs font-mono text-rose-400 border border-rose-500/30 bg-rose-500/10 rounded-control px-3.5 py-2.5"
                            >
                                {err}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        data-testid="login-submit"
                        disabled={loading}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-3 font-mono text-sm transition-colors"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Authenticating...
                            </>
                        ) : (
                            <>
                                <ArrowRight className="h-4 w-4" />
                                Sign In
                            </>
                        )}
                    </motion.button>

                    <div className="flex items-center gap-4 py-1">
                        <div className="h-px bg-white/10 flex-1" />
                        <span className="text-[11px] font-mono text-zinc-400">Or Continue With</span>
                        <div className="h-px bg-white/10 flex-1" />
                    </div>

                    <div className="flex justify-center">
                        <GoogleLogin
                            onSuccess={async (res) => {
                                try {
                                    await googleLogin(res.credential);
                                    const dest = location.state?.from?.pathname || "/dashboard";
                                    toast.success("Welcome back.");
                                    navigate(dest, { replace: true });
                                } catch (e) {
                                    toast.error("Google login failed");
                                }
                            }}
                            onError={() => toast.error("Google login failed")}
                            theme="filled_black"
                            shape="pill"
                            text="signin_with"
                        />
                    </div>

                    <p className="text-xs font-mono text-zinc-400 text-center">
                        New here?{" "}
                        <Link
                            to="/register"
                            data-testid="login-to-register"
                            className="text-blue-400 hover:text-blue-300"
                        >
                            Create An Account
                        </Link>
                    </p>
                </motion.form>
            </div>
        </div>
    );
}

function Field({ id, label, testid, error, ...props }) {
    return (
        <div>
            <label
                htmlFor={id}
                className="block text-label uppercase text-zinc-400 font-mono mb-2"
            >
                {label}
            </label>
            <input
                id={id}
                data-testid={testid}
                className={`w-full bg-forge-ground border rounded-control px-4 py-2.5 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-colors font-mono text-sm ${
                    error
                        ? "border-rose-500/50 focus:ring-rose-500/30"
                        : "border-forge-line focus:ring-blue-500/40 focus:border-blue-500/60"
                }`}
                {...props}
            />
            {error && <p className="mt-1 text-[11px] font-mono text-rose-400">{error}</p>}
        </div>
    );
}
