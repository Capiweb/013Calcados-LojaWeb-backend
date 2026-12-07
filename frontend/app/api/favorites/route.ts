import { NextRequest } from "next/server";
import { forwardRequest } from "../proxy";

export async function GET(req: NextRequest) {
  return forwardRequest(req, "api/favorites");
}

export async function POST(req: NextRequest) {
  return forwardRequest(req, "api/favorites");
}
