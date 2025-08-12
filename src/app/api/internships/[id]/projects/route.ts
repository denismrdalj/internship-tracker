// src/app/api/internships/[id]/projects/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { z } from "zod";

const prisma = new PrismaClient();
const Schema = z.object({ title: z.string().min(1), description: z.string().min(1) });

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id: internshipId } = await ctx.params;
  // ensure manager owns internship
  const owns = await prisma.internship.findFirst({
    where: { id: internshipId, managerId: (session.user as any).id }, select: { id: true }
  });
  if (!owns) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json(); const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const project = await prisma.project.create({
    data: { ...parsed.data, internshipId }
  });

  return NextResponse.json(project, { status: 201 });
}
