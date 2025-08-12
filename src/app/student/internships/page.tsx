import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import AvailableInternships from "./AvailableInternships";

export default async function StudentInternshipsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "STUDENT") return null;

  // Render a client component that fetches and applies
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Available Internships</h1>
      <AvailableInternships />
    </div>
  );
}
