import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest, context: { params: Promise<{ productId: string; variacaoId: string }> }) {
  try {
    const { productId, variacaoId } = await context.params;
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const token = authHeader;
    const backendUrl = process.env.KEP_API || process.env.NEXT_PUBLIC_API_URL;
    if (!backendUrl) {
      return NextResponse.json({ error: "Configuração de backend não encontrada" }, { status: 500 });
    }

    const resp = await fetch(`${backendUrl}/api/products/admin/${productId}/variacoes/${variacaoId}/increment-stock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: token },
    });

    if (!resp.ok) {
      const txt = await resp.text().catch(() => "");
      return NextResponse.json({ error: 'Erro no backend', details: txt }, { status: resp.status });
    }

    const data = await resp.json();
    return NextResponse.json(data, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: 'Erro interno', message: err?.message || String(err) }, { status: 500 });
  }
}
