import { NextResponse } from "next/server";

const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "StockFlow MVP API",
    version: "0.1.0",
    description: "API documentation for the StockFlow MVP inventory SaaS.",
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ProductInput: {
        type: "object",
        required: [
          "name",
          "sku",
          "quantity",
          "costPrice",
          "sellingPrice",
          "lowStockThreshold",
        ],
        properties: {
          name: { type: "string", example: "Wireless Barcode Scanner" },
          sku: { type: "string", example: "SCN-001" },
          description: {
            type: "string",
            example: "Handheld scanner for warehouse receiving.",
          },
          quantity: { type: "number", example: 25 },
          costPrice: { type: "number", example: 45 },
          sellingPrice: { type: "number", example: 79 },
          lowStockThreshold: { type: "number", example: 5 },
        },
      },
    },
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
    "/api/products": {
      get: {
        tags: ["Products"],
        summary: "List products",
        description:
          "Returns products for the authenticated user's organization only.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Product list" },
          "401": { description: "Missing or invalid token" },
          "500": { description: "Server or database error" },
        },
      },
      post: {
        tags: ["Products"],
        summary: "Create product",
        description:
          "Creates a product for the authenticated user's organization only.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ProductInput" },
            },
          },
        },
        responses: {
          "201": { description: "Product created" },
          "400": { description: "Validation error or invalid JSON" },
          "401": { description: "Missing or invalid token" },
          "409": { description: "Duplicate SKU in organization" },
          "500": { description: "Server or database error" },
        },
      },
    },
    "/api/products/{id}": {
      put: {
        tags: ["Products"],
        summary: "Update product",
        description:
          "Updates a product only when it belongs to the authenticated user's organization.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ProductInput" },
            },
          },
        },
        responses: {
          "200": { description: "Product updated" },
          "400": { description: "Validation error, invalid JSON, or invalid id" },
          "401": { description: "Missing or invalid token" },
          "404": { description: "Product not found in organization" },
          "409": { description: "Duplicate SKU in organization" },
          "500": { description: "Server or database error" },
        },
      },
      delete: {
        tags: ["Products"],
        summary: "Delete product",
        description:
          "Deletes a product only when it belongs to the authenticated user's organization.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Product deleted" },
          "400": { description: "Invalid product id" },
          "401": { description: "Missing or invalid token" },
          "404": { description: "Product not found in organization" },
          "500": { description: "Server or database error" },
        },
      },
    },
  },
};

export async function GET() {
  return NextResponse.json(openApiDocument);
}
