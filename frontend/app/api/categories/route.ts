/**
 * API Route: GET /api/categories
 * Retorna a lista de categorias disponíveis
 *
 * Resposta 200:
 * [
 *   {
 *     id: string,
 *     nome: string,
 *     slug: string,
 *     descricao?: string,
 *     imagemUrl?: string,
 *     criadoEm: string,
 *     atualizadoEm: string
 *   }
 * ]
 *
 * Autenticação: pública
 *
 * Exemplo:
 * GET /api/categories
 */

import { NextRequest } from "next/server";
import { forwardRequest } from "../proxy";

export async function GET(request: NextRequest) {
  // Usa o proxy para evitar CORS e expor a URL do backend
  return forwardRequest(request, "/api/categories");
}
