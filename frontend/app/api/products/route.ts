import { NextResponse } from 'next/server';

const backendUrl = process.env.KEP_API || process.env.NEXT_PUBLIC_API_URL || '';

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const auth = request.headers.get('authorization') || request.headers.get('Authorization');

    const resp = await fetch(`${backendUrl}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(auth ? { Authorization: auth } : {}),
      },
      body,
    });

    const text = await resp.text();
    return new NextResponse(text, { status: resp.status });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
/**
 * API Route: GET /api/products
 * Retorna a lista de produtos com paginação e filtros
 *
 * Parâmetros suportados:
 * - page: número da página (default: 1)
 * - limit: itens por página (default: 10)
 * - q: busca por nome
 * - categoria: slug da categoria
 * - emPromocao: true/false
 * - precoMin: preço mínimo
 * - precoMax: preço máximo
 * - tamanho: tamanho específico
 * - emEstoque: true/false
 */

import { NextRequest } from "next/server";
import { forwardRequest } from "../proxy";

export async function GET(request: NextRequest) {
  // Usa o proxy para evitar CORS e expor a URL do backend
  return forwardRequest(request, "/api/products");
}
