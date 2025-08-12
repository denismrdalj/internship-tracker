"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  taskId: string;
  defaultWorkDone?: string;
  defaultProblems?: string;
  defaultProgress?: "DONE" | "STUCK" | "IN_PROGRESS";
  lastSubmittedAt?: string;
  reviewStatus?: "PENDING" | "SUBMITTED" | "APPROVED" | "REJECTED";
};

export default function SubmitTaskForm({
  taskId,
  defaultWorkDone = "",
  defaultProblems = "",
  defaultProgress = "IN_PROGRESS",
  lastSubmittedAt,
  reviewStatus,
}: Props) {
  const [workDone, setWorkDone] = useState(defaultWorkDone);
  const [problems, setProblems] = useState(defaultProblems);
  const [progress, setProgress] = useState<"DONE" | "STUCK" | "IN_PROGRESS">(defaultProgress);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, workDone, problems, progress }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErr(data?.error ?? "Failed to submit");
      return;
    }

    router.refresh();
    alert("Report submitted!");
  }

  function ReviewBadge() {
    if (!reviewStatus) return null;
    const styles =
      reviewStatus === "APPROVED" ? "bg-green-100 text-green-700 border-green-300" :
      reviewStatus === "REJECTED" ? "bg-red-100 text-red-700 border-red-300" :
      reviewStatus === "SUBMITTED" ? "bg-blue-100 text-blue-700 border-blue-300" :
      "bg-gray-100 text-gray-700 border-gray-300";

    return (
      <span className={`text-xs px-2 py-1 rounded border ${styles}`}>
        {reviewStatus[0] + reviewStatus.slice(1).toLowerCase()}
      </span>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Submit Report</h2>
        <div className="flex items-center gap-2 text-xs text-gray-600">
          {reviewStatus && <ReviewBadge />}
          {lastSubmittedAt && <span>• Last submitted {new Date(lastSubmittedAt).toLocaleString()}</span>}
        </div>
      </div>

      <div>
        <label className="block text-sm mb-1">Work done</label>
        <textarea
          className="w-full border rounded px-3 py-2"
          rows={5}
          value={workDone}
          onChange={(e) => setWorkDone(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Problems encountered (optional)</label>
        <textarea
          className="w-full border rounded px-3 py-2"
          rows={4}
          value={problems}
          onChange={(e) => setProblems(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Current task status</label>
        <div className="flex gap-3">
          {[
            { label: "In progress", value: "IN_PROGRESS" },
            { label: "Done", value: "DONE" },
            { label: "Stuck", value: "STUCK" },
          ].map(opt => (
            <label key={opt.value} className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="progress"
                value={opt.value}
                checked={progress === (opt.value as any)}
                onChange={() => setProgress(opt.value as any)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {err && <p className="text-sm text-red-600">{err}</p>}
      <button disabled={loading} className="rounded bg-black text-white px-4 py-2">
        {loading ? "Submitting…" : "Submit report"}
      </button>
    </form>
  );
}
