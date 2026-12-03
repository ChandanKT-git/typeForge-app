import React from "react";
import { motion } from "framer-motion";
import { TRANSITION_SLOW } from "@/lib/motion";

export default function CircularProgress({
    value = 0,
    max = 100,
    size = 64,
    strokeWidth = 5,
    color = "#3B82F6",
    trackColor = "rgba(255,255,255,0.07)",
    children,
    className = "",
}) {
    const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const targetOffset = circumference * (1 - pct);

    return (
        <div
            className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
            style={{ width: size, height: size }}
        >
            <svg width={size} height={size} className="-rotate-90">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={trackColor}
                    strokeWidth={strokeWidth}
                />
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: targetOffset }}
                    transition={TRANSITION_SLOW}
                    style={{
                        filter: pct >= 1 ? `drop-shadow(0 0 6px ${color})` : "none",
                    }}
                />
            </svg>
            {children && (
                <div className="absolute inset-0 flex items-center justify-center">
                    {children}
                </div>
            )}
        </div>
    );
}
