import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://zero13calcados-lojaweb-backend.onrender.com";

/**
 * GET /api/feedback/product/[productId]/stats
 * Obter estatísticas de feedbacks de um produto
 * Retorna: averageRating, totalReviews, starDistribution
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> },
) {
  try {
    const { productId } = await params;

    if (!productId) {
      return NextResponse.json(
        { message: "productId é obrigatório" },
        { status: 400 },
      );
    }

    // Buscar stats direto do backend
    const response = await fetch(
      `${BACKEND_URL}/api/feedback/product/${productId}/stats`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      // Se não encontrar feedback, retornar stats zerados
      if (response.status === 404) {
        return NextResponse.json({
          averageRating: 0,
          totalReviews: 0,
          starDistribution: {
            five: 0,
            four: 0,
            three: 0,
            two: 0,
            one: 0,
          },
        });
      }
      throw new Error(`Backend retornou ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Erro ao buscar estatísticas:", error);
    return NextResponse.json(
      {
        averageRating: 0,
        totalReviews: 0,
        starDistribution: {
          five: 0,
          four: 0,
          three: 0,
          two: 0,
          one: 0,
        },
      },
      { status: 200 },
    );
  }
}
