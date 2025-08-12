import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const prisma = new PrismaClient();

const CreateTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  dueAt: z.string().datetime(),
  assigneeIds: z.array(z.string()).optional(), // student user IDs
});

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // ensure the manager owns this internship
  const internship = await prisma.internship.findFirst({
    where: { id: params.id, managerId: (session.user as any).id },
  });
  if (!internship) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const tasks = await prisma.task.findMany({
    where: { internshipId: params.id },
    orderBy: { createdAt: "desc" },
    include: {
      assignees: { include: { student: { select: { id: true, name: true, email: true } } } },
      submissions: true,
    },
  });

  return NextResponse.json(tasks);
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // verify ownership
  const internship = await prisma.internship.findFirst({
    where: { id: params.id, managerId: (session.user as any).id },
  });
  if (!internship) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const json = await req.json();
  const parsed = CreateTaskSchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { title, description, dueAt, assigneeIds = [] } = parsed.data;

  const task = await prisma.task.create({
    data: {
      title,
      description,
      dueAt: new Date(dueAt),
      internshipId: internship.id,
      createdById: (session.user as any).id,
      assignees: {
        create: assigneeIds.map((sid) => ({ studentId: sid })),
      },
    },
  });

  return NextResponse.json(task, { status: 201 });
}
