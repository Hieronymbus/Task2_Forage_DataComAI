import { getCurrentUser } from "@/lib/auth";
import { Dashboard } from "@/components/Dashboard";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <Dashboard initialUser={user} />;
}
