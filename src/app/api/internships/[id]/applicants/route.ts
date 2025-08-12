import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const prisma = new PrismaClient();

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await ctx.params;

  const internship = await prisma.internship.findFirst({
    where: { id, managerId: (session.user as any).id },
  });
  if (!internship) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const applicants = await prisma.internshipEnrollment.findMany({
    where: { internshipId: id },
  orderBy: [{ status: "asc" }, { createdAt: "desc" }], 
    include: { student: { select: { id: true, name: true, email: true } } },
  });

  return NextResponse.json(applicants);
}
