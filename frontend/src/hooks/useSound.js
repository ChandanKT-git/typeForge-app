import { useState, useCallback } from "react";

let audioCtx = null;

const getAudioContext = () => {
    if (typeof window !== "undefined" && !audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx?.state === "suspended") {
        audioCtx.resume();
    }
    return audioCtx;
};

export function useSound() {
    const [enabled, setEnabled] = useState(() => {
        return localStorage.getItem("tf_sound") === "true";
    });

    const toggle = useCallback(() => {
        setEnabled((prev) => {
            const next = !prev;
            localStorage.setItem("tf_sound", String(next));
            if (next) getAudioContext();
            return next;
        });
    }, []);

    const playClick = useCallback(() => {
        if (!enabled) return;
        const ctx = getAudioContext();
        if (!ctx) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // Crisp mechanical "thock"
        osc.type = "sine";
        osc.frequency.setValueAtTime(160, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.04);

        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.04);
    }, [enabled]);

    const playError = useCallback(() => {
        if (!enabled) return;
        const ctx = getAudioContext();
        if (!ctx) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(125, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(75, ctx.currentTime + 0.09);

        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.09);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.09);
    }, [enabled]);

    const playComplete = useCallback(() => {
        if (!enabled) return;
        const ctx = getAudioContext();
        if (!ctx) return;

        const notes = [523.25, 659.25]; // C5 -> E5 clean chime
        notes.forEach((freq, idx) => {
            const start = ctx.currentTime + idx * 0.09;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.1, start);
            gain.gain.exponentialRampToValueAtTime(0.005, start + 0.25);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.25);
        });
    }, [enabled]);

    const playAchievement = useCallback(() => {
        if (!enabled) return;
        const ctx = getAudioContext();
        if (!ctx) return;

        const notes = [587.33, 739.99, 880]; // D5 -> F#5 -> A5 warm chord
        notes.forEach((freq, idx) => {
            const start = ctx.currentTime + idx * 0.06;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.08, start);
            gain.gain.exponentialRampToValueAtTime(0.005, start + 0.35);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.35);
        });
    }, [enabled]);

    return { enabled, toggle, playClick, playError, playComplete, playAchievement };
}
