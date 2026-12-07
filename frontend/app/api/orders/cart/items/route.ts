import { NextRequest, NextResponse } from "next/server";

// POST /api/orders/cart/items
// Adiciona um item ao carrinho
export async function POST(request: NextRequest) {
  try {
    // Extrair token do header Authorization
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);

    const body = await request.json();

    const backendUrl = process.env.KEP_API;
    if (!backendUrl) {
      return NextResponse.json(
        { message: "Configuração do servidor não encontrada" },
        { status: 500 },
      );
    }

    // Verificar se é para criar checkout (com endereço) ou adicionar itens
    if (body.endereco) {
      // Criar checkout com endereço
      const checkoutResponse = await fetch(
        `${backendUrl}/api/orders/checkout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            endereco: body.endereco,
          }),
        },
      );

      const checkoutData = await checkoutResponse.text();

      if (!checkoutResponse.ok) {
        console.error(
          `❌ [CHECKOUT] Erro ${checkoutResponse.status}:`,
          checkoutData.substring(0, 200),
        );

        // Se for HTML (erro genérico), retornar erro melhor
        if (
          checkoutData.includes("<!DOCTYPE") ||
          checkoutData.includes("<html")
        ) {
          return NextResponse.json(
            {
              message: "Erro no servidor backend",
              status: checkoutResponse.status,
            },
            { status: checkoutResponse.status },
          );
        }

        try {
          const errorData = JSON.parse(checkoutData);
          return NextResponse.json(
            { message: errorData.message || "Erro ao criar checkout" },
            { status: checkoutResponse.status },
          );
        } catch {
          return NextResponse.json(
            { message: "Erro ao criar checkout" },
            { status: checkoutResponse.status },
          );
        }
      }

      const data = JSON.parse(checkoutData);
      return NextResponse.json(data, { status: 201 });
    } else {
      // Adicionar itens ao carrinho
      const items =
        body.items ||
        (body.produtoVariacaoId
          ? [
              {
                produtoVariacaoId: body.produtoVariacaoId,
                quantidade: body.quantidade,
              },
            ]
          : []);

      if (items.length === 0) {
        return NextResponse.json(
          {
            message: "items ou produtoVariacaoId e quantidade são obrigatórios",
          },
          { status: 400 },
        );
      }

      // Adicionar cada item
      for (const item of items) {
        if (!item.produtoVariacaoId || item.quantidade === undefined) {
          return NextResponse.json(
            {
              message:
                "produtoVariacaoId e quantidade são obrigatórios para cada item",
            },
            { status: 400 },
          );
        }

        const itemResponse = await fetch(
          `${backendUrl}/api/orders/cart/items`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              produtoVariacaoId: item.produtoVariacaoId,
              quantidade: item.quantidade,
            }),
          },
        );

        if (!itemResponse.ok) {
          const itemData = await itemResponse.text();
          console.error(
            `❌ [CART] Erro ao adicionar item ${item.produtoVariacaoId}:`,
            itemData.substring(0, 200),
          );
          return NextResponse.json(
            { message: `Erro ao adicionar item ${item.produtoVariacaoId}` },
            { status: itemResponse.status },
          );
        }
      }

      return NextResponse.json(
        { message: "Itens adicionados com sucesso" },
        { status: 201 },
      );
    }
  } catch (error) {
    console.error("❌ [CART] Erro ao adicionar item:", error);
    return NextResponse.json(
      {
        message: "Erro interno do servidor",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    );
  }
}
