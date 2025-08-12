import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; // your v4 authOptions

const prisma = new PrismaClient();

const Schema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  startDate: z.string().datetime(), // ISO date string
  endDate: z.string().datetime(),   // ISO date string
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { title, description, startDate, endDate } = parsed.data;

  const internship = await prisma.internship.create({
    data: {
      title,
      description,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      managerId: (session.user as any).id,
    },
  });

  return NextResponse.json(internship, { status: 201 });
}
