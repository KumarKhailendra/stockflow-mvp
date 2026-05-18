"use client";

import { type FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";

import AppShell from "@/components/AppShell";
import { ErrorAlert, LoadingPanel } from "@/components/UiState";
import { authHeaders, clearAuthSession, getStoredToken } from "@/lib/client-auth";

type SettingsResponse = {
  message?: string;
  settings?: {
    organizationId: string;
    defaultLowStockThreshold: number;
  };
};

export default function SettingsPage() {
  const [defaultLowStockThreshold, setDefaultLowStockThreshold] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      const token = getStoredToken();

      if (!token) {
        window.location.href = "/login";
        return;
      }

      try {
        const response = await fetch("/api/settings", {
          headers: authHeaders(token),
        });
        const data = (await response.json()) as SettingsResponse;

        if (response.status === 401) {
          clearAuthSession();
          window.location.href = "/login";
          return;
        }

        if (!response.ok || !data.settings) {
          const message = data.message ?? "Unable to load settings.";
          setFormError(message);
          toast.error(message);
          return;
        }

        setDefaultLowStockThreshold(
          String(data.settings.defaultLowStockThreshold),
        );
      } catch {
        const message = "Unable to reach the server.";
        setFormError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchSettings();
  }, []);

  function validate() {
    const value = Number(defaultLowStockThreshold);

    if (!defaultLowStockThreshold.trim()) {
      return "Default low stock threshold is required.";
    }

    if (!Number.isInteger(value) || value < 1) {
      return "Enter a positive whole number.";
    }

    return "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const validationError = validate();
    setFieldError(validationError);

    if (validationError) {
      toast.error("Please fix the highlighted field.");
      return;
    }

    const token = getStoredToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          ...authHeaders(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          defaultLowStockThreshold: Number(defaultLowStockThreshold),
        }),
      });
      const data = (await response.json()) as SettingsResponse;

      if (response.status === 401) {
        clearAuthSession();
        window.location.href = "/login";
        return;
      }

      if (!response.ok || !data.settings) {
        const message = data.message ?? "Unable to update settings.";
        setFormError(message);
        toast.error(message);
        return;
      }

      setDefaultLowStockThreshold(
        String(data.settings.defaultLowStockThreshold),
      );
      toast.success("Settings saved.");
    } catch {
      const message = "Unable to reach the server.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
            Settings
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Inventory settings</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Configure defaults that apply across your organization workspace.
          </p>
        </div>

        {isLoading ? (
          <LoadingPanel message="Loading settings..." />
        ) : (
          <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
            <form className="max-w-xl" onSubmit={handleSubmit}>
              <label
                className="text-sm font-medium text-zinc-800"
                htmlFor="defaultLowStockThreshold"
              >
                Default low stock threshold
              </label>
              <input
                className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 disabled:bg-zinc-100"
                id="defaultLowStockThreshold"
                min={1}
                name="defaultLowStockThreshold"
                type="number"
                value={defaultLowStockThreshold}
                disabled={isSaving}
                onChange={(event) =>
                  setDefaultLowStockThreshold(event.target.value)
                }
              />
              {fieldError ? (
                <p className="mt-2 text-sm text-red-600">{fieldError}</p>
              ) : (
                <p className="mt-2 text-sm text-zinc-500">
                  Products without their own threshold use this value.
                </p>
              )}

              {formError ? (
                <div className="mt-5">
                  <ErrorAlert message={formError} />
                </div>
              ) : null}

              <button
                className="mt-6 flex h-11 min-w-32 items-center justify-center rounded-md bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
                type="submit"
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save settings"}
              </button>
            </form>
          </section>
        )}
      </div>
    </AppShell>
  );
}
