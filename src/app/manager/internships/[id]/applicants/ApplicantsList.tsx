"use client";

import { useEffect, useState } from "react";

type Status = "PENDING" | "APPROVED" | "REJECTED";

type Applicant = {
  id: string;
  status: Status;
  createdAt: string;
  student: { id: string; name?: string | null; email?: string | null };
};

export default function ApplicantsList({ internshipId }: { internshipId: string }) {
  const [apps, setApps] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null); // studentId currently updating

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/internships/${internshipId}/applicants`, { cache: "no-store" });
    const data = await res.json();
    setApps(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function act(studentId: string, next: Exclude<Status, "PENDING">) {
    // optimistic: flip status locally
    setSaving(studentId);
    setApps(prev => prev.map(a =>
      a.student.id === studentId ? { ...a, status: next } : a
    ));

    const res = await fetch(`/api/internships/${internshipId}/applicants/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, action: next === "APPROVED" ? "APPROVE" : "REJECT" }),
    });

    setSaving(null);

    if (!res.ok) {
      // rollback if server failed
      await load();
      alert("Failed to update");
    }
  }

  function Badge({ status }: { status: Status }) {
    const styles =
      status === "APPROVED" ? "bg-green-100 text-green-700 border-green-300" :
      status === "REJECTED" ? "bg-red-100 text-red-700 border-red-300" :
                              "bg-yellow-100 text-yellow-800 border-yellow-300";
    return (
      <span className={`text-xs px-2 py-1 rounded border ${styles}`}>
        {status[0] + status.slice(1).toLowerCase()}
      </span>
    );
  }

  if (loading) return <p>Loading…</p>;
  if (!apps.length) return <p className="text-gray-600">No applicants yet.</p>;

  // Optional: pending first in UI
  const sorted = [...apps].sort((a, b) => {
    const order = { PENDING: 0, APPROVED: 1, REJECTED: 2 } as const;
    return order[a.status] - order[b.status] || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-3">
      {sorted.map(a => {
        const name = a.student.name ?? a.student.email ?? "Student";
        const isWorking = saving === a.student.id;

        return (
          <div key={a.id} className="flex items-center justify-between rounded-2xl border p-4">
            <div>
              <div className="font-medium">{name}</div>
              <div className="text-xs text-gray-500">
                <Badge status={a.status} /> • Applied {new Date(a.createdAt).toLocaleString()}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => act(a.student.id, "APPROVED")}
                disabled={isWorking || a.status === "APPROVED"}
                className={`px-3 py-1 rounded text-white text-sm ${
                  a.status === "APPROVED" ? "bg-green-500/60" : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {isWorking && a.status !== "APPROVED" ? "Saving…" : "Approve"}
              </button>
              <button
                onClick={() => act(a.student.id, "REJECTED")}
                disabled={isWorking || a.status === "REJECTED"}
                className={`px-3 py-1 rounded text-white text-sm ${
                  a.status === "REJECTED" ? "bg-red-500/60" : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {isWorking && a.status !== "REJECTED" ? "Saving…" : "Reject"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
