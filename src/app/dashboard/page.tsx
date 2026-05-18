"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import AppShell from "@/components/AppShell";
import {
  EmptyState,
  ErrorAlert,
  StatCardSkeleton,
  TableSkeleton,
} from "@/components/UiState";
import { authHeaders, clearAuthSession, getStoredToken } from "@/lib/client-auth";

type Product = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  lowStockThreshold?: number;
};

type ProductsResponse = {
  message?: string;
  products?: Product[];
};

type SettingsResponse = {
  message?: string;
  settings?: {
    defaultLowStockThreshold: number;
  };
};

export default function DashboardPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [defaultLowStockThreshold, setDefaultLowStockThreshold] = useState(5);

  const lowStockProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.quantity <=
          (product.lowStockThreshold ?? defaultLowStockThreshold),
      ),
    [defaultLowStockThreshold, products],
  );

  const totalInventoryQuantity = useMemo(
    () => products.reduce((total, product) => total + product.quantity, 0),
    [products],
  );

  useEffect(() => {
    async function fetchDashboardData() {
      const token = getStoredToken();

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const [productsResponse, settingsResponse] = await Promise.all([
          fetch("/api/products", {
            headers: authHeaders(token),
          }),
          fetch("/api/settings", {
            headers: authHeaders(token),
          }),
        ]);

        const response = productsResponse;
        const data = (await response.json()) as ProductsResponse;
        const settingsData =
          (await settingsResponse.json()) as SettingsResponse;

        if (response.status === 401 || settingsResponse.status === 401) {
          clearAuthSession();
          router.push("/login");
          return;
        }

        if (!response.ok || !data.products) {
          setError(data.message ?? "Unable to load dashboard data.");
          toast.error(data.message ?? "Unable to load dashboard data.");
          return;
        }

        if (settingsResponse.ok && settingsData.settings) {
          setDefaultLowStockThreshold(
            settingsData.settings.defaultLowStockThreshold,
          );
        }

        setProducts(data.products);
      } catch {
        setError("Unable to reach the server.");
        toast.error("Unable to reach the server.");
      } finally {
        setIsLoading(false);
      }
    }

    void fetchDashboardData();
  }, [router]);

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
              Dashboard
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Inventory overview</h1>
            <p className="mt-2 text-sm text-zinc-600">
              A focused snapshot of product count, inventory quantity, and low
              stock items.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              className="flex h-11 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
              href="/products"
            >
              View products
            </Link>
            <Link
              className="flex h-11 items-center justify-center rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800"
              href="/products/new"
            >
              New product
            </Link>
          </div>
        </header>

        {error ? <div className="mb-4"><ErrorAlert message={error} /></div> : null}

        {isLoading ? (
          <div className="space-y-6">
            <section className="grid gap-4 md:grid-cols-3">
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </section>
            <TableSkeleton rows={4} />
          </div>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-3">
              <StatCard
                label="Total products"
                value={products.length.toLocaleString()}
              />
              <StatCard
                label="Total inventory quantity"
                value={totalInventoryQuantity.toLocaleString()}
              />
              <StatCard
                label="Low stock products"
                tone={lowStockProducts.length > 0 ? "warning" : "default"}
                value={lowStockProducts.length.toLocaleString()}
              />
            </section>

            <section className="mt-6 grid gap-4 sm:grid-cols-2">
              <QuickAction
                description="Add a new item to your organization inventory."
                href="/products/new"
                label="Add Product"
                title="Create a product"
              />
              <QuickAction
                description="Search, edit, and manage your product catalog."
                href="/products"
                label="View Products"
                title="Manage inventory"
              />
            </section>

            <section className="mt-6 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
              <div className="border-b border-zinc-200 px-5 py-4">
                <h2 className="text-base font-semibold">Low stock products</h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Products where quantity is less than or equal to the low stock
                  threshold.
                </p>
              </div>

              {lowStockProducts.length === 0 ? (
                <EmptyState
                  description={
                    products.length === 0
                      ? "Create products to start tracking inventory health."
                      : "All tracked products are above their low stock threshold."
                  }
                  title={
                    products.length === 0
                      ? "No inventory yet"
                      : "No low stock products"
                  }
                  actionHref={products.length === 0 ? "/products/new" : undefined}
                  actionLabel={products.length === 0 ? "Create product" : undefined}
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Product</th>
                        <th className="px-4 py-3 font-semibold">SKU</th>
                        <th className="px-4 py-3 font-semibold">Quantity</th>
                        <th className="px-4 py-3 font-semibold">Threshold</th>
                        <th className="px-4 py-3 font-semibold">Selling price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {lowStockProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-zinc-50">
                          <td className="px-4 py-4 font-medium text-zinc-950">
                            {product.name}
                          </td>
                          <td className="px-4 py-4 font-mono text-xs">
                            {product.sku}
                          </td>
                          <td className="px-4 py-4 text-red-700">
                            {product.quantity}
                          </td>
                          <td className="px-4 py-4">
                            {product.lowStockThreshold ??
                              defaultLowStockThreshold}
                          </td>
                          <td className="px-4 py-4">
                            ${product.sellingPrice.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}

function QuickAction({
  title,
  description,
  href,
  label,
}: {
  title: string;
  description: string;
  href: string;
  label: string;
}) {
  return (
    <Link
      className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:bg-teal-50/40"
      href={href}
    >
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-zinc-600">{description}</p>
      <span className="mt-4 inline-flex text-sm font-semibold text-teal-700">
        {label}
      </span>
    </Link>
  );
}

function StatCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "warning";
}) {
  const toneClass =
    tone === "warning"
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-zinc-200 bg-white text-zinc-950";

  return (
    <div className={`rounded-lg border p-5 shadow-sm ${toneClass}`}>
      <p className="text-sm font-medium text-zinc-600">{label}</p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
    </div>
  );
}
