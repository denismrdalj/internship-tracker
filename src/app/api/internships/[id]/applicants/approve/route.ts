import { NextResponse } from "next/server";
import { PrismaClient, EnrollmentStatus } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const prisma = new PrismaClient();

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await ctx.params; 
  const { studentId, action } = await req.json().catch(() => ({})) as {
    studentId?: string; action?: "APPROVE" | "REJECT";
  };
  if (!studentId || !action) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const internship = await prisma.internship.findFirst({
    where: { id, managerId: (session.user as any).id },
  });
  if (!internship) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const status = action === "APPROVE" ? EnrollmentStatus.APPROVED : EnrollmentStatus.REJECTED;

  const updated = await prisma.internshipEnrollment.update({
    where: { internshipId_studentId: { internshipId: id, studentId } },
    data: { status },
  });

  if (status === EnrollmentStatus.APPROVED) {
    const tasks = await prisma.task.findMany({ where: { internshipId: id }, select: { id: true } });
    await prisma.$transaction(tasks.map(t =>
      prisma.taskAssignee.upsert({
        where: { taskId_studentId: { taskId: t.id, studentId } },
        update: {},
        create: { taskId: t.id, studentId },
      })
    ));
  }

  return NextResponse.json(updated);
}
