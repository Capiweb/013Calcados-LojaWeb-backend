import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  // O middleware deve apenas permitir que a requisição continue,
  // já que a lógica de proteção de rotas está sendo feita no Client-side (AuthGuard)
  // usando localStorage, que não é acessível aqui no servidor.

  const response = NextResponse.next();

  // Headers para evitar cache em rotas de autenticação
  if (request.nextUrl.pathname.startsWith("/api/auth")) {
    response.headers.set("Cache-Control", "no-store, max-age=0");
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (assets)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
