import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json({ message: "Status é obrigatório" }, { status: 400 });
    }

    const backendUrl = process.env.KEP_API;
    if (!backendUrl) {
      return NextResponse.json({ message: "Configuração não encontrada" }, { status: 500 });
    }

    const res = await fetch(`${backendUrl}/api/orders/admin/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

    const data = await res.text();

    if (!res.ok) {
      let errorData;
      try { errorData = JSON.parse(data); } catch { errorData = { message: data }; }
      return NextResponse.json(
        { message: errorData.error || errorData.message || "Erro ao atualizar status" },
        { status: res.status }
      );
    }

    const parsed = JSON.parse(data);
    return NextResponse.json(parsed, { status: 200 });
  } catch (error) {
    console.error("[STATUS] Erro:", error);
    return NextResponse.json(
      { message: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
