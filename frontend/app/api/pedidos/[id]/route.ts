/**
 * API Route: GET /api/pedidos/[id]
 * Busca detalhes de um pedido específico
 */

import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const pedidoId = id;

    // Buscar pedido no backend
    const response = await fetch(
      `${
        process.env.KEP_API || "http://localhost:3000"
      }/api/pedidos/${pedidoId}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.API_SECRET_KEY}`,
        },
      },
    );

    if (!response.ok) {
      return NextResponse.json(
        { message: "Pedido não encontrado" },
        { status: 404 },
      );
    }

    const pedido = await response.json();

    return NextResponse.json(pedido);
  } catch (error) {
    console.error("Erro ao buscar pedido:", error);
    return NextResponse.json(
      { message: "Erro ao buscar pedido" },
      { status: 500 },
    );
  }
}
