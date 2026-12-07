import { NextRequest, NextResponse } from "next/server";

// GET /api/orders/cart
// Retorna o carrinho do usuário
export async function GET(request: NextRequest) {
  try {
    // Extrair token do header Authorization
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);

    const backendUrl = process.env.KEP_API;
    if (!backendUrl) {
      return NextResponse.json(
        { message: "Backend não configurado" },
        { status: 500 },
      );
    }

    const response = await fetch(`${backendUrl}/api/orders/cart`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const responseData = await response.text();

    if (!response.ok) {
      console.error(
        `❌ [CART] Erro ${response.status}:`,
        responseData.substring(0, 200),
      );

      // Se for HTML (erro genérico), retornar erro melhor
      if (
        responseData.includes("<!DOCTYPE") ||
        responseData.includes("<html")
      ) {
        return NextResponse.json(
          { message: "Erro no servidor backend", status: response.status },
          { status: response.status },
        );
      }

      const errorData = JSON.parse(responseData);
      return NextResponse.json(
        { message: errorData.message || "Erro ao buscar carrinho" },
        { status: response.status },
      );
    }

    const data = JSON.parse(responseData);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("❌ [CART] Erro ao buscar carrinho:", error);
    return NextResponse.json(
      {
        message: "Erro interno do servidor",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    );
  }
}
