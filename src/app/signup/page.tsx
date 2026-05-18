"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import toast from "react-hot-toast";

type OrganizationResponse = {
  message?: string;
  organization?: {
    id: string;
    name: string;
  };
};

type SignupResponse = {
  message?: string;
};

type SignupErrors = {
  organizationName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

function validateSignupForm(values: {
  organizationName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): SignupErrors {
  const errors: SignupErrors = {};

  if (!values.organizationName.trim()) {
    errors.organizationName = "Organization name is required.";
  } else if (values.organizationName.trim().length < 2) {
    errors.organizationName = "Organization name is too short.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^\S+@\S+\.\S+$/.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = "Use at least one letter and one number.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export default function SignupPage() {
  const router = useRouter();
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<SignupErrors>({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const validationErrors = validateSignupForm({
      organizationName,
      email,
      password,
      confirmPassword,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsLoading(true);

    try {
      const organizationResponse = await fetch("/api/organizations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: organizationName }),
      });

      const organizationData =
        (await organizationResponse.json()) as OrganizationResponse;

      if (!organizationResponse.ok || !organizationData.organization) {
        const message =
          organizationData.message ??
          "Unable to create organization. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      const signupResponse = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          confirmPassword,
          organizationId: organizationData.organization.id,
        }),
      });

      const signupData = (await signupResponse.json()) as SignupResponse;

      if (!signupResponse.ok) {
        const message = signupData.message ?? "Unable to create account.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Account created. Please sign in.");
      router.push("/login");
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
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1fr_480px] lg:gap-12">
        <section className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
            StockFlow MVP
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight lg:text-5xl">
            Create your inventory workspace in minutes.
          </h1>
          <p className="mt-5 text-lg leading-8 text-zinc-600">
            Start with an organization, add the first owner account, and keep
            every future product tied to the right tenant.
          </p>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div>
            <h2 className="text-2xl font-semibold">Create account</h2>
            <p className="mt-2 text-sm text-zinc-600">
              This creates an organization first, then your user account.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label
                className="text-sm font-medium text-zinc-800"
                htmlFor="organizationName"
              >
                Organization name
              </label>
              <input
                className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                id="organizationName"
                name="organizationName"
                type="text"
                autoComplete="organization"
                autoFocus
                value={organizationName}
                disabled={isLoading}
                onChange={(event) => setOrganizationName(event.target.value)}
              />
              {errors.organizationName ? (
                <p className="mt-2 text-sm text-red-600">
                  {errors.organizationName}
                </p>
              ) : null}
            </div>

            <div>
              <label className="text-sm font-medium text-zinc-800" htmlFor="email">
                Email
              </label>
              <input
                className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                disabled={isLoading}
                onChange={(event) => setEmail(event.target.value)}
              />
              {errors.email ? (
                <p className="mt-2 text-sm text-red-600">{errors.email}</p>
              ) : null}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  className="text-sm font-medium text-zinc-800"
                  htmlFor="password"
                >
                  Password
                </label>
                <input
                  className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  disabled={isLoading}
                  onChange={(event) => setPassword(event.target.value)}
                />
                {errors.password ? (
                  <p className="mt-2 text-sm text-red-600">{errors.password}</p>
                ) : null}
              </div>

              <div>
                <label
                  className="text-sm font-medium text-zinc-800"
                  htmlFor="confirmPassword"
                >
                  Confirm password
                </label>
                <input
                  className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  disabled={isLoading}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
                {errors.confirmPassword ? (
                  <p className="mt-2 text-sm text-red-600">
                    {errors.confirmPassword}
                  </p>
                ) : null}
              </div>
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
              {isLoading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-600">
            Already have an account?{" "}
            <Link className="font-semibold text-teal-700" href="/login">
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
