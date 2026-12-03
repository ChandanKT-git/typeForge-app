import React from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { SectionLabel } from "@/components/SharedUI";
import { Keyboard } from "lucide-react";

const KEYBOARD_ROWS = [
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["z", "x", "c", "v", "b", "n", "m"],
];

export default function KeyboardHeatmap({ heatmapData = {} }) {
    const values = Object.values(heatmapData);
    const maxErrors = Math.max(0, ...values);
    const totalErrors = values.reduce((acc, v) => acc + v, 0);

    return (
        <Tooltip.Provider delayDuration={120}>
            <div className="tf-surface-2 p-4 sm:p-6 w-full overflow-hidden">
                <SectionLabel
                    icon={<Keyboard className="h-3.5 w-3.5" />}
                    right={
                        totalErrors > 0 && (
                            <span className="text-[10px] font-mono text-zinc-400 tabular-nums">
                                {totalErrors} total misses tracked
                            </span>
                        )
                    }
                >
                    Error Heatmap (Weak Keys)
                </SectionLabel>

                <div className="flex flex-col gap-1.5 sm:gap-2.5 items-center py-2">
                    {KEYBOARD_ROWS.map((row, rowIndex) => (
                        <div key={rowIndex} className="flex gap-1 sm:gap-2">
                            {row.map((keyChar) => {
                                const errors = heatmapData[keyChar] || 0;
                                const intensity = maxErrors > 0 ? errors / maxErrors : 0;
                                const pct = totalErrors > 0 ? ((errors / totalErrors) * 100).toFixed(1) : "0.0";
                                const isHot = intensity >= 0.5 && errors > 0;

                                const bgColor =
                                    errors > 0
                                        ? `rgba(244, 63, 94, ${Math.max(0.16, intensity * 0.72)})`
                                        : undefined;

                                const borderColor =
                                    errors > 0
                                        ? `rgba(251, 113, 133, ${Math.max(0.25, intensity * 0.75)})`
                                        : undefined;

                                return (
                                    <Tooltip.Root key={keyChar}>
                                        <Tooltip.Trigger asChild>
                                            <div
                                                className={`tf-keycap w-[26px] h-9 sm:w-11 sm:h-12 rounded-control flex flex-col items-center justify-center font-mono text-xs sm:text-base uppercase cursor-default select-none ${
                                                    isHot ? "ring-1 ring-rose-400/50" : ""
                                                }`}
                                                style={{
                                                    ...(bgColor ? { background: bgColor } : {}),
                                                    ...(borderColor ? { borderColor } : {}),
                                                    color: errors > 0 ? "#F4F4F5" : "#A1A1AA",
                                                }}
                                            >
                                                <span>{keyChar}</span>
                                                {errors > 0 && (
                                                    <span className="text-[8px] leading-none text-rose-100 mt-0.5 tabular-nums">
                                                        {errors}
                                                    </span>
                                                )}
                                            </div>
                                        </Tooltip.Trigger>
                                        <Tooltip.Portal>
                                            <Tooltip.Content
                                                sideOffset={6}
                                                className="z-50 rounded-control border border-forge-line bg-forge-floating px-3 py-1.5 text-xs font-mono text-zinc-100 shadow-xl"
                                            >
                                                <span className="text-zinc-400">Key </span>
                                                <span className="text-zinc-100 font-semibold uppercase">
                                                    {keyChar}
                                                </span>
                                                <span className="text-zinc-400"> · </span>
                                                <span className={errors > 0 ? "text-rose-400" : "text-emerald-400"}>
                                                    {errors} {errors === 1 ? "error" : "errors"}
                                                </span>
                                                {errors > 0 && (
                                                    <span className="text-zinc-400"> ({pct}%)</span>
                                                )}
                                                <Tooltip.Arrow className="fill-forge-floating" />
                                            </Tooltip.Content>
                                        </Tooltip.Portal>
                                    </Tooltip.Root>
                                );
                            })}
                        </div>
                    ))}
                </div>

                <div className="mt-4 pt-3 border-t border-forge-hairline flex items-center justify-between text-[10px] font-mono text-zinc-400">
                    <span className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-chip bg-white/5 border border-forge-line inline-block" />
                        0 errors
                    </span>
                    <span className="flex items-center gap-2 text-rose-400">
                        <span className="h-2.5 w-2.5 rounded-chip bg-rose-500/60 border border-rose-400/60 inline-block" />
                        High error rate
                    </span>
                </div>
            </div>
        </Tooltip.Provider>
    );
}
