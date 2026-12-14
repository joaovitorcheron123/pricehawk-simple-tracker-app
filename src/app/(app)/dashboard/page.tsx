import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

export const instant = false;

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="flex flex-1 flex-col items-center gap-8 bg-zinc-50 p-12 font-sans dark:bg-black">
      <div className="flex w-full max-w-3xl items-center justify-between">
        <h1 className="text-2xl font-semibold">PriceHawk</h1>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button className="rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700">
            Sign out ({session.user.email})
          </button>
        </form>
      </div>

      <section className="flex w-full max-w-3xl flex-col gap-4 rounded-lg border border-dashed border-zinc-300 p-8 dark:border-zinc-700">
        <h2 className="text-lg font-medium">No saved searches yet</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Saved searches and price tracking land in the next milestone (manual-entry MVP).
          The scaffold is wired: auth, Postgres schema, and migrations are live.
        </p>
        <Link href="/" className="text-sm underline">
          ← Home
        </Link>
      </section>
    </main>
  );
}
