import React, { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import api from "@/lib/api";
import Layout from "@/components/Layout";
import { SectionLabel, Skeleton } from "@/components/SharedUI";
import {
    FileUp,
    FileText,
    FileCode,
    Zap,
    Trash2,
    ArrowLeft,
    Play,
    Loader2,
    Search,
    BookOpen,
    X,
    UploadCloud,
    Calendar,
    Layers,
    AlignLeft,
    Check,
} from "lucide-react";
import { toast } from "sonner";

const ALLOWED_EXTENSIONS = [
    ".pdf", ".md", ".markdown", ".txt", ".py", ".js", ".ts", ".jsx", ".tsx",
    ".go", ".rs", ".java", ".c", ".cpp", ".h", ".sql", ".sh", ".yaml", ".yml",
    ".json", ".toml", ".csv",
];

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];
const LENGTHS = [
    { value: "short", label: "Short (~30w)" },
    { value: "medium", label: "Medium (~60w)" },
    { value: "long", label: "Long (~100w)" },
];

function getFileMeta(filename = "") {
    const ext = "." + filename.split(".").pop().toLowerCase();
    if (ext === ".pdf") {
        return {
            icon: <FileText className="h-5 w-5 text-rose-400" />,
            band: "bg-rose-500/80",
            label: "PDF",
        };
    }
    if ([".py", ".js", ".ts", ".jsx", ".tsx", ".go", ".rs", ".java", ".c", ".cpp", ".sql", ".sh"].includes(ext)) {
        return {
            icon: <FileCode className="h-5 w-5 text-emerald-400" />,
            band: "bg-emerald-500/80",
            label: "CODE",
        };
    }
    return {
        icon: <FileText className="h-5 w-5 text-blue-400" />,
        band: "bg-blue-500/80",
        label: "TEXT",
    };
}

