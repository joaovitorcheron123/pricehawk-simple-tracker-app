import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/lib/auth";

async function AuthNav() {
  await connection();
  const session = await auth();

  if (session?.user) {
    return (
      <Link
        href="/dashboard"
        className="rounded bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-black"
      >
        Go to dashboard
      </Link>
    );
  }

  return (
    <div className="flex gap-3">
      <Link
        href="/login"
        className="rounded bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-black"
      >
        Sign in
      </Link>
      <Link
        href="/register"
        className="rounded border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700"
      >
        Register
      </Link>
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-zinc-50 p-16 font-sans dark:bg-black">
      <h1 className="text-3xl font-bold">PriceHawk</h1>
      <p className="max-w-md text-center text-sm text-zinc-600 dark:text-zinc-400">
        Track travel prices — flights, bus, train, packages — and compare them over time.
      </p>
      <Suspense fallback={<div className="h-9 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />}>
        <AuthNav />
      </Suspense>
    </main>
  );
}
