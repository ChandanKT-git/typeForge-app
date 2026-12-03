import React, { Suspense, lazy, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { Loader2 } from "lucide-react";

import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";

const Landing = lazy(() => import("@/pages/Landing"));
const Login = lazy(() => import("@/pages/Login"));
const Register = lazy(() => import("@/pages/Register"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Practice = lazy(() => import("@/pages/Practice"));
const Results = lazy(() => import("@/pages/Results"));
const History = lazy(() => import("@/pages/History"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Settings = lazy(() => import("@/pages/Settings"));
const DocumentLibrary = lazy(() => import("@/pages/DocumentLibrary"));

const ROUTE_TITLES = [
    { prefix: "/dashboard", title: "Dashboard — TypeForge" },
    { prefix: "/practice", title: "Practice Arena — TypeForge" },
    { prefix: "/results", title: "Run Debrief — TypeForge" },
    { prefix: "/history", title: "History & Progress — TypeForge" },
    { prefix: "/documents", title: "Document Library — TypeForge" },
    { prefix: "/settings", title: "Settings — TypeForge" },
    { prefix: "/login", title: "Sign In — TypeForge" },
    { prefix: "/register", title: "Create Account — TypeForge" },
];

function RouteEffects() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "auto" });
        const matched = ROUTE_TITLES.find((r) => pathname.startsWith(r.prefix));
        document.title =
            pathname === "/"
                ? "TypeForge — Technical Typing & Active Recall"
                : matched?.title || "TypeForge";
    }, [pathname]);

    return null;
}

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/practice"
                element={
                    <ProtectedRoute>
                        <Practice />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/results/:sessionId"
                element={
                    <ProtectedRoute>
                        <Results />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/history"
                element={
                    <ProtectedRoute>
                        <History />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/settings"
                element={
                    <ProtectedRoute>
                        <Settings />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/documents"
                element={
                    <ProtectedRoute>
                        <DocumentLibrary />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/documents/:docId"
                element={
                    <ProtectedRoute>
                        <DocumentLibrary />
                    </ProtectedRoute>
                }
            />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

function App() {
    return (
        <div>
            <MotionConfig reducedMotion="user">
                <AuthProvider>
                    <BrowserRouter>
                        <RouteEffects />
                        <ErrorBoundary>
                            <Suspense
                                fallback={
                                    <div className="min-h-screen bg-forge-ground flex items-center justify-center">
                                        <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />
                                    </div>
                                }
                            >
                                <AppRoutes />
                            </Suspense>
                        </ErrorBoundary>
                    </BrowserRouter>
                    <Toaster
                        theme="dark"
                        position="bottom-right"
                        richColors
                        toastOptions={{
                            style: {
                                background: "rgba(20, 20, 25, 0.96)",
                                border: "1px solid rgba(255,255,255,0.12)",
                                backdropFilter: "blur(16px)",
                                color: "#F4F4F5",
                                fontFamily: "'IBM Plex Mono', monospace",
                                fontSize: "12px",
                                borderRadius: "12px",
                                boxShadow: "0 12px 32px rgba(0,0,0,0.55)",
                            },
                        }}
                    />
                </AuthProvider>
            </MotionConfig>
        </div>
    );
}

export default App;
