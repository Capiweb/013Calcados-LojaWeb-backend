/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest } from "next/server";
import { forwardRequest } from "../../proxy";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ produtoId: string }> },
) {
  try {
    // No Next.js 15+, params é uma Promise e deve ser aguardada
    const resolvedParams = await params;
    const produtoId = resolvedParams.produtoId;

    if (!produtoId) {
      return new Response(
        JSON.stringify({ error: "produtoId não fornecido" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Usamos o forwardRequest para encaminhar a requisição com os headers de autenticação
    // O endpoint no backend é /api/favorites/{produtoId}
    return forwardRequest(request, `/api/favorites/${produtoId}`);
  } catch (error: any) {
    console.error("❌ Erro na rota DELETE de favoritos:", error);
    return new Response(
      JSON.stringify({ error: "Erro interno", details: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
