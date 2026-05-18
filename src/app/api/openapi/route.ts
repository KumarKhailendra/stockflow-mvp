import { NextResponse } from "next/server";

const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "StockFlow MVP API",
    version: "0.1.0",
    description: "API documentation for the StockFlow MVP inventory SaaS.",
  },
  paths: {
    "/api/organizations": {
      post: {
        tags: ["Organizations"],
        summary: "Create an organization",
        description:
          "Creates a tenant organization. Use the returned organization id when signing up users.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: {
                    type: "string",
                    example: "Acme Inventory",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Organization created",
          },
          "400": {
            description: "Missing name or invalid JSON",
          },
          "500": {
            description: "Server or database error",
          },
        },
      },
    },
    "/api/auth/signup": {
      post: {
        tags: ["Auth"],
        summary: "Create a user for an existing organization",
        description:
          "Registers a new user and links them to an organization that was already created.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "email",
                  "password",
                  "confirmPassword",
                  "organizationId",
                ],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "owner@example.com",
                  },
                  password: {
                    type: "string",
                    format: "password",
                    example: "Password123!",
                  },
                  confirmPassword: {
                    type: "string",
                    format: "password",
                    example: "Password123!",
                  },
                  organizationId: {
                    type: "string",
                    example: "665f0d2a9a7c2b001f0f0f10",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Signup successful",
          },
          "400": {
            description:
              "Invalid request body, invalid organizationId, or password mismatch",
          },
          "404": {
            description: "Organization not found",
          },
          "409": {
            description: "Email already registered",
          },
          "500": {
            description: "Server or database error",
          },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login with email and password",
        description:
          "Authenticates a user, compares the hashed password, and returns a JWT containing the user id and organization id.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "owner@example.com",
                  },
                  password: {
                    type: "string",
                    format: "password",
                    example: "Password123!",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful",
          },
          "400": {
            description: "Missing email/password or invalid JSON",
          },
          "401": {
            description: "Invalid email or password",
          },
          "500": {
            description: "Server, database, or JWT configuration error",
          },
        },
      },
    },
  },
};

export async function GET() {
  return NextResponse.json(openApiDocument);
}
