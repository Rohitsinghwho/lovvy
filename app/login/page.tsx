// Sign-in page. If already signed in, go straight to the dashboard.

import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/auth/LoginForm";

// Reads auth cookies, so it's per-request dynamic.
export const instant = false;

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-16">
      <Link
        href="/"
        className="mb-8 text-center text-xl font-bold tracking-tight"
      >
        Lovvy
      </Link>
      <h1 className="text-center text-2xl font-semibold tracking-tight">
        Sign in
      </h1>
      <p className="mb-6 mt-1 text-center text-sm text-zinc-500 dark:text-zinc-400">
        to save and share your cards
      </p>
      <LoginForm />
    </main>
  );
}
