import type { NextRequest } from "next/server";

export type AuthenticatedUser = {
  userId: string;
  email: string;
  organizationId: string;
};

type JwtPayload = {
  sub?: unknown;
  email?: unknown;
  organizationId?: unknown;
  exp?: unknown;
};

function base64UrlToBytes(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const binary = atob(padded);

  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function base64UrlToJson<T>(value: string): T {
  const bytes = base64UrlToBytes(value);
  const json = new TextDecoder().decode(bytes);

  return JSON.parse(json) as T;
}

async function createSignature(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(data),
  );

  return bytesToBase64Url(new Uint8Array(signature));
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not defined in environment variables.");
  }

  return secret;
}

export function getTokenFromRequest(request: NextRequest): string | null {
  const authorizationHeader = request.headers.get("authorization");

  if (authorizationHeader?.startsWith("Bearer ")) {
    return authorizationHeader.slice("Bearer ".length).trim();
  }

  return request.cookies.get("token")?.value ?? null;
}

export async function verifyJwtToken(token: string): Promise<AuthenticatedUser> {
  const [encodedHeader, encodedPayload, signature] = token.split(".");

  if (!encodedHeader || !encodedPayload || !signature) {
    throw new Error("Invalid token format.");
  }

  const header = base64UrlToJson<{ alg?: unknown; typ?: unknown }>(encodedHeader);

  if (header.alg !== "HS256") {
    throw new Error("Unsupported token algorithm.");
  }

  const expectedSignature = await createSignature(
    `${encodedHeader}.${encodedPayload}`,
    getJwtSecret(),
  );

  if (signature !== expectedSignature) {
    throw new Error("Invalid token signature.");
  }

  const payload = base64UrlToJson<JwtPayload>(encodedPayload);

  if (typeof payload.exp === "number" && payload.exp < Date.now() / 1000) {
    throw new Error("Token has expired.");
  }

  if (
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    typeof payload.organizationId !== "string"
  ) {
    throw new Error("Token payload is missing required user fields.");
  }

  return {
    userId: payload.sub,
    email: payload.email,
    organizationId: payload.organizationId,
  };
}
