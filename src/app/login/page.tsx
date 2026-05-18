"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import toast from "react-hot-toast";

import { setAuthSession } from "@/lib/client-auth";

type LoginResponse = {
  message?: string;
  token?: string;
  user?: {
    id: string;
    email: string;
    organizationId: string;
  };
};

type LoginErrors = {
  email?: string;
  password?: string;
};

function validateLoginForm(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {};

  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  return errors;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateLoginForm(email, password);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = (await response.json()) as LoginResponse;

      if (!response.ok || !data.token || !data.user) {
        const message = data.message ?? "Unable to log in. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      setAuthSession(data.token, data.user);
      toast.success("Login successful.");

      router.push("/dashboard");
    } catch {
      const message = "Unable to reach the server. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-950 sm:px-6 lg:py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1fr_440px] lg:gap-12">
        <section className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
            StockFlow MVP
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight lg:text-5xl">
            Sign in to manage inventory with tenant-aware controls.
          </h1>
          <p className="mt-5 text-lg leading-8 text-zinc-600">
            Access your organization workspace, keep product data scoped, and
            continue building the inventory workflow.
          </p>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div>
            <h2 className="text-2xl font-semibold">Welcome back</h2>
            <p className="mt-2 text-sm text-zinc-600">
              Enter your account credentials to continue.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="text-sm font-medium text-zinc-800" htmlFor="email">
                Email
              </label>
              <input
                className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-zinc-100"
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                autoFocus
                value={email}
                disabled={isLoading}
                onChange={(event) => setEmail(event.target.value)}
              />
              {errors.email ? (
                <p className="mt-2 text-sm text-red-600">{errors.email}</p>
              ) : null}
            </div>

            <div>
              <label
                className="text-sm font-medium text-zinc-800"
                htmlFor="password"
              >
                Password
              </label>
              <input
                className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-zinc-100"
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                disabled={isLoading}
                onChange={(event) => setPassword(event.target.value)}
              />
              {errors.password ? (
                <p className="mt-2 text-sm text-red-600">{errors.password}</p>
              ) : null}
            </div>

            {formError ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {formError}
              </div>
            ) : null}

            <button
              className="flex h-11 w-full items-center justify-center rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-600">
            Need an account?{" "}
            <Link className="font-semibold text-teal-700" href="/signup">
              Create one
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
