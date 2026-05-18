"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import ProductForm, {
  toProductPayload,
  type ProductFormValues,
} from "@/components/ProductForm";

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

type ProductResponse = {
  message?: string;
  product?: Product;
};

function toFormValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    sku: product.sku,
    description: product.description,
    quantity: String(product.quantity),
    costPrice: String(product.costPrice),
    sellingPrice: String(product.sellingPrice),
    lowStockThreshold: String(product.lowStockThreshold),
  };
}

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = useMemo(() => params.id, [params.id]);
  const [initialValues, setInitialValues] = useState<ProductFormValues | null>(
    null,
  );
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      const token = localStorage.getItem("stockflow_token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch(`/api/products/${productId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = (await response.json()) as ProductResponse;

        if (response.status === 401) {
          localStorage.removeItem("stockflow_token");
          router.push("/login");
          return;
        }

        if (!response.ok || !data.product) {
          setFormError(data.message ?? "Unable to load product.");
          return;
        }

        setInitialValues(toFormValues(data.product));
      } catch {
        setFormError("Unable to reach the server.");
      } finally {
        setIsLoading(false);
      }
    }

    void fetchProduct();
  }, [productId, router]);

  async function handleSubmit(values: ProductFormValues) {
    const token = localStorage.getItem("stockflow_token");

    if (!token) {
      router.push("/login");
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(toProductPayload(values)),
      });
      const data = (await response.json()) as { message?: string };

      if (response.status === 401) {
        localStorage.removeItem("stockflow_token");
        router.push("/login");
        return;
      }

      if (!response.ok) {
        setFormError(data.message ?? "Unable to update product.");
        return;
      }

      router.push("/products");
    } catch {
      setFormError("Unable to reach the server.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-zinc-50 px-6 py-8 text-zinc-950">
        <div className="mx-auto w-full max-w-4xl rounded-lg border border-zinc-200 bg-white p-8 text-sm text-zinc-600 shadow-sm">
          Loading product...
        </div>
      </main>
    );
  }

  if (!initialValues) {
    return (
      <main className="min-h-screen bg-zinc-50 px-6 py-8 text-zinc-950">
        <div className="mx-auto w-full max-w-4xl rounded-lg border border-red-200 bg-red-50 p-8 text-sm text-red-700">
          {formError || "Product could not be loaded."}
        </div>
      </main>
    );
  }

  return (
    <ProductForm
      description="Update product details for your organization inventory."
      formError={formError}
      initialValues={initialValues}
      isSubmitting={isSubmitting}
      submitLabel="Save changes"
      title="Edit product"
      onSubmit={handleSubmit}
    />
  );
}
