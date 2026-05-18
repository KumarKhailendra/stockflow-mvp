import { NextResponse, type NextRequest } from "next/server";

import { getOrganizationId } from "@/lib/api-auth";
import connectDB from "@/lib/db";
import Organization from "@/models/Organization";

type SettingsRequestBody = {
  defaultLowStockThreshold?: unknown;
};

function toPositiveInteger(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
    return null;
  }

  return value;
}

export async function GET(request: NextRequest) {
  try {
    const organizationId = await getOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json(
        { message: "Unauthorized. Organization context is missing." },
        { status: 401 },
      );
    }

    await connectDB();

    const organization = await Organization.findById(organizationId).lean();

    if (!organization) {
      return NextResponse.json(
        { message: "Organization not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        settings: {
          organizationId: organization._id.toString(),
          defaultLowStockThreshold:
            organization.defaultLowStockThreshold ?? 5,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Settings fetch failed:", error);

    return NextResponse.json(
      { message: "Something went wrong while fetching settings." },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const organizationId = await getOrganizationId(request);

    if (!organizationId) {
      return NextResponse.json(
        { message: "Unauthorized. Organization context is missing." },
        { status: 401 },
      );
    }

    const body = (await request.json()) as SettingsRequestBody;
    const defaultLowStockThreshold = toPositiveInteger(
      body.defaultLowStockThreshold,
    );

    if (defaultLowStockThreshold === null) {
      return NextResponse.json(
        {
          message:
            "defaultLowStockThreshold must be a positive integer.",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const organization = await Organization.findByIdAndUpdate(
      organizationId,
      { $set: { defaultLowStockThreshold } },
      { new: true, runValidators: true },
    );

    if (!organization) {
      return NextResponse.json(
        { message: "Organization not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Settings updated successfully.",
        settings: {
          organizationId: organization._id.toString(),
          defaultLowStockThreshold: organization.defaultLowStockThreshold,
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

    console.error("Settings update failed:", error);

    return NextResponse.json(
      { message: "Something went wrong while updating settings." },
      { status: 500 },
    );
  }
}
