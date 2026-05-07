"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import PriorityBadge from "@/components/PriorityBadge";

function highlightText(text, source) {
  if (!text) return "";
  if (!source) return text;
  return text.replace(source, `[[HIGHLIGHT]]${source}[[/HIGHLIGHT]]`);
}

export default function VerifyCasePage() {
  const { id } = useParams();
  const router = useRouter();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/case/${id}`);
      const data = await response.json();
      if (!response.ok) return;
      setRecord(data);
      setDraft(data.actionPlan);
      setLoading(false);
    };
    load();
  }, [id]);

  const highlightedText = useMemo(() => {
    const value = highlightText(record?.extractedText || "", record?.actionPlan?.sourceText || "");
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll("[[HIGHLIGHT]]", '<mark class="bg-yellow-200 px-1 rounded">')
      .replaceAll("[[/HIGHLIGHT]]", "</mark>");
  }, [record]);

  const save = async (decision, updates) => {
    const response = await fetch("/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caseId: id, decision, updates }),
    });
    const data = await response.json();
    if (response.ok) {
      setRecord(data);
      setDraft(data.actionPlan);
      setEditing(false);
      setToast(decision === "reject" ? "Case rejected" : "Verification saved");
      setTimeout(() => setToast(""), 1800);
    }
  };

  if (loading || !record) {
    return <main className="min-h-screen flex items-center justify-center">Loading verification page...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm">
          <div>
            <h1 className="text-xl font-semibold text-slate-800">JudiciPlan AI - Human Verification</h1>
            <p className="text-sm text-slate-600">{record.caseTitle}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/upload" className="rounded bg-slate-800 px-3 py-2 text-sm text-white">New Upload</Link>
            <Link href="/dashboard" className="rounded border border-slate-300 px-3 py-2 text-sm">Dashboard</Link>
          </div>
        </div>

        {toast && <div className="rounded bg-emerald-100 px-4 py-2 text-sm text-emerald-700">{toast}</div>}

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-xl bg-white p-4 shadow-sm">
            <h2 className="mb-3 font-semibold text-slate-800">Judgment PDF / Text</h2>
            <div className="mb-3 h-64 overflow-hidden rounded border">
              <iframe title="PDF Viewer" src={record.fileUrl} className="h-full w-full" />
            </div>
            <div
              className="max-h-[380px] overflow-auto rounded border bg-slate-50 p-3 text-sm leading-7 text-slate-700"
              dangerouslySetInnerHTML={{ __html: highlightedText }}
            />
          </section>

          <section className="rounded-xl bg-white p-4 shadow-sm">
            <h2 className="mb-3 font-semibold text-slate-800">Generated Action Plan</h2>
            <div className="space-y-2 text-sm text-slate-700">
              <p><strong>Case details:</strong> {record.caseTitle}</p>
              <p><strong>Parties:</strong> {record.parties}</p>
              <p><strong>Order date:</strong> {record.orderDate}</p>
              <p><strong>Deadlines:</strong> {draft.deadline}</p>
              <p><strong>Responsible department:</strong> {draft.department}</p>
              <p><strong>Action type:</strong> {draft.actionType}</p>
              <p><strong>Priority:</strong> <PriorityBadge priority={draft.priority} /></p>
              <p><strong>Confidence score:</strong> {draft.confidence}%</p>
            </div>

            {editing ? (
              <div className="mt-4 space-y-2 border-t pt-4">
                <input className="w-full rounded border p-2" value={draft.action} onChange={(e) => setDraft((p) => ({ ...p, action: e.target.value }))} />
                <input type="date" className="w-full rounded border p-2" value={draft.deadline} onChange={(e) => setDraft((p) => ({ ...p, deadline: e.target.value }))} />
                <input className="w-full rounded border p-2" value={draft.department} onChange={(e) => setDraft((p) => ({ ...p, department: e.target.value }))} />
                <select className="w-full rounded border p-2" value={draft.priority} onChange={(e) => setDraft((p) => ({ ...p, priority: e.target.value }))}>
                  <option>High</option><option>Medium</option><option>Low</option>
                </select>
                <select className="w-full rounded border p-2" value={draft.status} onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}>
                  <option>Upcoming</option><option>In Progress</option><option>Completed</option>
                </select>
                <div className="flex gap-2">
                  <button onClick={() => save("approved", draft)} className="rounded bg-emerald-600 px-3 py-2 text-sm text-white">Save + Approve</button>
                  <button onClick={() => setEditing(false)} className="rounded border px-3 py-2 text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex gap-2 border-t pt-4">
                <button onClick={() => save("approved")} className="rounded bg-emerald-600 px-3 py-2 text-sm text-white">Approve</button>
                <button onClick={() => setEditing(true)} className="rounded bg-blue-600 px-3 py-2 text-sm text-white">Edit</button>
                <button onClick={() => save("reject")} className="rounded bg-rose-600 px-3 py-2 text-sm text-white">Reject</button>
                <button onClick={() => router.push("/dashboard")} className="ml-auto rounded border px-3 py-2 text-sm">Go to dashboard</button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
