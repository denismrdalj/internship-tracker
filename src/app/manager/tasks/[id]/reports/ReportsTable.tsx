"use client";

import { useEffect, useState } from "react";

type Progress = "DONE" | "STUCK" | "IN_PROGRESS";
type Review = "PENDING" | "SUBMITTED" | "APPROVED" | "REJECTED";

type Submission = {
  id: string;
  student: { id: string; name?: string | null; email?: string | null };
  workDone?: string | null;
  problems?: string | null;
  progress: Progress;
  status: Review;
  feedback?: string | null;
  createdAt: string;
  updatedAt: string;
};

export default function ReportsTable({ taskId }: { taskId: string }) {
  const [rows, setRows] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null); // studentId being saved

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/tasks/${taskId}/reports`, { cache: "no-store" });
    const data = await res.json();
    setRows(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function statusBadge(s: Review) {
    const cls =
      s === "APPROVED" ? "bg-green-100 text-green-700 border-green-300" :
      s === "REJECTED" ? "bg-red-100 text-red-700 border-red-300" :
      s === "SUBMITTED" ? "bg-blue-100 text-blue-700 border-blue-300" :
                          "bg-gray-100 text-gray-700 border-gray-300";
    return <span className={`text-xs px-2 py-1 rounded border ${cls}`}>{s[0] + s.slice(1).toLowerCase()}</span>;
  }

  function progressBadge(p: Progress) {
    const label = p === "IN_PROGRESS" ? "In progress" : p[0] + p.slice(1).toLowerCase();
    return <span className="text-xs px-2 py-1 rounded border bg-gray-100 text-gray-700 border-gray-300">{label}</span>;
  }

  async function review(studentId: string, status: "APPROVED" | "REJECTED", feedback: string) {
    setSaving(studentId);
    const res = await fetch(`/api/tasks/${taskId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, status, feedback }),
    });
    setSaving(null);
    if (!res.ok) {
      alert("Failed to save");
      return;
    }
    // Update row optimistically
    setRows(prev => prev.map(r =>
      r.student.id === studentId ? { ...r, status, feedback, updatedAt: new Date().toISOString() } : r
    ));
  }

  if (loading) return <p>Loading…</p>;
  if (!rows.length) return <p className="text-gray-600">No submissions yet.</p>;

  return (
    <div className="space-y-4">
      {rows.map(r => (
        <div key={r.id} className="rounded-2xl border p-4 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-medium">{r.student.name ?? r.student.email}</div>
              <div className="text-xs text-gray-500">
                Submitted {new Date(r.updatedAt).toLocaleString()}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {statusBadge(r.status)}
              {progressBadge(r.progress)}
            </div>
          </div>

          <div className="mt-3 grid md:grid-cols-2 gap-4">
            <div>
              <div className="text-sm font-semibold">Work done</div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{r.workDone || "—"}</p>
            </div>
            <div>
              <div className="text-sm font-semibold">Problems encountered</div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{r.problems || "—"}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-col md:flex-row md:items-center gap-3">
            <textarea
              defaultValue={r.feedback ?? ""}
              placeholder="Feedback (optional)"
              className="flex-1 border rounded px-3 py-2 text-sm"
              onChange={(e) => {
                const value = e.target.value;
                setRows(prev => prev.map(x => x.id === r.id ? { ...x, feedback: value } : x));
              }}
            />
            <div className="flex gap-2">
              <button
                onClick={() => review(r.student.id, "APPROVED", r.feedback ?? "")}
                disabled={saving === r.student.id}
                className="px-3 py-2 rounded text-sm text-white bg-green-600 hover:bg-green-700"
              >
                {saving === r.student.id ? "Saving…" : "Approve"}
              </button>
              <button
                onClick={() => review(r.student.id, "REJECTED", r.feedback ?? "")}
                disabled={saving === r.student.id}
                className="px-3 py-2 rounded text-sm text-white bg-red-600 hover:bg-red-700"
              >
                {saving === r.student.id ? "Saving…" : "Reject"}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
