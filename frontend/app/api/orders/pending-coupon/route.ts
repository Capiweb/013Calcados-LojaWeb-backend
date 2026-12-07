import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.KEP_API;

export async function PATCH(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const body = await request.json();

    const response = await fetch(`${BACKEND_URL}/api/orders/pending/coupon`, {
      method: "PATCH",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[API orders/pending-coupon]", error);
    return NextResponse.json({ error: "Erro ao salvar cupom" }, { status: 500 });
  }
}
