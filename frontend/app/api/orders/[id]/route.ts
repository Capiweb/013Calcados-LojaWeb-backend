import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const pedidoId = id;

  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const backendUrl =
      process.env.KEP_API ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://zero13calcados-lojaweb-backend.onrender.com";

    const response = await fetch(`${backendUrl}/api/orders/${pedidoId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: errorData.error || errorData.message || "Erro ao deletar pedido" },
        { status: response.status },
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("[ORDERS DELETE] Erro:", error.message);
    return NextResponse.json(
      { error: "Erro ao deletar pedido" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const pedidoId = id;

  try {
    // Verificar se tem token de autenticação
    const token = request.headers.get("authorization")?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const body = await request.json();

    // URL base do backend
    const backendUrl =
      process.env.KEP_API ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://zero13calcados-lojaweb-backend.onrender.com";

    // Criar AbortController com timeout de 10 segundos
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      // Fazer proxy do PUT para o backend
      const response = await fetch(`${backendUrl}/api/orders/${pedidoId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.error(
          "[ORDERS PUT] Erro na resposta do backend:",
          response.status,
        );
        const errorData = await response.json().catch(() => ({}));
        return NextResponse.json(
          { error: errorData.message || "Erro ao atualizar pedido" },
          { status: response.status },
        );
      }

      const data = await response.json();

      return NextResponse.json(data);
    } catch (fetchError: Error | unknown) {
      clearTimeout(timeoutId);

      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        console.error("[ORDERS PUT] Timeout na requisição ao backend");
        return NextResponse.json(
          {
            error:
              "Timeout ao atualizar pedido. Backend pode estar indisponível.",
          },
          { status: 504 },
        );
      }

      throw fetchError;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("[ORDERS PUT] Erro ao processar PUT:", error.message);

    return NextResponse.json(
      {
        error: "Erro ao atualizar pedido",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
