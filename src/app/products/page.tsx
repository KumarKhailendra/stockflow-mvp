"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import AppShell from "@/components/AppShell";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import { EmptyState, ErrorAlert, TableSkeleton } from "@/components/UiState";
import { authHeaders, clearAuthSession, getStoredToken } from "@/lib/client-auth";

type Product = {
  id: string;
  name: string;
  sku: string;
  description: string;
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

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [defaultLowStockThreshold, setDefaultLowStockThreshold] = useState(5);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return products;
    }

    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query),
    );
  }, [products, search]);

  useEffect(() => {
    async function fetchProducts() {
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
          setError(data.message ?? "Unable to load products.");
          toast.error(data.message ?? "Unable to load products.");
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

    void fetchProducts();
  }, [router]);

  async function handleDelete() {
    if (!deleteTarget) {
      return;
    }

    const token = getStoredToken();

    if (!token) {
      router.push("/login");
      return;
    }

    setDeletingId(deleteTarget.id);
    setError("");

    try {
      const response = await fetch(`/api/products/${deleteTarget.id}`, {
        method: "DELETE",
        headers: authHeaders(token),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setError(data.message ?? "Unable to delete product.");
        toast.error(data.message ?? "Unable to delete product.");
        return;
      }

      setProducts((current) =>
        current.filter((product) => product.id !== deleteTarget.id),
      );
      toast.success("Product deleted.");
      setDeleteTarget(null);
    } catch {
      setError("Unable to reach the server.");
      toast.error("Unable to reach the server.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
              Inventory
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Products</h1>
            <p className="mt-2 text-sm text-zinc-600">
              Manage products for your organization workspace.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <input
              className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 sm:w-72"
              placeholder="Search products by name or SKU"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Link
              className="flex h-11 items-center justify-center rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800"
              href="/products/new"
            >
              New product
            </Link>
          </div>
        </header>

        {error ? <div className="mb-4"><ErrorAlert message={error} /></div> : null}

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
          {isLoading ? (
            <TableSkeleton />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              actionHref={products.length === 0 ? "/products/new" : undefined}
              actionLabel={products.length === 0 ? "Create product" : undefined}
              description={
                products.length === 0
                  ? "Create your first product to start tracking inventory."
                  : "No product name or SKU matches your search."
              }
              title={products.length === 0 ? "No products yet" : "No matches found"}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Product</th>
                    <th className="px-4 py-3 font-semibold">SKU</th>
                    <th className="px-4 py-3 font-semibold">Qty</th>
                    <th className="px-4 py-3 font-semibold">Cost</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-4">
                        <div className="font-medium text-zinc-950">
                          {product.name}
                        </div>
                        <div className="mt-1 max-w-md truncate text-xs text-zinc-500">
                          {product.description || "No description"}
                        </div>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs">{product.sku}</td>
                      <td className="px-4 py-4">{product.quantity}</td>
                      <td className="px-4 py-4">${product.costPrice.toFixed(2)}</td>
                      <td className="px-4 py-4">
                        ${product.sellingPrice.toFixed(2)}
                      </td>
                      <td className="px-4 py-4">
                        <StockStatusBadge
                          defaultLowStockThreshold={defaultLowStockThreshold}
                          product={product}
                        />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            className="rounded-md border border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100"
                            href={`/products/edit/${product.id}`}
                          >
                            Edit
                          </Link>
                          <button
                            className="rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                            type="button"
                            disabled={deletingId === product.id}
                            onClick={() => setDeleteTarget(product)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      {deleteTarget ? (
        <DeleteConfirmationModal
          isDeleting={deletingId === deleteTarget.id}
          productName={deleteTarget.name}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDelete()}
        />
      ) : null}
    </AppShell>
  );
}

function getEffectiveThreshold(
  product: Product,
  defaultLowStockThreshold: number,
) {
  return product.lowStockThreshold ?? defaultLowStockThreshold;
}

function StockStatusBadge({
  product,
  defaultLowStockThreshold,
}: {
  product: Product;
  defaultLowStockThreshold: number;
}) {
  const effectiveThreshold = getEffectiveThreshold(
    product,
    defaultLowStockThreshold,
  );

  if (product.quantity === 0) {
    return (
      <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-200">
        Out of stock
      </span>
    );
  }

  if (product.quantity <= effectiveThreshold) {
    return (
      <span className="inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-200">
        Low stock
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
      Healthy
    </span>
  );
}
