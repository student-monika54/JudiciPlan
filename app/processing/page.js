"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const steps = [
  {
    title: "Upload",
    detail: "Judgment PDF stored locally and queued for analysis.",
  },
  {
    title: "Text Extraction",
    detail: "Parser reads PDF text and falls back to bundled sample judgments if needed.",
  },
  {
    title: "Info Extraction",
    detail: "Rule-based NLP extracts case title, parties, directives, and deadlines.",
  },
  {
    title: "Action Plan Generation",
    detail: "Rule engine creates action type, department, priority, confidence, and deadline.",
  },
];

function ProcessingPageContent() {
  const searchParams = useSearchParams();
  const fileId = searchParams.get("fileId");
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("Preparing judgment...");
  const progress = useMemo(() => Math.min(100, Math.round(((activeStep + 1) / steps.length) * 100)), [activeStep]);

  useEffect(() => {
    if (!fileId) {
      router.replace("/upload");
      return;
    }

    const runPipeline = async () => {
      try {
        setActiveStep(0);

        setActiveStep(1);
        const processRes = await fetch("/api/process", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileId }),
        });
        const processData = await processRes.json();
        if (!processRes.ok) {
          throw new Error(processData?.error || "Processing failed");
        }

        setFileName(processData?.extracted?.caseTitle || "Uploaded judgment.pdf");
        setActiveStep(2);
        window.setTimeout(() => {
          setActiveStep(3);
          router.push(`/verify/${processData.caseId}`);
        }, 800);
      } catch (pipelineError) {
        setError(pipelineError instanceof Error ? pipelineError.message : "Pipeline failed. Please retry from upload.");
      }
    };

    runPipeline();
  }, [fileId, router]);

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-6xl flex-col justify-center">
        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[2rem] border border-slate-700/60 bg-slate-950/80 p-8 shadow-[0_30px_90px_rgba(15,23,42,0.5)] backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200">Judgment processing</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Analyzing case files</h1>
            <p className="mt-3 text-base leading-7 text-slate-300">
              {fileName} is moving through the local extraction and mock reasoning pipeline. The demo stays resilient by
              using fallback sample judgments whenever a PDF cannot be parsed.
            </p>

            <div className="mt-8 rounded-[1.75rem] border border-slate-800 bg-slate-900/80 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-200">Overall progress</p>
                  <p className="mt-1 text-sm text-slate-400">Step {Math.min(activeStep + 1, steps.length)} of {steps.length}</p>
                </div>
                <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-sm font-semibold text-emerald-200">
                  {progress}%
                </div>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-amber-300 transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {steps.map((step, index) => {
                const done = index <= activeStep;
                const active = index === activeStep;
                return (
                  <div
                    key={step.title}
                    className={`rounded-2xl border px-4 py-4 transition ${
                      done ? "border-cyan-400/30 bg-cyan-400/10" : "border-slate-800 bg-slate-950/60"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-1 h-3 w-3 rounded-full ${active ? "bg-amber-300" : done ? "bg-emerald-400" : "bg-slate-600"}`}
                      />
                      <div>
                        <p className="font-semibold text-white">{step.title}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-300">{step.detail}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-700/60 bg-slate-900/75 p-8 shadow-[0_30px_90px_rgba(15,23,42,0.42)] backdrop-blur">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">System status</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Local AI simulation running</h2>
              </div>
              <div className="rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1 text-sm text-slate-300">
                No external APIs
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Document mode</p>
                <p className="mt-2 text-lg font-semibold text-white">PDF or fallback sample</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Target output</p>
                <p className="mt-2 text-lg font-semibold text-white">Verification-ready action plan</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Backend</p>
                <p className="mt-2 text-lg font-semibold text-white">Next.js API routes</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Storage</p>
                <p className="mt-2 text-lg font-semibold text-white">Local JSON store</p>
              </div>
            </div>

            <div className="mt-6 rounded-[1.5rem] border border-slate-800 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.14),transparent_55%),linear-gradient(180deg,rgba(15,23,42,0.9),rgba(2,6,23,0.95))] p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-cyan-200">Demo rule</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                If parsing fails, the pipeline loads one of the bundled sample judgments and still continues into the
                human verification screen.
              </p>
            </div>

            {error && <p className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-200">{error}</p>}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ProcessingPage() {
  return (
    <Suspense fallback={<main className="p-8 text-slate-100">Loading processing pipeline...</main>}>
      <ProcessingPageContent />
    </Suspense>
  );
}
