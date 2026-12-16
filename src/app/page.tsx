import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Dashboard } from "@/components/Dashboard";
import { isAuthenticatedSession, isAuthEnabled } from "@/lib/auth";

async function DashboardAuthGate() {
  const authenticated = await isAuthenticatedSession();
  if (!authenticated) {
    redirect("/login");
  }
  return <Dashboard authEnabled={isAuthEnabled()} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <DashboardAuthGate />
    </Suspense>
  );
}
