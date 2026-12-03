import React from "react";

export default function AmbientBackground() {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div
                className="absolute inset-0 bg-grid-faint opacity-60"
                style={{
                    maskImage:
                        "radial-gradient(ellipse 80% 60% at 50% 15%, #000 35%, transparent 100%)",
                    WebkitMaskImage:
                        "radial-gradient(ellipse 80% 60% at 50% 15%, #000 35%, transparent 100%)",
                }}
            />
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "radial-gradient(900px 420px at 50% 0%, rgba(59,130,246,0.075), transparent 70%)",
                }}
            />
        </div>
    );
}
