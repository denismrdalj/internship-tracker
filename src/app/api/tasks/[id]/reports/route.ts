import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const prisma = new PrismaClient();

// GET /api/tasks/:id/reports
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await ctx.params; // await params on Next 13/14

  // Ensure this task belongs to the signed-in manager
  const task = await prisma.task.findFirst({
    where: { id, internship: { managerId: (session.user as any).id } },
    select: { id: true },
  });
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const submissions = await prisma.submission.findMany({
    where: { taskId: id },
    orderBy: { updatedAt: "desc" },
    include: {
      student: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(submissions);
}
