/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NextRequest } from "next/server";
import { forwardRequest } from "../../proxy";

export async function POST(request: NextRequest) {
  // Forward the incoming request to the backend at /api/shipping/calculate
  // This proxy preserves headers (including Authorization) and body.
  return forwardRequest(request, "/api/shipping/calculate");
}
