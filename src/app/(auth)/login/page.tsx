"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";


export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/dashboard";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    setLoading(true);
    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
      callbackUrl,
    });
    setLoading(false);

    if (!res?.error) router.push(callbackUrl);
    else alert("Invalid email or password");
  }

  return (
    <div className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-semibold mb-4">Sign in</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input name="email" type="email" placeholder="you@example.com" className="w-full border rounded px-3 py-2" required />
        <input name="password" type="password" placeholder="••••••••" className="w-full border rounded px-3 py-2" required />
        <button disabled={loading} className="w-full rounded bg-black text-white py-2">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="text-sm mt-3">
        Don't have an account? <a href="/register" className="underline">Register</a>
      </p>
    </div>
  );
}
