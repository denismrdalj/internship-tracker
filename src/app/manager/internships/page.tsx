import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import CreateInternshipForm from "./CreateInternshipForm";
import Link from "next/link";
import ToggleLockButton from "./ToggleLockButton";

const prisma = new PrismaClient();

export default async function ManagerInternshipsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") return null;

  const managerId = (session.user as any).id;

  const internships = await prisma.internship.findMany({
    where: { managerId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">My Internships</h1>

    
      <CreateInternshipForm />

      <div className="grid gap-4 md:grid-cols-2">
        {internships.map((i) => (
          <div
            key={i.id}
            className="rounded-2xl border p-4 shadow-sm flex flex-col justify-between"
          >
            <div>
              <h3 className="font-semibold text-lg">{i.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{i.description}</p>
              <p className="text-sm mt-2">
                {new Date(i.startDate).toLocaleDateString()} –{" "}
                {new Date(i.endDate).toLocaleDateString()}
              </p>
            </div>

            <div className="mt-3 flex items-center gap-3">
            <ToggleLockButton internshipId={i.id} initialIsOpen={i.isOpen} />
            <Link href={`/manager/internships/${i.id}/tasks`} className="inline-block rounded bg-black text-white px-3 py-1 text-sm">
                Manage Tasks
            </Link>
            <Link href={`/manager/internships/${i.id}/applicants`} className="inline-block rounded border px-3 py-1 text-sm">
              Applicants
            </Link>
            </div>
          </div>
        ))}
        {internships.length === 0 && (
          <p className="text-gray-600">No internships yet.</p>
        )}
      </div>
    </div>
  );
}
