import { NextResponse, type NextRequest } from "next/server";

import { getTokenFromRequest, verifyJwtToken } from "./src/middleware/auth";

function unauthorizedResponse(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json(
      { message: "Unauthorized. A valid bearer token is required." },
      { status: 401 },
    );
  }

  return new NextResponse("Unauthorized", { status: 401 });
}

function serverErrorResponse(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json(
      { message: "Authentication middleware is not configured correctly." },
      { status: 500 },
    );
  }

  return new NextResponse("Authentication middleware is not configured correctly.", {
    status: 500,
  });
}

export async function middleware(request: NextRequest) {
  const token = getTokenFromRequest(request);

  if (!token) {
    return unauthorizedResponse(request);
  }

  try {
    const user = await verifyJwtToken(token);
    const requestHeaders = new Headers(request.headers);

    requestHeaders.set("x-user-id", user.userId);
    requestHeaders.set("x-user-email", user.email);
    requestHeaders.set("x-organization-id", user.organizationId);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "JWT_SECRET is not defined in environment variables."
    ) {
      return serverErrorResponse(request);
    }

    return unauthorizedResponse(request);
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/settings/:path*",
    "/api/products/:path*",
    "/api/settings/:path*",
  ],
};
