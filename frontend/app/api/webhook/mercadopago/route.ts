import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID().slice(0, 8);
  const log = (...args: any[]) => console.log(`[CHECKOUT][${requestId}]`, ...args);
  const logErr = (...args: any[]) => console.error(`[CHECKOUT][${requestId}]`, ...args);

  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      logErr("Nao autenticado. Authorization header:", authHeader);
      return NextResponse.json({ message: "Nao autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);
    log("Token recebido, length:", token.length);

    const body = await request.json();
    log("Body recebido do frontend:", JSON.stringify(body, null, 2));

    const backendUrl = process.env.KEP_API;
    log("Backend URL:", backendUrl || "(VAZIO)");

    if (!backendUrl) {
      logErr("KEP_API nao configurada");
      return NextResponse.json(
        { message: "Configuracao nao encontrada" },
        { status: 500 },
      );
    }

    const backendEndpoint = `${backendUrl}/api/orders/checkout`;
    log("Chamando backend:", backendEndpoint);
    log("Payload para backend:", JSON.stringify(body, null, 2));

    const checkoutResponse = await fetch(backendEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const checkoutData = await checkoutResponse.text();

    log("Backend status:", checkoutResponse.status);
    log("Backend response (primeiros 500 chars):", checkoutData.substring(0, 500));

    if (!checkoutResponse.ok) {
      logErr("Backend retornou erro " + checkoutResponse.status);

      if (
        checkoutData.includes("<!DOCTYPE") ||
        checkoutData.includes("<html")
      ) {
        logErr("Backend retornou HTML (possivel erro 500 do servidor)");
        return NextResponse.json(
          {
            message: "Erro no servidor backend",
            status: checkoutResponse.status,
            backendRaw: checkoutData.substring(0, 300),
          },
          { status: checkoutResponse.status },
        );
      }

      try {
        const errorData = JSON.parse(checkoutData);
        logErr("Backend error JSON:", JSON.stringify(errorData, null, 2));
        return NextResponse.json(
          {
            message: errorData.message || "Erro ao criar checkout",
            backendError: errorData,
          },
          { status: checkoutResponse.status },
        );
      } catch {
        logErr("Backend error texto (nao JSON):", checkoutData.substring(0, 500));
        return NextResponse.json(
          { message: "Erro ao criar checkout", backendRaw: checkoutData.substring(0, 500) },
          { status: checkoutResponse.status },
        );
      }
    }

    const data = JSON.parse(checkoutData);
    log("Backend success response:", JSON.stringify(data, null, 2).substring(0, 500));

    // Extrair URL de pagamento com fallbacks
    const urlPagamento =
      data?.url ||
      data?.paymentUrl ||
      data?.initPoint ||
      data?.preference?.init_point;

    log("URL de pagamento extraida:", urlPagamento);

    // Estruturar resposta com dados essenciais
    const resposta = {
      url: urlPagamento,
      paymentUrl: urlPagamento,
      initPoint: urlPagamento,
      pedidoId:
        data?.pedidoId || data?.id || data?.preference?.external_reference,
      preference: data?.preference,
      xRequestId: data?.xRequestId,
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(resposta, { status: 200 });
  } catch (error) {
    logErr("Excecao capturada:", error);
    logErr("Stack trace:", error instanceof Error ? error.stack : "N/A");
    return NextResponse.json(
      {
        message: "Erro interno do servidor",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    );
  }
}
