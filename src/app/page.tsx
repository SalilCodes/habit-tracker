import { redirect } from "next/navigation";

export default function Home() {
  // Simple redirect to dashboard.
  // The dashboard checks for active session and kicks back to /login if needed.
  redirect("/dashboard");
}
