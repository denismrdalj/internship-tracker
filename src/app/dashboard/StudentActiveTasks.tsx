import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const prisma = new PrismaClient();

function timeUntil(date: Date) {
  const now = new Date().getTime();
  const then = date.getTime();
  const diffMs = then - now;
  if (diffMs <= 0) return "due now";

  const sec = Math.floor(diffMs / 1000);
  const min = Math.floor(sec / 60);
  const hr  = Math.floor(min / 60);
  const day = Math.floor(hr / 24);

  if (day >= 2) return `in ${day} days`;
  if (day === 1) return "in 1 day";
  if (hr >= 2) return `in ${hr} hours`;
  if (hr === 1) return "in 1 hour";
  if (min >= 2) return `in ${min} minutes`;
  if (min === 1) return "in 1 minute";
  return "in seconds";
}

export default async function StudentActiveTasks() {
  const session = await getServerSession(authOptions);
  const studentId = (session?.user as any)?.id;
  if (!studentId) return null;

  const now = new Date();

  const tasks = await prisma.task.findMany({
  where: {
    dueAt: { gte: now },
    project: {
      assignments: { some: { studentId, status: "APPROVED" } }, // ✅ project assignments
    },
  },
  orderBy: { dueAt: "asc" },
  include: {
    submissions: {
      where: { studentId },
      take: 1,
      select: { status: true, progress: true, updatedAt: true, id: true },
    },
    project: {                                             // ✅ include project (and its internship if you want)
      select: {
        id: true,
        title: true,
        internship: { select: { id: true, title: true } }, // optional
      },
    },
  },
  take: 10,
});


  if (!tasks.length) {
    return (
      <div className="rounded-2xl border p-4 shadow-sm">
        <h2 className="text-lg font-semibold">Active Tasks</h2>
        <p className="text-sm text-gray-600 mt-2">No active tasks right now.</p>
        <div className="mt-3">
          <Link href="/student/internships/mine" className="text-sm underline">My Internships</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Active Tasks</h2>
        <Link href="/student/internships/mine" className="text-sm underline">My Internships</Link>
      </div>

      <div className="mt-4 space-y-3">
        {tasks.map((t) => {
          const due = new Date(t.dueAt);
          const sub = t.submissions[0];
          const reviewBadge =
            sub?.status === "SUBMITTED" ? "bg-blue-100 text-blue-700 border-blue-300" :
            sub?.status === "APPROVED"  ? "bg-green-100 text-green-700 border-green-300" :
            sub?.status === "REJECTED"  ? "bg-red-100 text-red-700 border-red-300" :
                                          "bg-gray-100 text-gray-700 border-gray-300";
          const progressLabel =
            sub?.progress === "DONE" ? "Done" :
            sub?.progress === "STUCK" ? "Stuck" :
            sub?.progress === "IN_PROGRESS" ? "In progress" : undefined;

          return (
            
            <div key={t.id} className="flex items-start justify-between gap-4 rounded-xl border p-3">
              <div>
                <div className="font-medium">{t.title}</div>
                
                <div className="text-xs text-gray-500">
                    Internship: {t.project.title} • Due {due.toLocaleString()} ({timeUntil(due)})
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded border ${reviewBadge}`}>
                    {sub?.status ? sub.status[0] + sub.status.slice(1).toLowerCase() : "Not submitted"}
                  </span>
                  {progressLabel && (
                    <span className="text-xs px-2 py-1 rounded border bg-gray-100 text-gray-700 border-gray-300">
                      {progressLabel}
                    </span>
                  )}
                </div>
              </div>
              <Link
                href={`/student/tasks/${t.id}`}
                className="shrink-0 inline-block rounded bg-black text-white px-3 py-1 text-sm"
              >
                Open Task
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
