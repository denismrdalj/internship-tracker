import { NextResponse } from "next/server";
import { PrismaClient, Status } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";

const prisma = new PrismaClient();

const Body = z.object({
  studentId: z.string(),
  status: z.enum(["APPROVED", "REJECTED"]),
  feedback: z.string().optional(),
});

// POST /api/tasks/:id/review
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await ctx.params;

  const parsed = Body.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { studentId, status, feedback } = parsed.data;

  // Verify manager owns the task
  const task = await prisma.task.findFirst({
    where: { id, internship: { managerId: (session.user as any).id } },
    select: { id: true },
  });
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await prisma.submission.update({
    where: { taskId_studentId: { taskId: id, studentId } },
    data: { status: status as Status, feedback: feedback ?? null },
    select: { id: true, status: true, feedback: true, updatedAt: true },
  });

  return NextResponse.json(updated);
}
