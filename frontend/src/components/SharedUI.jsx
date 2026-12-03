import React from "react";
import { ShimmerSkeleton } from "@/components/ui/ShimmerSkeleton";

export function SectionLabel({ children, icon, right, className = "" }) {
    return (
        <div
            className={`text-label uppercase text-zinc-400 font-mono mb-4 flex items-center justify-between gap-2 ${className}`}
        >
            <span className="flex items-center gap-1.5">
                {icon && <span className="text-blue-400">{icon}</span>}
                {children}
            </span>
            {right && <span>{right}</span>}
        </div>
    );
}

export function BigStat({
    label,
    value,
    numericValue,
    decimals = 0,
    suffix = "",
    accent,
    sublabel,
    rightSlot,
}) {
    const colorMap = {
        blue: "text-blue-400",
        green: "text-emerald-400",
        amber: "text-amber-400",
        rose: "text-rose-400",
    };

    const formatted =
        typeof numericValue === "number"
            ? `${numericValue.toFixed(decimals)}${suffix}`
            : value;

    return (
        <div className="tf-surface-2 p-5 h-full flex flex-col justify-between transition-colors hover:border-forge-line">
            <div>
                <div className="text-label uppercase text-zinc-400 font-mono">
                    {label}
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div
                        className={`font-mono text-3xl font-semibold tracking-tight tabular-nums ${
                            colorMap[accent] || "text-zinc-100"
                        }`}
                    >
                        {formatted}
                    </div>
                    {rightSlot}
                </div>
            </div>
            {sublabel && (
                <div className="text-[11px] font-mono text-zinc-400 mt-1.5">{sublabel}</div>
            )}
        </div>
    );
}

export function Skeleton({ className = "" }) {
    return <ShimmerSkeleton className={className} />;
}
