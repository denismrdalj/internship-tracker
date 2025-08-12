import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

const prisma = new PrismaClient();

type Props = {
  params: { id: string };
  searchParams: { tab?: "active" | "all" };
};

export default async function StudentInternshipTasksPage({ params, searchParams }: Props) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "STUDENT") return null;

  const internshipId = params.id;
  const studentId = (session.user as any).id;
  const tab = (searchParams.tab as "active" | "all") ?? "active";

  // Ensure the student is APPROVED for this internship
  const approved = await prisma.internshipEnrollment.findFirst({
    where: { internshipId, studentId, status: "APPROVED" },
  });
  if (!approved) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold mb-2">Access denied</h1>
        <p className="text-gray-600">You’re not approved for this internship yet.</p>
        <Link href="/student/internships" className="underline text-sm mt-4 inline-block">Back to internships</Link>
      </div>
    );
  }

  // Build where/order for the selected tab
  const now = new Date();
  const where =
    tab === "active"
      ? { internshipId, dueAt: { gte: now } } // due date not passed
      : { internshipId };

  const orderBy =
    tab === "active"
      ? { dueAt: "asc" as const } // soonest first
      : { dueAt: "asc" as const }; // keep a consistent sort for "all" too

  const tasks = await prisma.task.findMany({
    where,
    orderBy,
    include: {
      submissions: {
        where: { studentId },
        take: 1,
        select: { id: true, status: true, createdAt: true, updatedAt: true, progress: true },
      },
    },
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tasks</h1>
        <Link href="/student/internships/mine" className="text-sm underline">
          My Internships
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <Tab href={`/student/internships/${internshipId}/tasks?tab=active`} active={tab === "active"}>
          Active
        </Tab>
        <Tab href={`/student/internships/${internshipId}/tasks?tab=all`} active={tab === "all"}>
          All
        </Tab>
      </div>

      <div className="grid gap-4">
        {tasks.map((t) => {
          const sub = t.submissions[0];
          const review =
            sub?.status === "SUBMITTED" ? "bg-blue-100 text-blue-700 border-blue-300" :
            sub?.status === "APPROVED"  ? "bg-green-100 text-green-700 border-green-300" :
            sub?.status === "REJECTED"  ? "bg-red-100 text-red-700 border-red-300" :
                                          "bg-gray-100 text-gray-700 border-gray-300";

          const progressLabel =
            sub?.progress === "DONE" ? "Done" :
            sub?.progress === "STUCK" ? "Stuck" :
            sub?.progress === "IN_PROGRESS" ? "In progress" : undefined;

          return (
            <div key={t.id} className="rounded-2xl border p-4 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-semibold">{t.title}</h3>
                <span className="text-sm">
                  Due {new Date(t.dueAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">{t.description}</p>

              <div className="mt-3 flex items-center gap-2 text-sm">
                <span className={`text-xs px-2 py-1 rounded border ${review}`}>
                  {sub?.status ? sub.status[0] + sub.status.slice(1).toLowerCase() : "Not submitted"}
                </span>
                {progressLabel && (
                  <span className="text-xs px-2 py-1 rounded border bg-gray-100 text-gray-700 border-gray-300">
                    {progressLabel}
                  </span>
                )}
              </div>

              <div className="mt-3">
                <Link
                  href={`/student/tasks/${t.id}`}
                  className="inline-block rounded bg-black text-white px-3 py-1 text-sm"
                >
                  Open Task
                </Link>
              </div>
            </div>
          );
        })}

        {tasks.length === 0 && (
          <p className="text-gray-600">
            {tab === "active" ? "No active tasks right now." : "No tasks yet."}
          </p>
        )}
      </div>
    </div>
  );
}

// Little tab link helper
function Tab({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`px-3 py-2 -mb-px border-b-2 text-sm ${
        active ? "border-black font-medium" : "border-transparent text-gray-600 hover:text-black"
      }`}
    >
      {children}
    </Link>
  );
}
