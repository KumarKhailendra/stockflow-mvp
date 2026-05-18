"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import toast from "react-hot-toast";

import AppShell from "@/components/AppShell";

export type ProductFormValues = {
  name: string;
  sku: string;
  description: string;
  quantity: string;
  costPrice: string;
  sellingPrice: string;
  lowStockThreshold: string;
};

type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

type ProductFormProps = {
  title: string;
  description: string;
  submitLabel: string;
  initialValues?: ProductFormValues;
  isSubmitting: boolean;
  formError: string;
  onSubmit: (values: ProductFormValues) => Promise<void>;
};

const defaultValues: ProductFormValues = {
  name: "",
  sku: "",
  description: "",
  quantity: "0",
  costPrice: "0",
  sellingPrice: "0",
  lowStockThreshold: "0",
};

function validate(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Product name is required.";
  } else if (values.name.trim().length < 2) {
    errors.name = "Product name is too short.";
  }

  if (!values.sku.trim()) {
    errors.sku = "SKU is required.";
  } else if (!/^[A-Za-z0-9-_]+$/.test(values.sku.trim())) {
    errors.sku = "Use letters, numbers, dashes, or underscores.";
  }

  for (const field of [
    "quantity",
    "costPrice",
    "sellingPrice",
  ] as const) {
    const value = Number(values[field]);

    if (!values[field].trim()) {
      errors[field] = "This value is required.";
    } else if (!Number.isFinite(value) || value < 0) {
      errors[field] = "Enter a non-negative number.";
    }
  }

  if (values.lowStockThreshold.trim()) {
    const lowStockThreshold = Number(values.lowStockThreshold);

    if (!Number.isFinite(lowStockThreshold) || lowStockThreshold < 0) {
      errors.lowStockThreshold = "Enter a non-negative number.";
    }
  }

  return errors;
}

export function toProductPayload(values: ProductFormValues) {
  return {
    name: values.name.trim(),
    sku: values.sku.trim(),
    description: values.description.trim(),
    quantity: Number(values.quantity),
    costPrice: Number(values.costPrice),
    sellingPrice: Number(values.sellingPrice),
    ...(values.lowStockThreshold.trim()
      ? { lowStockThreshold: Number(values.lowStockThreshold) }
      : { lowStockThreshold: null }),
  };
}

export default function ProductForm({
  title,
  description,
  submitLabel,
  initialValues = defaultValues,
  isSubmitting,
  formError,
  onSubmit,
}: ProductFormProps) {
  const [values, setValues] = useState<ProductFormValues>(initialValues);
  const [errors, setErrors] = useState<ProductFormErrors>({});

  function updateField(field: keyof ProductFormValues, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    await onSubmit(values);
  }

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
              Inventory
            </p>
            <h1 className="mt-2 text-3xl font-semibold">{title}</h1>
            <p className="mt-2 text-sm text-zinc-600">{description}</p>
          </div>
          <Link
            className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
            href="/products"
          >
            Back
          </Link>
        </div>

        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                error={errors.name}
                label="Product name"
                name="name"
                value={values.name}
                onChange={(value) => updateField("name", value)}
              />
              <Field
                error={errors.sku}
                label="SKU"
                name="sku"
                value={values.sku}
                onChange={(value) => updateField("sku", value)}
              />
            </div>

            <div>
              <label
                className="text-sm font-medium text-zinc-800"
                htmlFor="description"
              >
                Description
              </label>
              <textarea
                className="mt-2 min-h-24 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
                id="description"
                name="description"
                value={values.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
              />
            </div>

            <div className="grid gap-5 md:grid-cols-4">
              <Field
                error={errors.quantity}
                label="Quantity"
                name="quantity"
                type="number"
                value={values.quantity}
                onChange={(value) => updateField("quantity", value)}
              />
              <Field
                error={errors.costPrice}
                label="Cost price"
                name="costPrice"
                type="number"
                value={values.costPrice}
                onChange={(value) => updateField("costPrice", value)}
              />
              <Field
                error={errors.sellingPrice}
                label="Selling price"
                name="sellingPrice"
                type="number"
                value={values.sellingPrice}
                onChange={(value) => updateField("sellingPrice", value)}
              />
              <Field
                error={errors.lowStockThreshold}
                label="Low stock"
                name="lowStockThreshold"
                type="number"
                value={values.lowStockThreshold}
                helperText="Leave empty to use organization default threshold."
                onChange={(value) => updateField("lowStockThreshold", value)}
              />
            </div>

            {formError ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {formError}
              </div>
            ) : null}

            <div className="flex justify-end">
              <button
                className="flex h-11 min-w-36 items-center justify-center rounded-md bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving..." : submitLabel}
              </button>
            </div>
          </form>
        </section>
      </div>
    </AppShell>
  );
}

function Field({
  label,
  name,
  value,
  error,
  type = "text",
  helperText,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  error?: string;
  type?: string;
  helperText?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-zinc-800" htmlFor={name}>
        {label}
      </label>
      <input
        className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
        id={name}
        min={type === "number" ? 0 : undefined}
        name={name}
        autoFocus={name === "name"}
        step={type === "number" ? "0.01" : undefined}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
      {!error && helperText ? (
        <p className="mt-2 text-xs text-zinc-500">{helperText}</p>
      ) : null}
    </div>
  );
}
