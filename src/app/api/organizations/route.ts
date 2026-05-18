import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import Organization from "@/models/Organization";

type CreateOrganizationRequestBody = {
  name?: unknown;
};

function toRequiredString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrganizationRequestBody;
    const name = toRequiredString(body.name);

    if (!name) {
      return NextResponse.json(
        { message: "Organization name is required." },
        { status: 400 },
      );
    }

    await connectDB();

    const organization = await Organization.create({ name });

    return NextResponse.json(
      {
        message: "Organization created successfully.",
        organization: {
          id: organization._id.toString(),
          name: organization.name,
          createdAt: organization.createdAt,
          updatedAt: organization.updatedAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    console.error("Organization creation failed:", error);

    return NextResponse.json(
      { message: "Something went wrong while creating the organization." },
      { status: 500 },
    );
  }
}
