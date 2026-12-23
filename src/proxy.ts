import { NextResponse, type NextRequest } from "next/server";
import { auth0 } from "@/lib/auth0";

// Serves /auth/login, /auth/logout and /auth/callback, and keeps sessions fresh.
// It does not protect pages: each page and action checks the account itself.
export async function proxy(request: NextRequest) {
  return auth0 ? auth0.middleware(request) : NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|products/|favicon.ico).*)"],
};
