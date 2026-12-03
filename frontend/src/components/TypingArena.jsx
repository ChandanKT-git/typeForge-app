import React, { useEffect, useMemo, useRef, useState, useCallback, useLayoutEffect } from "react";
import { motion } from "framer-motion";
import { useSound } from "@/hooks/useSound";
import { SPRING_CARET_LINE, SPRING_CARET } from "@/lib/motion";

const SIZE_CLASSES = {
    sm: "text-xl sm:text-2xl leading-[1.7]",
    md: "text-2xl sm:text-[28px] leading-[1.72]",
    lg: "text-[26px] sm:text-[32px] leading-[1.68]",
};

// Cap the passage at three lines so the arena never grows tall enough to push
// the page (and the stats above it) out of view mid-run. The wrapper scrolls
// programmatically as the caret advances. Values are 3 x each size's leading.
const THREE_LINE_MAX = {
    sm: "max-h-[5.1em]",
    md: "max-h-[5.16em]",
    lg: "max-h-[5.04em]",
};

/**
 * TypingArena
 * - Tracks typed string against target character-by-character.
 * - Supports code mode (JetBrains Mono + Tab indentation), configurable caret style & font size,
 *   active-line highlighting, and press-any-key refocus.
 */
export default function TypingArena({
    text,
    onComplete,
    onLiveStats,
    onRestartRequest,
    finished = false,
    includeCode = false,
    caretStyle = "bar",
    fontSize = "md",
}) {
    const [typed, setTyped] = useState("");
    const [startedAt, setStartedAt] = useState(null);
    const [now, setNow] = useState(Date.now());
    const [focused, setFocused] = useState(true);
    const containerRef = useRef(null);
    const inputRef = useRef(null);
    const completedRef = useRef(false);
    const keystrokesRef = useRef([]);
    const mistypedIndices = useRef(new Set());
    const { playClick, playError, playComplete } = useSound();

    useEffect(() => {
        setTyped("");
        setStartedAt(null);
        setNow(Date.now());
        completedRef.current = false;
        keystrokesRef.current = [];
        mistypedIndices.current.clear();
        setTimeout(() => inputRef.current?.focus(), 50);
    }, [text]);

    // Tick live stats
    useEffect(() => {
        if (!startedAt || finished) return;
        const id = setInterval(() => setNow(Date.now()), 200);
        return () => clearInterval(id);
    }, [startedAt, finished]);

    // Press-any-key auto-refocus when user starts typing while arena isn't focused
    useEffect(() => {
        if (focused || finished) return;
        const onWindowKey = (e) => {
            if (document.querySelector('[role="dialog"]')) return;
            const activeTag = document.activeElement?.tagName;
            if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "BUTTON") return;
            if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
                inputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onWindowKey);
        return () => window.removeEventListener("keydown", onWindowKey);
    }, [focused, finished]);

    const stats = useMemo(() => {
        let correct = 0;
        let strictCorrect = 0;
        let incorrect = 0;
        const errorChars = [];
        for (let i = 0; i < typed.length; i++) {
            const t = typed[i];
            const target = text[i];
            if (t === target) {
                correct++;
                if (!mistypedIndices.current.has(i)) {
                    strictCorrect++;
                }
            } else {
                incorrect++;
                if (target) errorChars.push(target);
            }
        }
        const total = typed.length;
        const elapsedSec = startedAt ? Math.max(0.001, (now - startedAt) / 1000) : 0;
        const wpm = elapsedSec > 0 ? (correct / 5) / (elapsedSec / 60) : 0;
        const rawWpm = elapsedSec > 0 ? (total / 5) / (elapsedSec / 60) : 0;
        const accuracy = total > 0 ? (strictCorrect / total) * 100 : 100;
        return {
            correct,
            incorrect,
            total,
            elapsedSec,
            wpm,
            rawWpm,
            accuracy,
            errorChars,
            progress: text.length > 0 ? total / text.length : 0,
        };
    }, [typed, text, startedAt, now]);

    useEffect(() => {
        if (onLiveStats) onLiveStats(stats);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stats.wpm, stats.accuracy, stats.elapsedSec, stats.progress, stats.total]);

    // Detect finish
    useEffect(() => {
        if (
            !completedRef.current &&
            typed.length >= text.length &&
            text.length > 0 &&
            startedAt
        ) {
            completedRef.current = true;
            playComplete();
            const finalStats = stats;
            onComplete?.({
                typed,
                durationSeconds: finalStats.elapsedSec,
                wpm: finalStats.wpm,
                rawWpm: finalStats.rawWpm,
                accuracy: finalStats.accuracy,
                correctChars: finalStats.correct,
                incorrectChars: finalStats.incorrect,
                totalChars: finalStats.total,
                errorChars: finalStats.errorChars,
                keystrokes: keystrokesRef.current.slice(0, 2000),
            });
        }
    }, [typed, text, startedAt, stats, onComplete, playComplete]);

    const appendChars = useCallback(
        (added) => {
            if (!added || finished) return;
            const start = startedAt || Date.now();
            if (!startedAt) setStartedAt(start);

            let current = typed;
            for (let i = 0; i < added.length; i++) {
                if (current.length >= text.length) break;
                const char = added[i];
                const expected = text[current.length];
                const correct = char === expected;

                if (correct) {
                    playClick();
                } else {
                    playError();
                    mistypedIndices.current.add(current.length);
                }

                keystrokesRef.current.push({
                    t: Math.max(0, Date.now() - start),
                    correct,
                });
                current += char;
            }
            setTyped(current);
        },
        [finished, startedAt, typed, text, playClick, playError]
    );

    const handleChange = useCallback(
        (e) => {
            if (finished) return;
            const newVal = e.target.value;
            if (newVal.length < typed.length) {
                setTyped(newVal);
            } else if (newVal.length > typed.length) {
                appendChars(newVal.slice(typed.length));
            }
        },
        [finished, typed.length, appendChars]
    );

    const handleKeyDown = useCallback(
        (e) => {
            if (finished) return;
            if (e.key === "Escape") {
                e.preventDefault();
                onRestartRequest?.();
                return;
            }
            if (e.key === "Tab") {
                e.preventDefault();
                const expected = text[typed.length];
                if (expected === "\t") {
                    appendChars("\t");
                } else {
                    // Consume consecutive indentation spaces up to 4 spaces if aligned on leading indent
                    let spaces = "";
                    for (let j = 0; j < 4 && text[typed.length + j] === " "; j++) {
                        spaces += " ";
                    }
                    appendChars(spaces || "  ");
                }
            }
        },
        [finished, onRestartRequest, text, typed.length, appendChars]
    );

    return (
        <div
            ref={containerRef}
            data-testid="typing-arena"
            className={`relative w-full select-none tf-surface-2 p-6 sm:p-10 transition-colors cursor-text ${
                focused ? "border-forge-line" : "border-forge-hairline"
            }`}
            onClick={() => inputRef.current?.focus()}
        >
            {/* Hidden focusable to capture keystrokes reliably on desktop and mobile */}
            <textarea
                ref={inputRef}
                id="typing-arena-input"
                name="typing-arena-input"
                value={typed}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                aria-label="Typing Input"
                data-testid="typing-input"
                autoFocus
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                className="absolute opacity-0 pointer-events-none w-px h-px overflow-hidden -z-10"
            />

            {!focused && !finished && (
                <div className="mb-3 flex items-center justify-end">
                    <span className="text-label uppercase font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-control">
                        Click Arena Or Type To Focus
                    </span>
                </div>
            )}

            <TypingText
                text={text}
                typed={typed}
                finished={finished}
                mistypedIndices={mistypedIndices.current}
                includeCode={includeCode}
                caretStyle={caretStyle}
                fontSize={fontSize}
            />

            <div className="mt-8 pt-4 border-t border-forge-hairline flex items-center justify-between text-xs font-mono text-zinc-400">
                <span data-testid="typing-progress" className="tabular-nums">
                    {Math.min(typed.length, text.length)} / {text.length} chars
                </span>
                <div className="hidden sm:flex items-center gap-4">
                    {includeCode && (
                        <span className="flex items-center gap-1.5">
                            <Kbd>Tab</Kbd> Indent
                        </span>
                    )}
                    <span className="flex items-center gap-1.5">
                        <Kbd>Esc</Kbd> Restart
                    </span>
                </div>
            </div>
        </div>
    );
}

