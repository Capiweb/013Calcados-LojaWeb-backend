import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.KEP_API;

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const response = await fetch(`${BACKEND_URL}/api/orders/pending`, {
      method: "GET",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[API orders/pending]", error);
    return NextResponse.json({ error: "Erro ao buscar pedido pendente" }, { status: 500 });
  }
}
