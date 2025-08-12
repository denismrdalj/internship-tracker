import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

const prisma = new PrismaClient();

function StatusBadge({ status }: { status: "PENDING" | "APPROVED" | "REJECTED" }) {
  const cls =
    status === "APPROVED"
      ? "bg-green-100 text-green-700 border-green-300"
      : status === "REJECTED"
      ? "bg-red-100 text-red-700 border-red-300"
      : "bg-yellow-100 text-yellow-800 border-yellow-300";
  return <span className={`text-xs px-2 py-1 rounded border ${cls}`}>{status[0] + status.slice(1).toLowerCase()}</span>;
}

export default async function MyInternshipsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "STUDENT") return null;

  const studentId = (session.user as any).id;

  // All internships this student has any enrollment for
  const enrollments = await prisma.internshipEnrollment.findMany({
    where: { studentId },
    orderBy: { createdAt: "desc" },
    include: {
      internship: {
        include: {
          manager: { select: { name: true, email: true } },
          _count: { select: { tasks: true } },
        },
      },
    },
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Internships</h1>
        <Link href="/student/internships" className="text-sm underline">Browse Open Internships</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {enrollments.map((en) => {
          const i = en.internship;
          const approved = en.status === "APPROVED";
          return (
            <div key={en.id} className="rounded-2xl border p-4 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">{i.title}</h3>
                  <StatusBadge status={en.status} />
                </div>
                <p className="text-sm text-gray-600 mt-1">{i.description}</p>
                <p className="text-sm mt-2">
                  {new Date(i.startDate).toLocaleDateString()} – {new Date(i.endDate).toLocaleDateString()}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Manager: {i.manager.name ?? i.manager.email}
                </p>
                <p className="text-xs text-gray-500 mt-1">Tasks: {i._count.tasks}</p>
              </div>

              <div className="mt-4 flex gap-2">
                {approved ? (
                  <Link
                    href={`/student/internships/${i.id}/tasks`}
                    className="px-3 py-1 rounded text-sm text-white bg-blue-600 hover:bg-blue-700"
                  >
                    View Tasks
                  </Link>
                ) : en.status === "PENDING" ? (
                  <span className="text-xs text-gray-600">Waiting for manager approval</span>
                ) : (
                  <span className="text-xs text-gray-600">Application rejected</span>
                )}
              </div>
            </div>
          );
        })}

        {enrollments.length === 0 && (
          <p className="text-gray-600">You haven’t applied to any internships yet.</p>
        )}
      </div>
    </div>
  );
}
