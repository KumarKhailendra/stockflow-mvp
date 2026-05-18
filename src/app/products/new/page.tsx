"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import ProductForm, {
  toProductPayload,
  type ProductFormValues,
} from "@/components/ProductForm";
import { authHeaders, clearAuthSession, getStoredToken } from "@/lib/client-auth";

export default function NewProductPage() {
  const router = useRouter();
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(values: ProductFormValues) {
    const token = getStoredToken();

    if (!token) {
      router.push("/login");
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    try {
      const response = await fetch("/api/products", {
        method: "POST",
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
        const message = data.message ?? "Unable to create product.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Product created.");
      router.push("/products");
    } catch {
      const message = "Unable to reach the server.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ProductForm
      description="Add a product to your organization inventory."
      formError={formError}
      isSubmitting={isSubmitting}
      submitLabel="Create product"
      title="New product"
      onSubmit={handleSubmit}
    />
  );
}