function Kbd({ children }) {
    return (
        <kbd className="rounded-chip border border-forge-line bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-mono text-zinc-300 shadow-[0_1px_0_rgba(0,0,0,0.5)]">
            {children}
        </kbd>
    );
}

const TypingText = React.memo(function TypingText({
    text,
    typed,
    finished,
    mistypedIndices,
    includeCode,
    caretStyle,
    fontSize,
}) {
    const chars = useMemo(() => text.split(""), [text]);
    const typedLen = Math.min(typed.length, chars.length);

    // Memoised span cache. A character span is fully determined by its index
    // (the target char is fixed) and its current status, so we hand React the
    // *same element object* for every unchanged character. React then bails out
    // of re-reconciling those positions (the `oldProps === newProps` fast path),
    // and a keystroke only rebuilds the 1-2 chars whose status actually changed
    // instead of all N. A fresh Map per passage keeps stale chars from leaking
    // into the next one. Backspace is safe: the reverted char resolves to a
    // different status and so gets a different cache entry.
    const spanCache = useMemo(() => new Map(), [chars]);
    const rendered = useMemo(() => {
        const out = new Array(chars.length);
        for (let i = 0; i < chars.length; i++) {
            let status;
            if (i < typedLen) {
                if (typed[i] !== chars[i]) status = "incorrect";
                else if (mistypedIndices && mistypedIndices.has(i)) status = "corrected";
                else status = "correct";
            } else if (i === typedLen && !finished) {
                status = "current";
            } else {
                status = "untyped";
            }
            const key = `${i}|${status}`;
            let el = spanCache.get(key);
            if (!el) {
                el = (
                    <span
                        key={i}
                        className={`relative z-[2] tf-letter tf-letter--${status}`}
                        data-testid={`char-${i}`}
                    >
                        {chars[i]}
                    </span>
                );
                spanCache.set(key, el);
            }
            out[i] = el;
        }
        return out;
    }, [chars, typed, typedLen, finished, mistypedIndices, spanCache]);

    const fontFamilyClass = includeCode ? "font-code" : "font-mono";
    const sizeClass = SIZE_CLASSES[fontSize] || SIZE_CLASSES.md;
    const maxHeightClass = THREE_LINE_MAX[fontSize] || THREE_LINE_MAX.md;
    const textRef = useRef(null);
    const wrapRef = useRef(null);

    // A new passage or size change must start scrolled to the top; the wrapper's
    // scrollTop otherwise persists from the previous run.
    useEffect(() => {
        if (wrapRef.current) wrapRef.current.scrollTop = 0;
    }, [text, fontSize]);

    return (
        // Font classes live on the wrapper so the em-based max-height resolves
        // against the passage's own size. px/-mx gives the active-line band room
        // for its -10px left/right overhang and border-left without clipping.
        <div
            ref={wrapRef}
            className={`relative overflow-hidden ${maxHeightClass} px-[10px] -mx-[10px] ${fontFamilyClass} ${sizeClass}`}
        >
            <div
                ref={textRef}
                className="relative tracking-normal text-zinc-400 whitespace-pre-wrap"
                data-testid="typing-text"
            >
                <AnimatedCaret
                    typedLength={typed.length}
                    textLength={text.length}
                    finished={finished}
                    caretStyle={caretStyle}
                    fontSize={fontSize}
                    includeCode={includeCode}
                    containerRef={textRef}
                />
                {rendered}
            </div>
        </div>
    );
});

