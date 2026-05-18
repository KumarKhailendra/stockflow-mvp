import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import User from "@/models/User";

type LoginRequestBody = {
  email?: unknown;
  password?: unknown;
};

type UserWithPassword = {
  _id: { toString(): string };
  email: string;
  password: string;
  organizationId: { toString(): string };
};

const JWT_EXPIRES_IN = "7d";

function toRequiredString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables.");
  }

  return secret;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginRequestBody;

    const email = toRequiredString(body.email).toLowerCase();
    const password = toRequiredString(body.password);

    if (!email || !password) {
      return NextResponse.json(
        { message: "email and password are required." },
        { status: 400 },
      );
    }

    await connectDB();

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 },
      );
    }

    const userWithPassword = user as unknown as UserWithPassword;
    const isPasswordValid = await bcrypt.compare(
      password,
      userWithPassword.password,
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 },
      );
    }

    const userId = userWithPassword._id.toString();
    const organizationId = userWithPassword.organizationId.toString();

    const token = jwt.sign(
      {
        sub: userId,
        email: userWithPassword.email,
        organizationId,
      },
      getJwtSecret(),
      { expiresIn: JWT_EXPIRES_IN },
    );

    return NextResponse.json(
      {
        message: "Login successful.",
        token,
        user: {
          id: userId,
          email: userWithPassword.email,
          organizationId,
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

    console.error("Login failed:", error);

    return NextResponse.json(
      { message: "Something went wrong while logging in." },
      { status: 500 },
    );
  }
}
