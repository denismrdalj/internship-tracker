import { NextResponse } from "next/server";
import { PrismaClient, Status, Progress } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";

const prisma = new PrismaClient();

const SubmitSchema = z.object({
  taskId: z.string(),
  workDone: z.string().min(1),
  problems: z.string().optional(),
  progress: z.enum(["DONE", "STUCK", "IN_PROGRESS"]),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "STUDENT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const studentId = (session.user as any).id;

  const body = await req.json();
  const parsed = SubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { taskId, workDone, problems, progress } = parsed.data;

  // Fetch task + internship to ensure approved enrollment
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: { id: true, internshipId: true, dueAt: true },
  });
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });

  const approved = await prisma.internshipEnrollment.findFirst({
    where: { internshipId: task.internshipId, studentId, status: "APPROVED" },
  });
  if (!approved) return NextResponse.json({ error: "Not enrolled" }, { status: 403 });

  const submission = await prisma.submission.upsert({
    where: { taskId_studentId: { taskId, studentId } },
    update: {
      workDone,
      problems: problems ?? null,
      progress: progress as Progress,
      status: Status.SUBMITTED, // student is submitting a report now
    },
    create: {
      taskId,
      studentId,
      workDone,
      problems: problems ?? null,
      progress: progress as Progress,
      status: Status.SUBMITTED,
    },
    select: { id: true, status: true, progress: true, updatedAt: true },
  });

  return NextResponse.json(submission, { status: 201 });
}
