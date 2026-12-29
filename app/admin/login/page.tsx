import { signIn } from "@/app/admin/actions";

export default async function AdminLogin({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center bg-navy px-4">
      <form action={signIn} className="w-full max-w-md rounded-[18px] bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">VAM Admin</p>
        <h1 className="mt-3 text-3xl font-semibold">Administrator sign in</h1>
        {params.error === "permission" ? (
          <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            This account does not have administrator access.
          </p>
        ) : params.error === "too-many" ? (
          <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            Too many sign-in attempts. Wait 15 minutes before trying again.
          </p>
        ) : params.error ? (
          <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            Sign-in failed. Check your credentials.
          </p>
        ) : null}
        <label className="mt-8 grid gap-2 text-sm font-medium">Email<input required type="email" name="email" className="rounded-lg border border-border px-4 py-3 text-base" /></label>
        <label className="mt-5 grid gap-2 text-sm font-medium">Password<input required type="password" name="password" className="rounded-lg border border-border px-4 py-3 text-base" /></label>
        <button type="submit" className="mt-6 h-[50px] w-full rounded-[12px] bg-blue font-semibold text-white">Sign in</button>
      </form>
    </main>
  );
}
