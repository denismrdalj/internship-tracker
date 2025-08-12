import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ReportsTable from "./ReportsTable";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function TaskReportsPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") return null;
  const managerId = (session.user as any).id;

  const task = await prisma.task.findFirst({
    where: { id: params.id, project: { internship: { managerId } } },
    include: {
      project: {
        select: {
          id: true,
          title: true,
          internship: { select: { id: true, title: true } },
        },
      },
    },
  });
  if (!task) {
    return <div className="p-6">Task not found.</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Reports — {task.title}</h1>
        <Link href={`/manager/internships/${task.project.id}/tasks`} className="text-sm underline">
          Back to tasks
        </Link>
      </div>

      <ReportsTable taskId={task.id} />
    </div>
  );
}
