import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { auth } from "@/auth";

const prisma = new PrismaClient();

const TaskInput = z.object({
  internshipId: z.string(),
  title: z.string().min(1),
  description: z.string().min(1),
  dueAt: z.string().datetime(),
  assigneeIds: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session || (session.user as any).role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = TaskInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { internshipId, title, description, dueAt, assigneeIds = [] } = parsed.data;

  const task = await prisma.task.create({
    data: {
      title,
      description,
      dueAt: new Date(dueAt),
      internshipId,
      createdById: (session.user as any).id,
      assignees: { create: assigneeIds.map((sid) => ({ studentId: sid })) },
    },
  });

  return NextResponse.json(task);
}