function AnimatedCaret({ typedLength, textLength, finished, caretStyle, fontSize, includeCode, containerRef }) {
    const [pos, setPos] = useState({ x: 0, y: 0, lineY: 0, lineH: 36 });
    const isFirstRender = useRef(true);
    const lastLineYRef = useRef(-1);
    // Always points at the latest measurement fn so the observers below never
    // hold a stale closure (they must outlive individual keystrokes).
    const updatePosRef = useRef(() => {});

    useLayoutEffect(() => {
        if (finished) return;

        // Scroll behaviour must honour the OS preference even though it is
        // driven from JS (the CSS reduced-motion override can't reach this).
        const smooth = !(
            typeof window !== "undefined" &&
            window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        );

        const updatePos = () => {
            const root = containerRef?.current;
            if (!root) return;
            const charId = Math.min(typedLength, Math.max(0, textLength - 1));
            const el = root.querySelector(`[data-testid="char-${charId}"]`);
            if (el) {
                let x = el.offsetLeft;
                const y = el.offsetTop;
                const h = el.offsetHeight || 36;
                if (typedLength >= textLength) {
                    x += el.offsetWidth;
                }
                setPos({ x: x - 1, y: y + 3, lineY: y, lineH: h });

                if (lastLineYRef.current !== -1 && Math.abs(lastLineYRef.current - y) > 4) {
                    el.scrollIntoView({
                        block: "nearest",
                        behavior: smooth ? "smooth" : "auto",
                    });
                }
                lastLineYRef.current = y;
            }
        };
        updatePosRef.current = updatePos;

        if (isFirstRender.current) {
            isFirstRender.current = false;
            setTimeout(updatePos, 20);
        } else {
            updatePos();
        }

        window.addEventListener("resize", updatePos);
        return () => window.removeEventListener("resize", updatePos);
    }, [typedLength, textLength, finished, fontSize, includeCode, containerRef]);

    // The passage can reflow without a keystroke: fonts load with display=swap,
    // the window zooms, or the caret font-size changes. Re-measure when that
    // happens, otherwise the caret drifts off the active character.
    useEffect(() => {
        if (finished) return;
        let cancelled = false;

        const node = containerRef?.current;
        let observer;
        if (node && typeof ResizeObserver !== "undefined") {
            observer = new ResizeObserver(() => updatePosRef.current());
            observer.observe(node);
        }
        if (typeof document !== "undefined" && document.fonts?.ready) {
            document.fonts.ready.then(() => {
                if (!cancelled) updatePosRef.current();
            });
        }

        return () => {
            cancelled = true;
            observer?.disconnect();
        };
    }, [finished, containerRef]);

    if (finished) return null;

    const caretVariantClass =
        caretStyle === "block"
            ? "tf-caret--block"
            : caretStyle === "underline"
            ? "tf-caret--underline"
            : "";

    return (
        <>
            {/* Subtle active line band */}
            <motion.div
                aria-hidden="true"
                className="tf-active-line"
                initial={false}
                animate={{ y: pos.lineY, height: pos.lineH }}
                transition={SPRING_CARET_LINE}
            />
            {/* Primary spring caret */}
            <motion.span
                aria-hidden="true"
                className={`tf-caret ${caretVariantClass}`}
                initial={false}
                animate={{ x: pos.x, y: pos.y }}
                transition={SPRING_CARET}
            />
        </>
    );
}
