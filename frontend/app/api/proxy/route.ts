import type { NextRequest } from "next/server";
import { forwardRequest } from "../proxy";

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path");

  if (!path) {
    return new Response(JSON.stringify({ error: "Missing 'path' parameter" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  return forwardRequest(request, path);
}

export async function POST(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path");

  if (!path) {
    return new Response(JSON.stringify({ error: "Missing 'path' parameter" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  return forwardRequest(request, path);
}

export async function PUT(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path");

  if (!path) {
    return new Response(JSON.stringify({ error: "Missing 'path' parameter" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  return forwardRequest(request, path);
}

export async function DELETE(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path");

  if (!path) {
    return new Response(JSON.stringify({ error: "Missing 'path' parameter" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  return forwardRequest(request, path);
}
