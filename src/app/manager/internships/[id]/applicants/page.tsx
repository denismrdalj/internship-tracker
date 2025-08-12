import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ApplicantsList from "./ApplicantsList";

export default async function ApplicantsPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "MANAGER") return null;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Applicants</h1>
      <ApplicantsList internshipId={params.id} />
    </div>
  );
}
