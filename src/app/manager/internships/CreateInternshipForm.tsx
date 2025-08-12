"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateInternshipForm() {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const form = e.currentTarget;
    const title = (form.elements.namedItem("title") as HTMLInputElement).value;
    const description = (form.elements.namedItem("description") as HTMLTextAreaElement).value;
    const startDate = (form.elements.namedItem("startDate") as HTMLInputElement).value;
    const endDate = (form.elements.namedItem("endDate") as HTMLInputElement).value;

    const res = await fetch("/api/internships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        // convert from date inputs to ISO strings (00:00 local)
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErr(data?.error ?? "Failed to create internship");
      return;
    }

    form.reset();
    router.refresh(); // refresh server component data
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border p-4 shadow-sm space-y-3 max-w-xl">
      <h2 className="font-semibold">Create Internship</h2>

      <input name="title" placeholder="Title" className="w-full border rounded px-3 py-2" required />
      <textarea name="description" placeholder="Description" className="w-full border rounded px-3 py-2" rows={3} required />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-1">Start date</label>
          <input name="startDate" type="date" className="w-full border rounded px-3 py-2" required />
        </div>
        <div>
          <label className="block text-sm mb-1">End date</label>
          <input name="endDate" type="date" className="w-full border rounded px-3 py-2" required />
        </div>
      </div>

      {err && <p className="text-sm text-red-600">{err}</p>}
      <button disabled={loading} className="rounded bg-black text-white px-4 py-2">
        {loading ? "Creating…" : "Create"}
      </button>
    </form>
  );
}
