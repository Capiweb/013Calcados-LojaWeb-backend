import { NextRequest, NextResponse } from "next/server";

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
      const response = await fetch(
        `${backendUrl}/api/orders/${pedidoId}/freight`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
          signal: controller.signal,
        },
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.error("[FREIGHT] Erro na resposta do backend:", {
          status: response.status,
          statusText: response.statusText,
        });
        const errorText = await response.text();
        console.error("[FREIGHT] Resposta do backend:", errorText);

        let errorData: { message?: string; error?: string } = {};
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { message: errorText || "Erro desconhecido" };
        }

        return NextResponse.json(
          {
            error:
              errorData.message || errorData.error || "Erro ao atualizar frete",
            backendStatus: response.status,
            backendResponse: errorData,
          },
          { status: response.status },
        );
      }

      const data = await response.json();

      return NextResponse.json(data);
    } catch (fetchError: Error | unknown) {
      clearTimeout(timeoutId);

      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        console.error("[FREIGHT] Timeout na requisição ao backend");
        return NextResponse.json(
          {
            error:
              "Timeout ao atualizar frete. Backend pode estar indisponível.",
          },
          { status: 504 },
        );
      }

      throw fetchError;
    }
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "Erro desconhecido";
    console.error("[FREIGHT] Erro ao processar PUT:", errorMessage);

    return NextResponse.json(
      {
        error: "Erro ao atualizar frete",
        details: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
