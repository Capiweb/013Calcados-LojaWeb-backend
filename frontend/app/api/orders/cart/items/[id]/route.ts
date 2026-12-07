import { NextRequest, NextResponse } from "next/server";

// DELETE /api/orders/cart/items/[id]
// Remove um item do carrinho
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: itemId } = await params;
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ message: "Nao autenticado" }, { status: 401 });
    }

    const token = authHeader.substring("Bearer ".length);

    if (!itemId) {
      return NextResponse.json(
        { message: "ID do item eh obrigatorio" },
        { status: 400 },
      );
    }

    const backendUrl = process.env.KEP_API;
    if (!backendUrl) {
      return NextResponse.json(
        { message: "Configuracao do servidor nao encontrada" },
        { status: 500 },
      );
    }

    const response = await fetch(
      `${backendUrl}/api/orders/cart/items/${itemId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const responseData = await response.text();

    if (!response.ok) {
      console.error(
        "[CART] Erro " + response.status + " ao remover item:",
        responseData.substring(0, 200),
      );

      if (
        responseData.includes("<!DOCTYPE") ||
        responseData.includes("<html")
      ) {
        return NextResponse.json(
          {
            message: "Erro no servidor backend",
            status: response.status,
          },
          { status: response.status },
        );
      }

      try {
        const errorData = JSON.parse(responseData);
        return NextResponse.json(
          { message: errorData.message || "Erro ao remover item" },
          { status: response.status },
        );
      } catch {
        return NextResponse.json(
          {
            message: "Erro ao remover item",
            details: responseData,
          },
          { status: response.status },
        );
      }
    }

    try {
      const data = JSON.parse(responseData);
      return NextResponse.json(data, { status: 200 });
    } catch {
      return NextResponse.json(
        { message: "Item removido com sucesso" },
        { status: 200 },
      );
    }
  } catch (error) {
    console.error("[CART] Erro ao remover item:", error);
    return NextResponse.json(
      {
        message: "Erro interno do servidor",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    );
  }
}
