import { auth } from "@/auth";

export async function requireRole(role: "STUDENT" | "MANAGER" | "ADMIN") {
  const session = await auth();
  if (!session || (session.user as any).role !== role) {
    throw new Error("Forbidden");
  }
  return session;
}
