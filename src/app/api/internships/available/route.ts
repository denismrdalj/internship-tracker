import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const prisma = new PrismaClient();

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "STUDENT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const studentId = (session.user as any).id;

  const internships = await prisma.internship.findMany({
    where: { isOpen: true }, // or keep your endDate logic if you prefer
    orderBy: { createdAt: "desc" },
    include: {
      // include THIS student's enrollment (if any) with status
      enrollments: {
        where: { studentId },
        select: { id: true, status: true },
      },
      manager: { select: { name: true, email: true } },
    },
  });

  return NextResponse.json(internships);
}
