"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Student = { id: string; name?: string | null; email?: string | null };

export default function CreateTaskForm({
  internshipId,
  students,
}: { internshipId: string; students: Student[] }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const form = e.currentTarget as HTMLFormElement;
    const title = (form.elements.namedItem("title") as HTMLInputElement).value;
    const description = (form.elements.namedItem("description") as HTMLTextAreaElement).value;
    const dueAt = (form.elements.namedItem("dueAt") as HTMLInputElement).value;

    const assigneeIds = Array.from(
      (form.elements.namedItem("assignees") as HTMLSelectElement).selectedOptions
    ).map((o) => o.value);

    const res = await fetch(`/api/internships/${internshipId}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        // from datetime-local to ISO
        dueAt: new Date(dueAt).toISOString(),
        assigneeIds,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErr(data?.error ?? "Failed to create task");
      return;
    }

    form.reset();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border p-4 shadow-sm space-y-3 max-w-2xl">
      <h2 className="font-semibold">Create Task</h2>
      <input name="title" placeholder="Task title" className="w-full border rounded px-3 py-2" required />
      <textarea name="description" placeholder="What should students do?"
        className="w-full border rounded px-3 py-2" rows={3} required />
      <div>
        <label className="block text-sm mb-1">Due date & time</label>
        <input name="dueAt" type="datetime-local" className="w-full border rounded px-3 py-2" required />
      </div>
      <div>
        <label className="block text-sm mb-1">Assign to students</label>
        <select name="assignees" multiple className="w-full border rounded px-3 py-2 h-32">
          {students.map(s => (
            <option key={s.id} value={s.id}>
              {s.name ?? s.email}
            </option>
          ))}
        </select>
        <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple.</p>
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button disabled={loading} className="rounded bg-black text-white px-4 py-2">
        {loading ? "Creating…" : "Create task"}
      </button>
    </form>
  );
}
