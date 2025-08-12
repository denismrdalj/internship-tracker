import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import CreateTaskForm from "./CreateTaskForm";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function InternshipTasksPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") return null;

  const managerId = (session.user as any).id;

  // internship (ensures ownership)
  const internship = await prisma.internship.findFirst({
    where: { id: params.id, managerId },
    include: {
      enrollments: { include: { student: { select: { id: true, name: true, email: true } } } },
    },
  });
  if (!internship) return <div className="p-6">Internship not found.</div>;

  // tasks
  const tasks = await prisma.task.findMany({
    where: { internshipId: internship.id },
    orderBy: { createdAt: "desc" },
    include: {
      assignees: { include: { student: { select: { id: true, name: true, email: true } } } },
      submissions: true,
    },
  });

  const students = internship.enrollments.map((e) => e.student);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{internship.title} — Tasks</h1>
        <Link href="/manager/internships" className="text-sm underline">Back to internships</Link>
      </div>

      <CreateTaskForm internshipId={internship.id} students={students} />

      <div className="grid gap-4">
        {tasks.map((t) => (
          <div key={t.id} className="rounded-2xl border p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{t.title}</h3>
              <span className="text-sm">
                Due {new Date(t.dueAt).toLocaleString()}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">{t.description}</p>

            <div className="mt-3 text-sm">
              <strong>Assignees:</strong>{" "}
              {t.assignees.length
                ? t.assignees.map(a => a.student.name ?? a.student.email).join(", ")
                : "None"}
            </div>
            <div className="mt-1 text-sm">
              <strong>Submissions:</strong> {t.submissions.length}
              <Link
                href={`/manager/tasks/${t.id}/reports`}
                className="inline-block rounded border px-3 py-1 text-sm"
              >
                View Reports
              </Link>
            </div>
          </div>
        ))}
        {tasks.length === 0 && <p className="text-gray-600">No tasks yet.</p>}
      </div>
    </div>
  );
}
