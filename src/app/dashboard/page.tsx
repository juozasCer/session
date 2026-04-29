import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { VerifyTable } from "./verify-table";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/");

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <VerifyTable rscMicroseconds={session.verifyTimeµs} />
      </div>
    </main>
  );
}