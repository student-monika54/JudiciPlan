"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const workflowSteps = [
  { title: "Upload", detail: "Drop a judgment PDF or pick one from disk." },
  { title: "Extract", detail: "Parse text locally with a safe fallback demo corpus." },
  { title: "Plan", detail: "Generate a mock AI action list with deadlines." },
  { title: "Verify", detail: "Human approval turns draft items into trusted records." },
];

const sampleJudgments = [
  {
    title: "State vs ABC Ltd",
    note: "30-day appeal window and compliance response.",
  },
  {
    title: "Public Works Department vs XYZ Corp",
    note: "Petition dismissed, no further action required.",
  },
  {
    title: "Revenue Department vs PQR Industries",
    note: "7-day affidavit and departmental follow-up.",
  },
];

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const onFilePick = (selectedFile) => {
    setError("");
    if (!selectedFile) return;

    const looksLikePdf = selectedFile.type === "application/pdf" || selectedFile.name?.toLowerCase().endsWith(".pdf");
    if (!looksLikePdf) {
      setError("Please upload a PDF file.");
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Upload failed");
      }

      router.push(`/processing?fileId=${data.fileId}`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload PDF. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 lg:min-h-[calc(100vh-3rem)] lg:justify-center">
        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative overflow-hidden rounded-[2rem] border border-slate-700/60 bg-slate-950/80 p-8 shadow-[0_30px_90px_rgba(15,23,42,0.55)] backdrop-blur">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.14),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(251,191,36,0.12),transparent_24%)]" />
            <div className="relative">
              <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.32em] text-cyan-200">
                Theme 11: From Court Judgments to Verified Action Plans
              </span>
              <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                JudiciPlan AI turns long judgments into a human-approved action pipeline.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                This is a fully local demo. Upload a PDF, let the system extract the text, synthesize a mock action plan,
                verify the draft side by side, and publish only approved items to the dashboard.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {workflowSteps.map((step) => (
                  <div key={step.title} className="rounded-2xl border border-slate-800 bg-white/5 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200">{step.title}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{step.detail}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {sampleJudgments.map((sample) => (
                  <div key={sample.title} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                    <p className="text-sm font-semibold text-white">{sample.title}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{sample.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-700/60 bg-slate-900/75 p-6 shadow-[0_30px_90px_rgba(15,23,42,0.42)] backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">Upload Judgment PDF</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Start a new case</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Drag and drop a court judgment or use the file picker. The demo never leaves your machine.
                </p>
              </div>
              <Link
                href="/dashboard"
                className="rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-400/60 hover:text-white"
              >
                Dashboard
              </Link>
            </div>

            <div
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                onFilePick(event.dataTransfer.files?.[0]);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              className={`mt-6 rounded-[1.75rem] border-2 border-dashed p-8 text-center transition ${
                isDragging ? "border-cyan-400 bg-cyan-400/10" : "border-slate-600 bg-slate-950/70"
              }`}
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-100">
                <span className="text-2xl">⇪</span>
              </div>
              <p className="mt-4 text-lg font-semibold text-white">Drop the PDF here</p>
              <p className="mt-2 text-sm text-slate-400">or choose a file from your computer.</p>

              <label className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300">
                Select PDF
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(event) => onFilePick(event.target.files?.[0])}
                />
              </label>

              {file && (
                <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-left">
                  <p className="text-xs uppercase tracking-[0.28em] text-emerald-200">Selected file</p>
                  <p className="mt-1 break-all text-sm font-medium text-white">{file.name}</p>
                  <p className="mt-1 text-xs text-emerald-100/80">Ready for processing in the next step.</p>
                </div>
              )}

              {error && <p className="mt-4 text-sm font-medium text-rose-300">{error}</p>}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                onClick={handleUpload}
                disabled={!file || loading}
                className="rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:from-cyan-300 hover:to-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Processing Judgment..." : "Process Judgment"}
              </button>
              <Link
                href="/dashboard"
                className="rounded-full border border-slate-700 px-5 py-3 text-center text-sm font-semibold text-slate-100 transition hover:border-amber-300/60 hover:bg-amber-300/10"
              >
                Open Dashboard
              </Link>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Confidence</p>
                <p className="mt-2 text-2xl font-semibold text-white">AI-like</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Fallback</p>
                <p className="mt-2 text-2xl font-semibold text-white">Safe demo</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Storage</p>
                <p className="mt-2 text-2xl font-semibold text-white">Local JSON</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
