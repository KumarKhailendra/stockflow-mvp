import Link from "next/link";

export function ErrorAlert({ message }: { message: string }) {
  if (!message) {
    return null;
  }

  return (
    <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {message}
    </div>
  );
}

export function LoadingPanel({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="h-3 w-40 animate-pulse rounded bg-zinc-200" />
      <p className="mt-4 text-sm text-zinc-600">{message}</p>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="h-3 w-28 animate-pulse rounded bg-zinc-200" />
      <div className="mt-4 h-8 w-20 animate-pulse rounded bg-zinc-200" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
      <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-3">
        <div className="h-3 w-40 animate-pulse rounded bg-zinc-200" />
      </div>
      <div className="divide-y divide-zinc-100">
        {Array.from({ length: rows }).map((_, index) => (
          <div className="grid grid-cols-6 gap-4 px-4 py-4" key={index}>
            <div className="col-span-2 h-4 animate-pulse rounded bg-zinc-200" />
            <div className="h-4 animate-pulse rounded bg-zinc-200" />
            <div className="h-4 animate-pulse rounded bg-zinc-200" />
            <div className="h-4 animate-pulse rounded bg-zinc-200" />
            <div className="h-4 animate-pulse rounded bg-zinc-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="h-16 animate-pulse rounded bg-zinc-100" />
        <div className="h-16 animate-pulse rounded bg-zinc-100" />
      </div>
      <div className="mt-5 h-28 animate-pulse rounded bg-zinc-100" />
      <div className="mt-5 grid gap-5 md:grid-cols-4">
        <div className="h-16 animate-pulse rounded bg-zinc-100" />
        <div className="h-16 animate-pulse rounded bg-zinc-100" />
        <div className="h-16 animate-pulse rounded bg-zinc-100" />
        <div className="h-16 animate-pulse rounded bg-zinc-100" />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="p-8 text-center">
      <h2 className="text-base font-semibold text-zinc-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-600">
        {description}
      </p>
      {actionHref && actionLabel ? (
        <Link
          className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800"
          href={actionHref}
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
