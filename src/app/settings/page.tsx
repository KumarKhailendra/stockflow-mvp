"use client";

import AppShell from "@/components/AppShell";
import { EmptyState } from "@/components/UiState";

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
            Settings
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Workspace settings</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Account and organization preferences will live here as the MVP grows.
          </p>
        </div>

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
          <EmptyState
            description="Settings are not configured yet. Your current workspace data and authentication still work normally."
            title="No settings available"
          />
        </section>
      </div>
    </AppShell>
  );
}