export default function DocumentLibrary() {
    const { docId } = useParams();
    const navigate = useNavigate();

    const [documents, setDocuments] = useState([]);
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [chunks, setChunks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [chunkSearch, setChunkSearch] = useState("");

    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadStage, setUploadStage] = useState(0);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);

    const [isDrillOpen, setIsDrillOpen] = useState(false);
    const [drillQuery, setDrillQuery] = useState("");
    const [drillDifficulty, setDrillDifficulty] = useState("Intermediate");
    const [drillLength, setDrillLength] = useState("medium");
    const [generatingDrill, setGeneratingDrill] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const { data } = await api.get("/documents");
            setDocuments(data || []);
        } catch (err) {
            toast.error("Failed to load documents");
        } finally {
            setLoading(false);
        }
    };

    const fetchDocDetail = async (id) => {
        try {
            setLoading(true);
            const { data } = await api.get(`/documents/${id}`);
            setSelectedDoc(data.document);
            setChunks(data.chunks || []);
        } catch (err) {
            toast.error("Document not found");
            navigate("/documents");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (docId) {
            fetchDocDetail(docId);
        } else {
            setSelectedDoc(null);
            setChunks([]);
            fetchDocuments();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [docId]);

    useEffect(() => {
        if (!uploading) {
            setUploadStage(0);
            return;
        }
        const t1 = setTimeout(() => setUploadStage(1), 600);
        const t2 = setTimeout(() => setUploadStage(2), 1400);
        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, [uploading]);

    const requestDelete = (e, id, filename) => {
        e.stopPropagation();
        setDeleteTarget({ id, filename });
    };

    const confirmDelete = async () => {
        if (!deleteTarget || deleting) return;
        setDeleting(true);
        try {
            await api.delete(`/documents/${deleteTarget.id}`);
            toast.success("Document deleted");
            const deletedId = deleteTarget.id;
            setDeleteTarget(null);
            if (docId === deletedId) {
                navigate("/documents");
            } else {
                setDocuments((prev) => prev.filter((d) => d.id !== deletedId));
            }
        } catch (err) {
            toast.error("Failed to delete document");
        } finally {
            setDeleting(false);
        }
    };

    const handleUploadSubmit = async (e) => {
        e.preventDefault();
        if (!uploadFile) {
            toast.error("Please select a file to upload");
            return;
        }

        const formData = new FormData();
        formData.append("file", uploadFile);

        try {
            setUploading(true);
            const { data } = await api.post("/documents", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            toast.success(`Uploaded ${data.filename}! Created ${data.total_chunks} typing passages.`);
            setIsUploadOpen(false);
            setUploadFile(null);
            navigate(`/documents/${data.id}`);
        } catch (err) {
            const detail = err.response?.data?.detail || "Upload failed";
            toast.error(detail);
        } finally {
            setUploading(false);
        }
    };

    const handleTypeChunk = (chunk) => {
        const meta = getFileMeta(selectedDoc?.filename);
        navigate("/practice", {
            state: {
                text: chunk.text,
                domain: "Custom Document",
                topic: selectedDoc?.filename || "Document Chunk",
                difficulty: "Intermediate",
                include_code: meta.label === "CODE",
                source_type: "document",
                source_document_id: selectedDoc?.id,
            },
        });
    };

    const handleGenerateDrill = async () => {
        if (!selectedDoc) return;
        try {
            setGeneratingDrill(true);
            const { data } = await api.post("/documents/generate-drill", {
                document_id: selectedDoc.id,
                query: drillQuery.trim() || null,
                difficulty: drillDifficulty,
                length: drillLength,
            });

            toast.success("AI generated a typing passage grounded in your document!");
            setIsDrillOpen(false);

            navigate("/practice", {
                state: {
                    question: data.question || null,
                    mode: data.mode || (data.question ? "qa" : "passage"),
                    text: data.text,
                    domain: "Custom Document",
                    topic: `${selectedDoc.filename}${drillQuery ? ` · ${drillQuery}` : ""}`,
                    difficulty: drillDifficulty,
                    length: drillLength,
                    notes: data.notes,
                    source_type: "document",
                    source_document_id: selectedDoc.id,
                },
            });
        } catch (err) {
            const msg = err.response?.data?.detail || "Failed to generate AI drill";
            toast.error(msg);
        } finally {
            setGeneratingDrill(false);
        }
    };

    const filteredChunks = chunks.filter((c) =>
        c.text.toLowerCase().includes(chunkSearch.toLowerCase())
    );

    const maxChunkWords = useMemo(
        () => Math.max(1, ...chunks.map((c) => c.word_count || 1)),
        [chunks]
    );

    const drillContextPreview = useMemo(() => {
        if (!chunks.length) return [];
        const q = drillQuery.trim().toLowerCase();
        if (!q) return chunks.slice(0, 2);
        const matches = chunks.filter((c) => c.text.toLowerCase().includes(q));
        return (matches.length ? matches : chunks).slice(0, 2);
    }, [chunks, drillQuery]);

    const fileMeta = selectedDoc ? getFileMeta(selectedDoc.filename) : null;

    return (
        <Layout>
            <div className="max-w-6xl mx-auto px-6 py-10">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            {docId ? (
                                <Link
                                    to="/documents"
                                    className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-zinc-100 transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    All Documents
                                </Link>
                            ) : (
                                <div className="text-label uppercase text-zinc-400 font-mono">
                                    Document Ingestion & RAG
                                </div>
                            )}
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-mono font-semibold text-zinc-100 tracking-tight flex items-center gap-2.5">
                            {selectedDoc ? (
                                <>
                                    {fileMeta.icon}
                                    <span className="truncate max-w-lg">{selectedDoc.filename}</span>
                                </>
                            ) : (
                                <>
                                    <BookOpen className="h-6 w-6 text-blue-400" />
                                    My Document Library
                                </>
                            )}
                        </h1>
                        <p className="text-xs text-zinc-400 font-mono mt-1.5">
                            {selectedDoc
                                ? `${selectedDoc.total_chunks} passages · ${selectedDoc.total_words} words · Uploaded ${new Date(selectedDoc.uploaded_at).toLocaleDateString()}`
                                : "Upload PDF textbooks, lecture notes, or source code to practice typing your own material."}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        {selectedDoc ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setIsDrillOpen(true)}
                                    data-testid="ai-drill-btn"
                                    className="inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 font-mono text-xs transition-colors"
                                >
                                    <Zap className="h-3.5 w-3.5" />
                                    Generate AI Drill (RAG)
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => requestDelete(e, selectedDoc.id, selectedDoc.filename)}
                                    aria-label={`Delete ${selectedDoc.filename}`}
                                    title="Delete document"
                                    className="p-2.5 rounded-control border border-forge-line hover:border-rose-500/35 hover:bg-rose-500/10 text-zinc-400 hover:text-rose-400 transition-colors"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setIsUploadOpen(true)}
                                data-testid="upload-document-btn"
                                className="inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 font-mono text-xs transition-colors"
                            >
                                <FileUp className="h-4 w-4" />
                                Upload Document
                            </button>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                {loading ? (
                    <div className="space-y-4">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                ) : selectedDoc ? (
                    <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                            <SectionLabel className="mb-0">
                                Passages ({filteredChunks.length} of {chunks.length})
                            </SectionLabel>

                            <div className="relative w-full sm:w-72">
                                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-400 pointer-events-none" />
                                <label htmlFor="doc-chunk-search" className="sr-only">
                                    Search document passages
                                </label>
                                <input
                                    id="doc-chunk-search"
                                    type="text"
                                    value={chunkSearch}
                                    onChange={(e) => setChunkSearch(e.target.value)}
                                    placeholder="Search passages..."
                                    className="w-full bg-forge-ground border border-forge-line rounded-control pl-9 pr-3 py-1.5 text-xs font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500/60"
                                />
                            </div>
                        </div>

                        {filteredChunks.length === 0 ? (
                            <div className="tf-surface-2 p-12 text-center">
                                <AlignLeft className="h-8 w-8 text-zinc-400 mx-auto mb-3" />
                                <div className="font-mono text-sm text-zinc-200">No passages match your filter</div>
                                <div className="text-xs text-zinc-400 font-mono mt-1">Try another search keyword.</div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {filteredChunks.map((chunk) => {
                                    const barPct = Math.min(100, Math.round(((chunk.word_count || 0) / maxChunkWords) * 100));
                                    return (
                                        <div
                                            key={chunk.id}
                                            className="tf-surface-2 p-5 hover:border-forge-line-strong transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                                        >
                                            <div className="space-y-2.5 max-w-3xl flex-1">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-label uppercase font-mono px-2 py-0.5 rounded-chip bg-white/5 text-zinc-300 border border-forge-line">
                                                        Passage #{chunk.index + 1}
                                                    </span>
                                                    <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                                                        {chunk.word_count} words
                                                    </span>
                                                    <div className="w-20 h-1 rounded-full bg-white/5 overflow-hidden hidden sm:block">
                                                        <div
                                                            className="h-full bg-blue-500/60 rounded-full"
                                                            style={{ width: `${barPct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                                <p className="font-mono text-xs text-zinc-300 leading-relaxed line-clamp-3">
                                                    {chunk.text}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => handleTypeChunk(chunk)}
                                                    className="inline-flex items-center gap-1.5 rounded-control bg-white/5 hover:bg-blue-600/20 hover:border-blue-500/40 border border-forge-line px-3.5 py-2 text-xs font-mono text-zinc-200 hover:text-blue-300 transition-all"
                                                >
                                                    <Play className="h-3 w-3 fill-current" />
                                                    Type This
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ) : (
                    <div>
                        {documents.length === 0 ? (
                            <div className="tf-surface-2 p-14 text-center border-dashed border-forge-line">
                                <div className="h-14 w-14 rounded-card grid place-items-center border border-forge-line bg-white/[0.03] mx-auto mb-4">
                                    <UploadCloud className="h-7 w-7 text-zinc-400" />
                                </div>
                                <h3 className="text-sm font-mono text-zinc-100 font-medium">
                                    No documents uploaded yet
                                </h3>
                                <p className="text-xs text-zinc-400 font-mono mt-1.5 max-w-sm mx-auto leading-relaxed">
                                    Add your own technical PDF, Markdown notes, or code files. TypeForge will parse, chunk, and embed them for typing practice and RAG drills.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setIsUploadOpen(true)}
                                    className="mt-6 inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 font-mono text-xs transition-colors"
                                >
                                    <FileUp className="h-4 w-4" />
                                    Upload Your First Document
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {documents.map((doc) => {
                                    const meta = getFileMeta(doc.filename);
                                    return (
                                        <div
                                            key={doc.id}
                                            onClick={() => navigate(`/documents/${doc.id}`)}
                                            className="tf-surface-2 overflow-hidden cursor-pointer hover:border-blue-500/40 transition-colors group flex flex-col justify-between"
                                        >
                                            <div className={`h-0.5 w-full ${meta.band}`} />

                                            <div className="p-5 flex-1 flex flex-col justify-between">
                                                <div>
                                                    <div className="flex items-start justify-between gap-3 mb-3">
                                                        <div className="flex items-center gap-2">
                                                            <div className="p-2.5 rounded-control border border-forge-line bg-white/[0.02] group-hover:border-blue-500/30 transition-colors">
                                                                {meta.icon}
                                                            </div>
                                                            <span className="text-label uppercase font-mono text-zinc-400 px-2 py-0.5 rounded-chip bg-white/[0.04] border border-forge-line">
                                                                {meta.label}
                                                            </span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => requestDelete(e, doc.id, doc.filename)}
                                                            aria-label={`Delete ${doc.filename}`}
                                                            title="Delete"
                                                            className="p-1.5 rounded-chip text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>

                                                    <h3 className="font-mono text-sm text-zinc-100 font-medium truncate group-hover:text-blue-400 transition-colors">
                                                        {doc.filename}
                                                    </h3>

                                                    <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400 mt-3 tabular-nums">
                                                        <span className="flex items-center gap-1">
                                                            <Layers className="h-3 w-3" />
                                                            {doc.total_chunks} passages
                                                        </span>
                                                        <span>·</span>
                                                        <span>{doc.total_words} words</span>
                                                    </div>
                                                </div>

                                                <div className="pt-4 mt-4 border-t border-forge-hairline flex items-center justify-between text-[10px] font-mono text-zinc-400">
                                                    <span className="flex items-center gap-1 tabular-nums">
                                                        <Calendar className="h-3 w-3" />
                                                        {new Date(doc.uploaded_at).toLocaleDateString()}
                                                    </span>
                                                    <span className="text-blue-400 group-hover:translate-x-0.5 transition-transform">
                                                        View chunks →
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* Delete Confirmation Modal (Radix Dialog) */}
                <Dialog.Root
                    open={Boolean(deleteTarget)}
                    onOpenChange={(open) => {
                        if (!open && !deleting) setDeleteTarget(null);
                    }}
                >
                    <Dialog.Portal>
                        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
                        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 tf-surface-3 max-w-md w-[92vw] p-6">
                            <Dialog.Title className="font-mono text-base text-zinc-100 font-medium mb-1.5">
                                Delete Document?
                            </Dialog.Title>
                            <Dialog.Description className="text-xs text-zinc-400 font-mono leading-relaxed mb-6">
                                This permanently removes{" "}
                                <span className="text-zinc-100 font-medium">
                                    {deleteTarget?.filename}
                                </span>{" "}
                                and all its extracted chunks from your library. Past session scores are kept.
                            </Dialog.Description>
                            <div className="flex items-center justify-end gap-3">
                                <Dialog.Close asChild>
                                    <button
                                        type="button"
                                        disabled={deleting}
                                        className="px-4 py-2 text-xs font-mono text-zinc-400 hover:text-zinc-100"
                                    >
                                        Cancel
                                    </button>
                                </Dialog.Close>
                                <button
                                    type="button"
                                    onClick={confirmDelete}
                                    disabled={deleting}
                                    className="inline-flex items-center gap-2 rounded-control bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white px-4 py-2 font-mono text-xs transition-colors"
                                >
                                    {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                                    Delete Document
                                </button>
                            </div>
                        </Dialog.Content>
                    </Dialog.Portal>
                </Dialog.Root>

                {/* Upload Modal (Radix Dialog) */}
                <Dialog.Root
                    open={isUploadOpen}
                    onOpenChange={(open) => {
                        setIsUploadOpen(open);
                        if (!open) setUploadFile(null);
                    }}
                >
                    <Dialog.Portal>
                        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 tf-surface-3 max-w-lg w-[92vw] p-6 animate-in fade-in zoom-in-95 duration-150">
                            <Dialog.Close asChild>
                                <button
                                    type="button"
                                    aria-label="Close"
                                    className="absolute right-4 top-4 text-zinc-400 hover:text-zinc-100"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </Dialog.Close>

                            <Dialog.Title className="flex items-center gap-2 font-mono text-base text-zinc-100 font-medium mb-1">
                                <FileUp className="h-4 w-4 text-blue-400" />
                                Upload Document
                            </Dialog.Title>
                            <Dialog.Description className="text-xs text-zinc-400 font-mono mb-5">
                                Select or drag a technical document to generate typing chunks.
                            </Dialog.Description>

                            <form onSubmit={handleUploadSubmit}>
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setDragActive(true);
                                    }}
                                    onDragLeave={() => setDragActive(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setDragActive(false);
                                        if (e.dataTransfer.files?.[0]) {
                                            setUploadFile(e.dataTransfer.files[0]);
                                        }
                                    }}
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`border-2 border-dashed rounded-card p-8 text-center cursor-pointer transition-all ${
                                        dragActive
                                            ? "border-solid border-blue-400 bg-blue-500/10"
                                            : "border-forge-line hover:border-blue-500/40 bg-white/[0.01]"
                                    }`}
                                >
                                    <label htmlFor="doc-upload-input" className="sr-only">
                                        Choose document file
                                    </label>
                                    <input
                                        id="doc-upload-input"
                                        ref={fileInputRef}
                                        type="file"
                                        accept={ALLOWED_EXTENSIONS.join(",")}
                                        onChange={(e) => {
                                            if (e.target.files?.[0]) {
                                                setUploadFile(e.target.files[0]);
                                            }
                                        }}
                                        className="hidden"
                                    />
                                    <UploadCloud className={`h-8 w-8 mx-auto mb-2 ${dragActive ? "text-blue-400" : "text-zinc-400"}`} />
                                    {uploadFile ? (
                                        <div className="space-y-1">
                                            <div className="font-mono text-xs text-zinc-100 font-medium">
                                                {uploadFile.name}
                                            </div>
                                            <div className="text-[10px] text-zinc-400 font-mono tabular-nums">
                                                {(uploadFile.size / 1024).toFixed(1)} KB
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            <div className="font-mono text-xs text-zinc-200">
                                                Click to browse or drop file here
                                            </div>
                                            <div className="text-[10px] text-zinc-400 font-mono mt-1">
                                                Supports PDF, Markdown, TXT, code files (up to 10MB)
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {uploading && (
                                    <div className="mt-4 tf-surface-1 p-3 flex items-center justify-between text-[11px] font-mono">
                                        {["Parsing", "Chunking", "Embedding"].map((step, i) => {
                                            const done = uploadStage > i;
                                            const current = uploadStage === i;
                                            return (
                                                <span
                                                    key={step}
                                                    className={`flex items-center gap-1.5 ${
                                                        done
                                                            ? "text-emerald-400"
                                                            : current
                                                            ? "text-blue-400"
                                                            : "text-zinc-400"
                                                    }`}
                                                >
                                                    {done ? (
                                                        <Check className="h-3 w-3" />
                                                    ) : current ? (
                                                        <Loader2 className="h-3 w-3 animate-spin" />
                                                    ) : (
                                                        <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                                                    )}
                                                    {step}
                                                </span>
                                            );
                                        })}
                                    </div>
                                )}

                                <div className="flex items-center justify-end gap-3 mt-6">
                                    <Dialog.Close asChild>
                                        <button
                                            type="button"
                                            className="px-4 py-2 text-xs font-mono text-zinc-400 hover:text-zinc-100"
                                        >
                                            Cancel
                                        </button>
                                    </Dialog.Close>
                                    <button
                                        type="submit"
                                        disabled={!uploadFile || uploading}
                                        className="inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-5 py-2 font-mono text-xs transition-colors"
                                    >
                                        {uploading ? (
                                            <>
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                Processing…
                                            </>
                                        ) : (
                                            "Upload & Process"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </Dialog.Content>
                    </Dialog.Portal>
                </Dialog.Root>

                {/* AI Drill (RAG) Modal (Radix Dialog) */}
                <Dialog.Root open={isDrillOpen} onOpenChange={setIsDrillOpen}>
                    <Dialog.Portal>
                        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 tf-surface-3 max-w-lg w-[92vw] p-6 animate-in fade-in zoom-in-95 duration-150">
                            <Dialog.Close asChild>
                                <button
                                    type="button"
                                    aria-label="Close"
                                    className="absolute right-4 top-4 text-zinc-400 hover:text-zinc-100"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </Dialog.Close>

                            <Dialog.Title className="flex items-center gap-2 font-mono text-base text-zinc-100 font-medium mb-1">
                                <Zap className="h-4 w-4 text-blue-400" />
                                Generate AI Drill (RAG)
                            </Dialog.Title>
                            <Dialog.Description className="text-xs text-zinc-400 font-mono mb-5">
                                Groq will retrieve the most relevant passages from{" "}
                                <span className="text-zinc-100 font-semibold">{selectedDoc?.filename}</span> and create a tailored typing drill.
                            </Dialog.Description>

                            <div className="space-y-4">
                                <div>
                                    <label
                                        htmlFor="drill-focus-query"
                                        className="text-label uppercase font-mono text-zinc-400 block mb-1.5"
                                    >
                                        Focus Area / Concept (Optional)
                                    </label>
                                    <input
                                        id="drill-focus-query"
                                        type="text"
                                        value={drillQuery}
                                        onChange={(e) => setDrillQuery(e.target.value)}
                                        placeholder="e.g. Virtual Memory, B-Trees, Chapter 2"
                                        className="w-full bg-forge-ground border border-forge-line rounded-control px-3 py-2 text-xs font-mono text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500/60"
                                    />
                                    <p className="text-[10px] text-zinc-400 font-mono mt-1">
                                        If left blank, AI picks the most prominent introductory passages.
                                    </p>
                                </div>

                                {drillContextPreview.length > 0 && (
                                    <div className="tf-surface-1 p-3 space-y-1.5">
                                        <div className="text-label uppercase font-mono text-zinc-400">
                                            Context Preview
                                        </div>
                                        {drillContextPreview.map((c) => (
                                            <p
                                                key={c.id}
                                                className="font-mono text-[11px] text-zinc-300 line-clamp-1"
                                            >
                                                #{c.index + 1} · {c.text}
                                            </p>
                                        ))}
                                    </div>
                                )}

                                <div className="space-y-3">
                                    <div>
                                        <span className="text-label uppercase font-mono text-zinc-400 block mb-1.5">
                                            Difficulty
                                        </span>
                                        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-card bg-forge-ground border border-forge-hairline">
                                            {DIFFICULTIES.map((d) => (
                                                <button
                                                    key={d}
                                                    type="button"
                                                    onClick={() => setDrillDifficulty(d)}
                                                    className={`rounded-control py-1.5 text-[11px] font-mono transition-colors ${
                                                        drillDifficulty === d
                                                            ? "bg-blue-600/25 border border-blue-500/45 text-zinc-100"
                                                            : "text-zinc-400 hover:text-zinc-100 border border-transparent"
                                                    }`}
                                                >
                                                    {d.toLowerCase()}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <span className="text-label uppercase font-mono text-zinc-400 block mb-1.5">
                                            Length
                                        </span>
                                        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-card bg-forge-ground border border-forge-hairline">
                                            {LENGTHS.map((l) => (
                                                <button
                                                    key={l.value}
                                                    type="button"
                                                    onClick={() => setDrillLength(l.value)}
                                                    className={`rounded-control py-1.5 text-[11px] font-mono transition-colors ${
                                                        drillLength === l.value
                                                            ? "bg-blue-600/25 border border-blue-500/45 text-zinc-100"
                                                            : "text-zinc-400 hover:text-zinc-100 border border-transparent"
                                                    }`}
                                                >
                                                    {l.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-3 mt-6">
                                    <Dialog.Close asChild>
                                        <button
                                            type="button"
                                            className="px-4 py-2 text-xs font-mono text-zinc-400 hover:text-zinc-100"
                                        >
                                            Cancel
                                        </button>
                                    </Dialog.Close>
                                    <button
                                        type="button"
                                        onClick={handleGenerateDrill}
                                        disabled={generatingDrill}
                                        className="inline-flex items-center gap-2 rounded-control bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-5 py-2 font-mono text-xs transition-colors"
                                    >
                                        {generatingDrill ? (
                                            <>
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                Retrieving & Generating…
                                            </>
                                        ) : (
                                            <>
                                                <Zap className="h-3.5 w-3.5" />
                                                Generate Drill
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </Dialog.Content>
                    </Dialog.Portal>
                </Dialog.Root>
            </div>
        </Layout>
    );
}
