"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import ProductForm, {
  toProductPayload,
  type ProductFormValues,
} from "@/components/ProductForm";

export default function NewProductPage() {
  const router = useRouter();
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(values: ProductFormValues) {
    const token = localStorage.getItem("stockflow_token");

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
        setFormError(data.message ?? "Unable to create product.");
        return;
      }

      router.push("/products");
    } catch {
      setFormError("Unable to reach the server.");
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
