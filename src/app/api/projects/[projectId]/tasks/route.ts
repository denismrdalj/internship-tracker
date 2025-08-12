// src/app/api/projects/[projectId]/tasks/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";

const prisma = new PrismaClient();
const Schema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  dueAt: z.string().datetime(),
  assigneeIds: z.array(z.string()).optional(),
  assignAllApproved: z.boolean().optional(),
});

export async function POST(req: Request, ctx: { params: Promise<{ projectId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { projectId } = await ctx.params;
  // verify this manager owns the parent internship of the project
  const project = await prisma.project.findFirst({
    where: { id: projectId, internship: { managerId: (session.user as any).id } },
    select: { id: true },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { title, description, dueAt, assigneeIds = [], assignAllApproved } = parsed.data;

  let finalAssignees = assigneeIds;
  if (assignAllApproved) {
    const approved = await prisma.projectAssignment.findMany({
      where: { projectId, status: "APPROVED" }, select: { studentId: true },
    });
    finalAssignees = Array.from(new Set([...finalAssignees, ...approved.map(a => a.studentId)]));
  }

  const task = await prisma.task.create({
    data: {
      title, description, dueAt: new Date(dueAt),
      projectId,
      createdById: (session.user as any).id,
      assignees: { create: finalAssignees.map(id => ({ studentId: id })) },
    },
  });

  return NextResponse.json(task, { status: 201 });
}

// src/app/api/projects/[projectId]/tasks/route.ts (add GET)
export async function GET(req: Request, ctx: { params: Promise<{ projectId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "STUDENT")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { projectId } = await ctx.params;
  const studentId = (session.user as any).id;
  const url = new URL(req.url);
  const activeOnly = url.searchParams.get("active") === "1";
  const now = new Date();

  // ensure approved assignment
  const approved = await prisma.projectAssignment.findFirst({
    where: { projectId, studentId, status: "APPROVED" }, select: { id: true }
  });
  if (!approved) return NextResponse.json({ error: "Not assigned" }, { status: 403 });

  const tasks = await prisma.task.findMany({
    where: { projectId, ...(activeOnly ? { dueAt: { gte: now } } : {}) },
    orderBy: { dueAt: "asc" },
    include: {
      submissions: { where: { studentId }, take: 1, select: { id: true, status: true, progress: true, updatedAt: true } }
    },
  });

  return NextResponse.json(tasks);
}
