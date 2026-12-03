import React from "react";

export function ShimmerSkeleton({ className = "", style }) {
    return <div className={`tf-skeleton ${className}`} style={style} />;
}

export function SkeletonLines({ lines = 3, className = "" }) {
    const widths = [92, 78, 86, 65, 95, 72];
    return (
        <div className={`space-y-2.5 ${className}`}>
            {Array.from({ length: lines }).map((_, i) => (
                <div
                    key={i}
                    className="tf-skeleton h-3.5 rounded-control"
                    style={{ width: `${widths[i % widths.length]}%` }}
                />
            ))}
        </div>
    );
}
