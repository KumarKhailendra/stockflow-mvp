import mongoose from "mongoose";
import { NextResponse, type NextRequest } from "next/server";

import { getOrganizationId } from "@/lib/api-auth";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type ProductRequestBody = {
  name?: unknown;
  sku?: unknown;
  description?: unknown;
  quantity?: unknown;
  costPrice?: unknown;
  sellingPrice?: unknown;
  lowStockThreshold?: unknown;
};

type ProductInput = {
  name: string;
  sku: string;
  description: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  lowStockThreshold?: number;
};

function toRequiredString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function toOptionalString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function toNumber(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return null;
  }

  return value;
}

function validateProductBody(body: ProductRequestBody):
  | { data: ProductInput; error?: never }
  | { data?: never; error: string } {
  const name = toRequiredString(body.name);
  const sku = toRequiredString(body.sku);
  const description = toOptionalString(body.description);
  const quantity = toNumber(body.quantity);
  const costPrice = toNumber(body.costPrice);
  const sellingPrice = toNumber(body.sellingPrice);
  const lowStockThreshold = toNumber(body.lowStockThreshold);

  if (!name || !sku) {
    return { error: "name and sku are required." };
  }

  if (
    quantity === null ||
    costPrice === null ||
    sellingPrice === null
  ) {
    return {
      error:
        "quantity, costPrice, and sellingPrice must be non-negative numbers.",
    };
  }

  if (
    body.lowStockThreshold !== undefined &&
    body.lowStockThreshold !== null &&
    body.lowStockThreshold !== "" &&
    lowStockThreshold === null
  ) {
    return { error: "lowStockThreshold must be a non-negative number." };
  }

  return {
    data: {
      name,
      sku,
      description,
      quantity,
      costPrice,
      sellingPrice,
      ...(lowStockThreshold !== null ? { lowStockThreshold } : {}),
    },
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const organizationId = await getOrganizationId(request);
    const { id } = await context.params;

    if (!organizationId) {
      return NextResponse.json(
        { message: "Unauthorized. Organization context is missing." },
        { status: 401 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Product id must be a valid MongoDB ObjectId." },
        { status: 400 },
      );
    }

    await connectDB();

    const product = await Product.findOne({ _id: id, organizationId });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        product: {
          id: product._id.toString(),
          organizationId: product.organizationId.toString(),
          name: product.name,
          sku: product.sku,
          description: product.description,
          quantity: product.quantity,
          costPrice: product.costPrice,
          sellingPrice: product.sellingPrice,
          lowStockThreshold: product.lowStockThreshold,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Product detail failed:", error);

    return NextResponse.json(
      { message: "Something went wrong while fetching the product." },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const organizationId = await getOrganizationId(request);
    const { id } = await context.params;

    if (!organizationId) {
      return NextResponse.json(
        { message: "Unauthorized. Organization context is missing." },
        { status: 401 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Product id must be a valid MongoDB ObjectId." },
        { status: 400 },
      );
    }

    const body = (await request.json()) as ProductRequestBody;
    const result = validateProductBody(body);

    if (result.error) {
      return NextResponse.json({ message: result.error }, { status: 400 });
    }

    await connectDB();

    const shouldUseOrganizationDefault =
      body.lowStockThreshold === null || body.lowStockThreshold === "";

    const product = await Product.findOneAndUpdate(
      { _id: id, organizationId },
      {
        $set: result.data,
        ...(shouldUseOrganizationDefault
          ? { $unset: { lowStockThreshold: "" } }
          : {}),
      },
      { new: true, runValidators: true },
    );

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Product updated successfully.",
        product: {
          id: product._id.toString(),
          organizationId: product.organizationId.toString(),
          name: product.name,
          sku: product.sku,
          description: product.description,
          quantity: product.quantity,
          costPrice: product.costPrice,
          sellingPrice: product.sellingPrice,
          lowStockThreshold: product.lowStockThreshold,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    if (isDuplicateKeyError(error)) {
      return NextResponse.json(
        { message: "A product with this SKU already exists in this organization." },
        { status: 409 },
      );
    }

    console.error("Product update failed:", error);

    return NextResponse.json(
      { message: "Something went wrong while updating the product." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const organizationId = await getOrganizationId(request);
    const { id } = await context.params;

    if (!organizationId) {
      return NextResponse.json(
        { message: "Unauthorized. Organization context is missing." },
        { status: 401 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Product id must be a valid MongoDB ObjectId." },
        { status: 400 },
      );
    }

    await connectDB();

    const product = await Product.findOneAndDelete({ _id: id, organizationId });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Product deleted successfully." },
      { status: 200 },
    );
  } catch (error) {
    console.error("Product deletion failed:", error);

    return NextResponse.json(
      { message: "Something went wrong while deleting the product." },
      { status: 500 },
    );
  }
}
