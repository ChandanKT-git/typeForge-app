import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth, formatApiErrorDetail } from "@/contexts/AuthContext";
import { Keyboard, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { GoogleLogin } from "@react-oauth/google";
import { TRANSITION_BASE } from "@/lib/motion";

const QUOTES = [
    {
        quote: "Gradient descent updates weights along the negative gradient of the loss.",
        meta: "AI/ML · Gradient Descent · Advanced",
    },
    {
        quote: "B-Trees keep balanced logarithmic search paths across disk blocks.",
        meta: "DBMS · Indexing · Intermediate",
    },
    {
        quote: "TCP guarantees ordered, reliable delivery via sequence numbers and ACKs.",
        meta: "Networking · Transport Layer · Beginner",
    },
    {
        quote: "Go channels synchronize goroutines by communicating instead of sharing memory.",
        meta: "Golang · Concurrency · Intermediate",
    },
];

export default function Register() {
    const { register, googleLogin } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState("");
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

    const strength =
        password.length === 0
            ? 0
            : password.length < 6
            ? 1
            : password.length < 10
            ? 2
            : /[A-Z0-9!@#$%^&*]/.test(password)
            ? 3
            : 2;

    const onSubmit = async (e) => {
        e.preventDefault();
        setErr("");
        setLoading(true);
        try {
            await register(email.trim(), password, name.trim());
            toast.success("Account created.");
            navigate("/dashboard", { replace: true });
        } catch (ex) {
            setErr(formatApiErrorDetail(ex.response?.data?.detail) || ex.message);
        } finally {
            setLoading(false);
        }
    };

    const activeQuote = QUOTES[quoteIdx];

    return (
        <div className="tf-shell min-h-screen grid lg:grid-cols-2">
            <div className="flex items-center justify-center p-6 sm:p-8 order-2 lg:order-1">
                <motion.form
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={TRANSITION_BASE}
                    onSubmit={onSubmit}
                    data-testid="register-form"
                    className="w-full max-w-sm tf-surface-2 p-7 sm:p-8 space-y-5"
                >
                    <div>
                        <h1 className="font-mono text-3xl text-zinc-100 tracking-tight font-semibold">
                            Create Account
                        </h1>
                        <p className="mt-2 text-sm text-zinc-400">
                            Start practicing typing on curated CS topics.
                        </p>
                    </div>

                    <div className="space-y-3.5">
                        <Field
                            id="name"
                            label="Display Name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            testid="register-name"
                            autoComplete="name"
                            placeholder="Optional"
                        />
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
                            testid="register-email"
                            autoComplete="email"
                            error={emailErr}
                        />
                        <div>
                            <Field
                                id="password"
                                label="Password (min 6 chars)"
                                type="password"
                                required
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                testid="register-password"
                                autoComplete="new-password"
                            />
                            {password.length > 0 && (
                                <div className="mt-2 flex items-center gap-1.5" aria-live="polite">
                                    {[1, 2, 3].map((lvl) => (
                                        <span
                                            key={lvl}
                                            className={`h-1 flex-1 rounded-full transition-colors ${
                                                strength >= lvl
                                                    ? strength === 1
                                                        ? "bg-rose-500"
                                                        : strength === 2
                                                        ? "bg-amber-400"
                                                        : "bg-emerald-400"
                                                    : "bg-white/10"
                                            }`}
                                        />
                                    ))}
                                    <span className="text-[10px] font-mono text-zinc-400 ml-1">
                                        {strength === 1 ? "Weak" : strength === 2 ? "Good" : "Strong"}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    <AnimatePresence>
                        {err && (
                            <motion.div
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                data-testid="register-error"
                                className="text-xs font-mono text-rose-400 border border-rose-500/30 bg-rose-500/10 rounded-control px-3.5 py-2.5"
                            >
                                {err}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        data-testid="register-submit"
                        disabled={loading}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-3 font-mono text-sm transition-colors"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Creating Account...
                            </>
                        ) : (
                            <>
                                <ArrowRight className="h-4 w-4" />
                                Create Account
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
                                    toast.success("Account created.");
                                    navigate("/dashboard", { replace: true });
                                } catch (e) {
                                    toast.error("Google login failed");
                                }
                            }}
                            onError={() => toast.error("Google login failed")}
                            theme="filled_black"
                            shape="pill"
                            text="signup_with"
                        />
                    </div>

                    <p className="text-xs font-mono text-zinc-400 text-center">
                        Already registered?{" "}
                        <Link to="/login" data-testid="register-to-login" className="text-blue-400 hover:text-blue-300">
                            Sign In
                        </Link>
                    </p>
                </motion.form>
            </div>

            {/* Brand Showcase */}
            <div className="hidden lg:flex relative overflow-hidden border-l border-forge-hairline order-1 lg:order-2">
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
                        Practice speed and technical recall together.
                    </div>
                </div>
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
