import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import StudentActiveTasks from "./StudentActiveTasks";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      {role === "MANAGER" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Link href="/manager/internships" className="rounded-2xl p-5 border shadow">Internships</Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-2">
            <Link href="/student/internships" className="rounded-2xl p-5 border shadow">Browse Internships</Link>
            <Link href="/student/internships/mine" className="rounded-2xl p-5 border shadow">My Internships</Link>
          </div>

          {/* Active tasks widget */}
          <StudentActiveTasks />
        </div>
      )}
    </div>
  );
}
