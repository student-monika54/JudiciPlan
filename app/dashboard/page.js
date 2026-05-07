"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

function countdownLabel(deadline) {
  const target = new Date(deadline);
  const now = new Date();
  const days = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (days < 0) return { text: "Overdue", urgent: true, days };
  if (days === 0) return { text: "Due today", urgent: true, days };
  if (days === 1) return { text: "1 day left", urgent: true, days };
  return { text: `${days} days left`, urgent: days <= 3, days };
}

function badgeClass(priority) {
  if (priority === "High") return "border-rose-400/30 bg-rose-400/10 text-rose-200";
  if (priority === "Medium") return "border-amber-400/30 bg-amber-400/10 text-amber-100";
  return "border-emerald-400/30 bg-emerald-400/10 text-emerald-100";
}

export default function DashboardPage() {
  const [items, setItems] = useState([]);
  const [priority, setPriority] = useState("All");
  const [status, setStatus] = useState("All");

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/dashboard");
      const payload = await response.json();
      setItems(payload.items || []);
    };
    load();
  }, []);

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const priorityMatch = priority === "All" || item.priority === priority;
        const statusMatch = status === "All" || item.status === status;
        return priorityMatch && statusMatch;
      }),
    [items, priority, status],
  );

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-[2rem] border border-slate-700/60 bg-slate-950/75 p-6 shadow-[0_30px_90px_rgba(15,23,42,0.45)] backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200">Official trusted view</p>
                <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">JudiciPlan Dashboard</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
                Only human-approved action items appear here. Use this dashboard to track deadlines, departmental ownership,
                and high-priority compliance work across cases.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/upload"
                className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                New Judgment
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-[2rem] border border-slate-700/60 bg-slate-900/75 p-5 shadow-[0_30px_90px_rgba(15,23,42,0.42)] backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200">Trusted items only</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Approved action register</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <label className="space-y-1 text-sm text-slate-300">
                <span className="text-xs uppercase tracking-[0.22em] text-slate-400">Priority</span>
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-cyan-400"
                >
                  <option>All</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </label>
              <label className="space-y-1 text-sm text-slate-300">
                <span className="text-xs uppercase tracking-[0.22em] text-slate-400">Status</span>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-cyan-400"
                >
                  <option>All</option>
                  <option>Upcoming</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </label>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto rounded-[1.5rem] border border-slate-800">
            <table className="w-full min-w-[920px] bg-slate-950/85 text-left text-sm">
              <thead className="bg-slate-900 text-slate-200">
                <tr>
                  <th className="px-4 py-3">Case ID</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                      No approved action plans yet.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => {
                    const countdown = countdownLabel(item.deadline);
                    return (
                      <tr key={item.caseId} className="border-t border-slate-800">
                        <td className="px-4 py-4 align-top text-slate-100">{item.caseId}</td>
                        <td className="px-4 py-4 align-top text-slate-200">{item.department}</td>
                        <td className="px-4 py-4 align-top text-slate-200">
                          <div className="flex flex-col gap-1">
                            <span>{item.deadline}</span>
                            <span className={countdown.urgent ? "text-amber-200" : "text-slate-400"}>{countdown.text}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeClass(item.priority)}`}>
                            {item.priority}
                          </span>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
