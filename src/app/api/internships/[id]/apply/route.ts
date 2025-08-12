import { NextResponse } from "next/server";
import { PrismaClient, EnrollmentStatus } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const prisma = new PrismaClient();

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "STUDENT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const studentId = (session.user as any).id;

  const internship = await prisma.internship.findUnique({ where: { id: params.id } });
  if (!internship) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!internship.isOpen) return NextResponse.json({ error: "Applications are locked" }, { status: 400 });

  const enrollment = await prisma.internshipEnrollment.upsert({
    where: { internshipId_studentId: { internshipId: params.id, studentId } },
    update: { status: EnrollmentStatus.PENDING },            // re-apply → back to pending
    create: { internshipId: params.id, studentId, status: EnrollmentStatus.PENDING },
  });

  return NextResponse.json(enrollment, { status: 201 });
}
