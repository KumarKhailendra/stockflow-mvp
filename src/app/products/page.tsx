"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type Product = {
  id: string;
  name: string;
  sku: string;
  description: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  lowStockThreshold: number;
};

type ProductsResponse = {
  message?: string;
  products?: Product[];
};

function getToken(): string | null {
  return localStorage.getItem("stockflow_token");
}

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
      const token = getToken();

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch("/api/products", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = (await response.json()) as ProductsResponse;

        if (response.status === 401) {
          localStorage.removeItem("stockflow_token");
          router.push("/login");
          return;
        }

        if (!response.ok || !data.products) {
          setError(data.message ?? "Unable to load products.");
          return;
        }

        setProducts(data.products);
      } catch {
        setError("Unable to reach the server.");
      } finally {
        setIsLoading(false);
      }
    }

    void fetchProducts();
  }, [router]);

  async function handleDelete(productId: string) {
    const confirmed = window.confirm("Delete this product?");

    if (!confirmed) {
      return;
    }

    const token = getToken();

    if (!token) {
      router.push("/login");
      return;
    }

    setDeletingId(productId);
    setError("");

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setError(data.message ?? "Unable to delete product.");
        return;
      }

      setProducts((current) =>
        current.filter((product) => product.id !== productId),
      );
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-6 py-8 text-zinc-950">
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

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 sm:w-72"
              placeholder="Search name or SKU"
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

        {error ? (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
          {isLoading ? (
            <div className="p-8 text-sm text-zinc-600">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-8 text-sm text-zinc-600">
              No products found. Create your first product to start tracking
              inventory.
            </div>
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
                    <th className="px-4 py-3 font-semibold">Low stock</th>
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
                      <td className="px-4 py-4">{product.lowStockThreshold}</td>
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
                            onClick={() => void handleDelete(product.id)}
                          >
                            {deletingId === product.id ? "Deleting" : "Delete"}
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
    </main>
  );
}
