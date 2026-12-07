import { NextRequest } from "next/server";
import { forwardRequest } from "../../proxy";

export async function POST(request: NextRequest) {
  return forwardRequest(request, "/api/auth/forgot-password");
}
