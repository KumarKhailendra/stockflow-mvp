import type { NextRequest } from "next/server";

import {
  type AuthenticatedUser,
  getTokenFromRequest,
  verifyJwtToken,
} from "@/middleware/auth";

export async function getAuthenticatedUser(
  request: NextRequest,
): Promise<AuthenticatedUser | null> {
  const userId = request.headers.get("x-user-id");
  const email = request.headers.get("x-user-email");
  const organizationId = request.headers.get("x-organization-id");

  if (userId && email && organizationId) {
    return {
      userId,
      email,
      organizationId,
    };
  }

  const token = getTokenFromRequest(request);

  if (!token) {
    return null;
  }

  try {
    return await verifyJwtToken(token);
  } catch {
    return null;
  }
}

export async function getOrganizationId(
  request: NextRequest,
): Promise<string | null> {
  const user = await getAuthenticatedUser(request);

  return user?.organizationId ?? null;
}
