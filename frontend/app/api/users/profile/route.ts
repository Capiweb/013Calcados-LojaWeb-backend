import { NextRequest } from "next/server";
import { forwardRequest } from "../../proxy";

export async function GET(request: NextRequest) {
  return forwardRequest(request, "/api/users/profile");
}
