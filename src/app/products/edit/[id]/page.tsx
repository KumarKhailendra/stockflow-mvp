"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import AppShell from "@/components/AppShell";
import ProductForm, {
  toProductPayload,
  type ProductFormValues,
} from "@/components/ProductForm";
import { ErrorAlert, LoadingPanel } from "@/components/UiState";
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
    lowStockThreshold:
      product.lowStockThreshold === undefined
        ? ""
        : String(product.lowStockThreshold),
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
      const token = getStoredToken();

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch(`/api/products/${productId}`, {
          headers: authHeaders(token),
        });
        const data = (await response.json()) as ProductResponse;

        if (response.status === 401) {
          clearAuthSession();
          router.push("/login");
          return;
        }

        if (!response.ok || !data.product) {
          const message = data.message ?? "Unable to load product.";
          setFormError(message);
          toast.error(message);
          return;
        }

        setInitialValues(toFormValues(data.product));
      } catch {
        const message = "Unable to reach the server.";
        setFormError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    }

    void fetchProduct();
  }, [productId, router]);

  async function handleSubmit(values: ProductFormValues) {
    const token = getStoredToken();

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
          ...authHeaders(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(toProductPayload(values)),
      });
      const data = (await response.json()) as { message?: string };

      if (response.status === 401) {
        clearAuthSession();
        router.push("/login");
        return;
      }

      if (!response.ok) {
        const message = data.message ?? "Unable to update product.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Product updated.");
      router.push("/products");
    } catch {
      const message = "Unable to reach the server.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-4xl">
          <LoadingPanel message="Loading product..." />
        </div>
      </AppShell>
    );
  }

  if (!initialValues) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-4xl">
          <ErrorAlert message={formError || "Product could not be loaded."} />
        </div>
      </AppShell>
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
