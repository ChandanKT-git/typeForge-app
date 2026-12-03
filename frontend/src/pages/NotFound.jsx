import React from "react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { ArrowLeft, BarChart3, Terminal, TerminalSquare } from "lucide-react";

export default function NotFound() {
    return (
        <Layout hideNav>
            <div className="min-h-[85vh] flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 rounded-card bg-forge-surface2 border border-forge-line flex items-center justify-center mb-6 text-blue-400">
                    <TerminalSquare className="h-8 w-8" />
                </div>

                <div className="text-label uppercase text-blue-400 font-mono mb-2">
                    Error 404 · Route Not Found
                </div>

                <h1 className="font-mono text-3xl sm:text-4xl text-zinc-100 tracking-tight mb-3 font-semibold">
                    Page Not Found
                </h1>

                <p className="text-sm text-zinc-400 font-mono max-w-sm mb-8 leading-relaxed">
                    The requested path does not exist in this directory. It may have been moved, deleted, or mistyped.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 font-mono text-sm transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Return To Base
                    </Link>
                    <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-2 rounded-control border border-forge-line bg-forge-surface2 hover:bg-forge-surface3 text-zinc-200 px-4 py-2.5 font-mono text-sm transition-colors"
                    >
                        <Terminal className="h-4 w-4 text-blue-400" />
                        Dashboard
                    </Link>
                    <Link
                        to="/history"
                        className="inline-flex items-center gap-2 rounded-control border border-forge-line bg-forge-surface2 hover:bg-forge-surface3 text-zinc-200 px-4 py-2.5 font-mono text-sm transition-colors"
                    >
                        <BarChart3 className="h-4 w-4 text-emerald-400" />
                        History
                    </Link>
                </div>
            </div>
        </Layout>
    );
}
