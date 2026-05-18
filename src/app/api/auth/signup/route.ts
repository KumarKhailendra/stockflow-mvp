import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import Organization from "@/models/Organization";
import User from "@/models/User";

type SignupRequestBody = {
  email?: unknown;
  password?: unknown;
  confirmPassword?: unknown;
  organizationId?: unknown;
};

const SALT_ROUNDS = 12;

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function toRequiredString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SignupRequestBody;

    const email = toRequiredString(body.email).toLowerCase();
    const password = toRequiredString(body.password);
    const confirmPassword = toRequiredString(body.confirmPassword);
    const organizationId = toRequiredString(body.organizationId);

    if (!email || !password || !confirmPassword || !organizationId) {
      return NextResponse.json(
        {
          message:
            "email, password, confirmPassword, and organizationId are required.",
        },
        { status: 400 },
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: "Password and confirmPassword do not match." },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(organizationId)) {
      return NextResponse.json(
        { message: "organizationId must be a valid MongoDB ObjectId." },
        { status: 400 },
      );
    }

    await connectDB();

    const organization = await Organization.findById(organizationId);

    if (!organization) {
      return NextResponse.json(
        { message: "Organization not found." },
        { status: 404 },
      );
    }

    const existingUser = await User.findOne({ email }).lean();

    if (existingUser) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 },
      );
    }

    try {
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

      const user = await User.create({
        email,
        password: hashedPassword,
        organizationId,
      });

      return NextResponse.json(
        {
          message: "Signup successful.",
          user: {
            id: user._id.toString(),
            email: user.email,
            organizationId: organization._id.toString(),
            organizationName: organization.name,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          },
        },
        { status: 201 },
      );
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        return NextResponse.json(
          { message: "An account with this email already exists." },
          { status: 409 },
        );
      }

      throw error;
    }
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    console.error("Signup failed:", error);

    return NextResponse.json(
      { message: "Something went wrong while creating the account." },
      { status: 500 },
    );
  }
}
