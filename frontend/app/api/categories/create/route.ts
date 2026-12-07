import { NextRequest } from "next/server";
import { forwardRequest } from "../../proxy";

/**
 * Proxy POST /api/categories/create -> backend POST /api/categories
 * Expects JSON body { nome, slug, descricao? }
 */
export async function POST(request: NextRequest) {
  return forwardRequest(request, "/api/categories");
}
