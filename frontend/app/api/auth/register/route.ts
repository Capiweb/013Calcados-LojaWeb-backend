import type { NextRequest } from "next/server";
import { forwardRequest } from "../../proxy";

export async function GET(request: NextRequest) {
  return forwardRequest(request, "/api/auth/register");
}

export async function POST(request: NextRequest) {
  return forwardRequest(request, "/api/auth/register");
}
