import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SubmitTaskForm from "./SubmitTaskForm";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function StudentTaskPage({ params }: { params: { taskId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "STUDENT") return null;

  const studentId = (session.user as any).id;
  const taskId = params.taskId;

  // Fetch task + internship + ensure student is APPROVED
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      internship: true,
      submissions: { where: { studentId }, take: 1 }, // existing submission (if any)
    },
  });
  if (!task) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold mb-2">Task not found</h1>
        <Link href="/student/internships" className="underline text-sm">Back</Link>
      </div>
    );
  }

  const approved = await prisma.internshipEnrollment.findFirst({
    where: { internshipId: task.internshipId, studentId, status: "APPROVED" },
  });
  if (!approved) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold mb-2">Access denied</h1>
        <p className="text-gray-600">You’re not approved for this internship.</p>
        <Link href={`/student/internships/${task.internshipId}/tasks`} className="underline text-sm">Back to tasks</Link>
      </div>
    );
  }

  const existing = task.submissions[0];

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{task.title}</h1>
        <Link href={`/student/internships/${task.internshipId}/tasks`} className="text-sm underline">
          Back to tasks
        </Link>
      </div>

      <div className="rounded-2xl border p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Description</h2>
          <span className="text-sm">Due {new Date(task.dueAt).toLocaleString()}</span>
        </div>
        <p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">{task.description}</p>
      </div>

      <SubmitTaskForm
        taskId={task.id}
        defaultWorkDone={existing?.workDone ?? ""}
        defaultProblems={existing?.problems ?? ""}
        defaultProgress={(existing?.progress as any) ?? "IN_PROGRESS"}
        lastSubmittedAt={existing?.updatedAt?.toString()}
        reviewStatus={existing?.status}
      />
    </div>
  );
}
