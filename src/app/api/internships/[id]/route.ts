import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const prisma = new PrismaClient();

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { isOpen } = await req.json().catch(() => ({})) as { isOpen?: boolean };
  if (typeof isOpen !== "boolean") {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  // only the owner manager can toggle
  const internship = await prisma.internship.findFirst({
    where: { id: params.id, managerId: (session.user as any).id },
  });
  if (!internship) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await prisma.internship.update({
    where: { id: params.id },
    data: { isOpen },
  });

  return NextResponse.json(updated);
}
