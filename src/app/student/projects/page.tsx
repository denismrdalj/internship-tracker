// src/app/student/projects/page.tsx
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function MyProjectsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "STUDENT") return null;
  const studentId = (session.user as any).id;

  const assignments = await prisma.projectAssignment.findMany({
    where: { studentId },
    orderBy: { createdAt: "desc" },
    include: { project: { include: { internship: { select: { title: true } } } } },
  });

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">My Projects</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {assignments.map(a => {
          const p = a.project;
          const approved = a.status === "APPROVED";
          return (
            <div key={a.id} className="rounded-2xl border p-4 shadow-sm flex flex-col">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-lg">{p.title}</div>
                <span className="text-xs px-2 py-1 rounded border">
                  {a.status[0]+a.status.slice(1).toLowerCase()}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{p.description}</p>
              <p className="text-xs text-gray-500 mt-1">Internship: {p.internship.title}</p>
              <div className="mt-3">
                {approved ? (
                  <Link href={`/student/projects/${p.id}/tasks?tab=active`} className="px-3 py-1 rounded bg-blue-600 text-white text-sm">
                    View Tasks
                  </Link>
                ) : (
                  <span className="text-xs text-gray-600">Waiting for approval</span>
                )}
              </div>
            </div>
          );
        })}
        {assignments.length === 0 && <p className="text-gray-600">No project assignments yet.</p>}
      </div>
    </div>
  );
}
