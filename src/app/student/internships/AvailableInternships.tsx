"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Enrollment = { id: string; status: "PENDING" | "APPROVED" | "REJECTED" };

type Internship = {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  isOpen: boolean;
  manager: { name: string | null; email: string | null };
  enrollments: Enrollment[]; // 0 or 1 for this student
};

function StatusBadge({ status }: { status: Enrollment["status"] }) {
  const styles =
    status === "APPROVED"
      ? "bg-green-100 text-green-700 border-green-300"
      : status === "REJECTED"
      ? "bg-red-100 text-red-700 border-red-300"
      : "bg-yellow-100 text-yellow-800 border-yellow-300";
  return (
    <span className={`text-xs px-2 py-1 rounded border ${styles}`}>
      {status[0] + status.slice(1).toLowerCase()}
    </span>
  );
}

export default function AvailableInternships() {
  const [items, setItems] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/internships/available", { cache: "no-store" });
    const data = await res.json();
    setItems(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function apply(id: string) {
    const res = await fetch(`/api/internships/${id}/apply`, { method: "POST" });
    if (res.ok) {
      await load();
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data?.error ?? "Failed to apply");
    }
  }

  if (loading) return <p>Loading…</p>;
  if (!items.length) return <p className="text-gray-600">No open internships right now.</p>;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((i) => {
        const enrollment = i.enrollments[0]; // this student’s enrollment (if any)
        const isApproved = enrollment?.status === "APPROVED";
        const isPending = enrollment?.status === "PENDING";
        const isRejected = enrollment?.status === "REJECTED";

        return (
          <div key={i.id} className="rounded-2xl border p-4 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-lg">{i.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{i.description}</p>
              <p className="text-sm mt-2">
                {new Date(i.startDate).toLocaleDateString()} – {new Date(i.endDate).toLocaleDateString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Manager: {i.manager.name ?? i.manager.email}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2">
              {enrollment ? (
                <>
                  <StatusBadge status={enrollment.status} />
                  {isApproved && (
                    <Link
                      href={`/student/internships/${i.id}/tasks`}
                      className="px-3 py-1 rounded text-sm text-white bg-blue-600 hover:bg-blue-700"
                    >
                      View Tasks
                    </Link>
                  )}
                </>
              ) : (
                <button
                  onClick={() => apply(i.id)}
                  disabled={!i.isOpen}
                  className={`px-3 py-1 rounded text-sm text-white ${
                    i.isOpen ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-500"
                  }`}
                >
                  Apply
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
