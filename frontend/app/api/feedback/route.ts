// app/api/feedback/route.ts
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://zero13calcados-lojaweb-backend.onrender.com";

/**
 * POST /api/feedback
 * Criar nova avaliação de produto
 * Body: { productId, rating, title, comment }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, rating, comment } = body;

    // Validações
    if (!productId) {
      return NextResponse.json(
        { message: "productId é obrigatório" },
        { status: 400 },
      );
    }

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: "rating deve estar entre 1 e 5" },
        { status: 400 },
      );
    }

    // Obter token do header Authorization
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Token de autenticação não fornecido" },
        { status: 401 },
      );
    }

    const token = authHeader.substring(7); // Remove "Bearer "

    // Enviar para o backend com os nomes corretos de campos
    const response = await fetch(`${BACKEND_URL}/api/feedback`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        produtoId: productId,
        estrelas: Number(rating),
        comentario: comment?.trim() || undefined,
      }),
    });

    if (!response.ok) {
      let errorMessage = "Erro desconhecido";
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let errorData: any = {};

      try {
        errorData = await response.json();
        errorMessage = errorData?.message || JSON.stringify(errorData);
      } catch {
        errorMessage = await response.text();
      }

      console.error("❌ Erro do backend:", {
        status: response.status,
        statusText: response.statusText,
        error: errorMessage,
      });

      return NextResponse.json(
        {
          message: errorMessage || "Erro ao criar feedback",
          backendStatus: response.status,
        },
        { status: response.status },
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error("❌ Erro ao criar feedback:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Erro interno do servidor",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

/**
 * GET /api/feedback
 *   Sem productId: retorna todos os feedbacks (paginados)
 *   Com productId:  retorna feedbacks daquele produto
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const productId = searchParams.get("productId");
    const limit = searchParams.get("limit") || "10";
    const page = searchParams.get("page") || "1";

    const url = productId
      ? `${BACKEND_URL}/api/feedback/product/${productId}?limit=${limit}&page=${page}`
      : `${BACKEND_URL}/api/feedback?limit=${limit}&page=${page}`;

    const response = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json({ feedbacks: [], total: 0, page: 1 });
      }
      throw new Error(`Backend retornou ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Erro ao buscar feedbacks:", error);
    return NextResponse.json(
      { message: "Erro ao buscar feedbacks" },
      { status: 500 },
    );
  }
}
