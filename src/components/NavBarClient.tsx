"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

function roleLabel(role?: string | null) {
  return role ? role.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : "";
}

export default function NavBarClient() {
  const { data: session, status } = useSession();
  const user = session?.user as { name?: string | null; email?: string | null; role?: string | null } | undefined;
  const displayName = user?.name || user?.email || "User";

  return (
    <nav className="bg-gray-900 text-white px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <Link href="/dashboard" className="font-semibold hover:underline">Dashboard</Link>
        {user?.role === "MANAGER" && (
          <Link href="/manager/internships" className="hover:underline">Internships</Link>
        )}
        {user?.role === "STUDENT" && (
          <>
            <Link href="/student/internships" className="hover:underline">Internships</Link>
            <Link href="/student/internships/mine" className="hover:underline">My Internships</Link>
          </>
        )}
      </div>

      <div className="flex items-center gap-4">
        {status === "authenticated" ? (
          <>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm">
                {(displayName?.[0] ?? "U").toUpperCase()}
              </div>
              <div className="leading-tight">
                <div className="text-sm font-medium">{displayName}</div>
                <div className="text-xs text-gray-300">{roleLabel(user?.role ?? undefined)}</div>
              </div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm"
            >
              Sign Out
            </button>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <Link href="/login" className="px-3 py-1 rounded bg-white text-gray-900 text-sm">Sign In</Link>
            <Link href="/register" className="text-sm underline">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
