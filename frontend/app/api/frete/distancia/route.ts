// app/api/frete/distancia/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  // Deprecated: this endpoint is no longer used by the checkout flow.
  // Please use POST /api/shipping/calculate instead.
  return NextResponse.json(
    { error: "Endpoint deprecated. Use /api/shipping/calculate" },
    { status: 410 },
  );
}
