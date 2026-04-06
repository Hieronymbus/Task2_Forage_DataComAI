import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");
  return <LoginForm />;
}
