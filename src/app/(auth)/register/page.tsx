"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const form = e.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }), // role defaults to STUDENT on the server
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErr(data?.error ?? "Registration failed");
      return;
    }

    // Option A: auto sign-in after register
    const login = await signIn("credentials", {
      redirect: false,
      email,
      password,
      callbackUrl: "/dashboard",
    });

    if (!login?.error) router.push("/dashboard");
    else router.push("/login"); // fallback
  }

  return (
    <div className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-semibold mb-4">Create your account</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input name="name" type="text" placeholder="Full name" className="w-full border rounded px-3 py-2" required />
        <input name="email" type="email" placeholder="you@example.com" className="w-full border rounded px-3 py-2" required />
        <input name="password" type="password" placeholder="min 6 characters" className="w-full border rounded px-3 py-2" required />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button disabled={loading} className="w-full rounded bg-black text-white py-2">
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>
      <p className="text-sm mt-3">
        Already have an account? <a href="/login" className="underline">Sign in</a>
      </p>
    </div>
  );
}
