/**
 * API Route: POST /api/webhook/pedidos
 * Recebe webhooks do backend/gateway de pagamento
 *
 * Exemplo de webhook esperado:
 * {
 *   pedidoId: "123456",
 *   status: "pago",
 *   numeroRastreamento: "BR123456789",
 *   metadados: {
 *     transactionId: "TRX123",
 *     timestamp: 1704067200000
 *   }
 * }
 */

import { NextRequest, NextResponse } from "next/server";

// Interface para validação do webhook
interface WebhookPedido {
  pedidoId: string;
  status:
    | "pendente"
    | "confirmado"
    | "pago"
    | "enviado"
    | "entregue"
    | "cancelado";
  numeroRastreamento?: string;
  metadados?: Record<string, string | number | boolean>;
}

// Simular banco de dados (em produção, usar banco real)
const pedidosStatus: Map<string, WebhookPedido> = new Map();

export async function POST(request: NextRequest) {
  try {
    // Validar webhook signature (importante para segurança)
    const signature = request.headers.get("x-webhook-signature");

    if (!signature && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { message: "Signature inválida" },
        { status: 401 },
      );
    }

    const body = (await request.json()) as WebhookPedido;

    // Validações
    if (!body.pedidoId || !body.status) {
      return NextResponse.json(
        { message: "Dados do webhook inválidos" },
        { status: 400 },
      );
    }

    // Status válidos
    const statusValidos = [
      "pendente",
      "confirmado",
      "pago",
      "enviado",
      "entregue",
      "cancelado",
    ];
    if (!statusValidos.includes(body.status)) {
      return NextResponse.json({ message: "Status inválido" }, { status: 400 });
    }

    // Armazenar/atualizar status do pedido
    pedidosStatus.set(body.pedidoId, {
      pedidoId: body.pedidoId,
      status: body.status,
      numeroRastreamento: body.numeroRastreamento,
      metadados: body.metadados || {},
    });

    // Aqui você pode:
    // 1. Atualizar banco de dados
    // 2. Enviar email para usuário
    // 3. Atualizar inventário
    // 4. Processar com seu backend

    // Exemplo: Chamar seu backend para sincronizar
    if (process.env.KEP_API) {
      await fetch(
        `${process.env.KEP_API}/api/pedidos/${body.pedidoId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.API_SECRET_KEY}`,
          },
          body: JSON.stringify({
            status: body.status,
            numeroRastreamento: body.numeroRastreamento,
          }),
        },
      ).catch((err) => {
        console.error("Erro ao sincronizar webhook com backend:", err);
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: `Pedido ${body.pedidoId} atualizado para ${body.status}`,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Erro ao processar webhook:", error);
    return NextResponse.json(
      { message: "Erro ao processar webhook" },
      { status: 500 },
    );
  }
}

/**
 * GET /api/webhook/pedidos/[id]
 * Retornar status atual do pedido
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pedidoId = searchParams.get("pedidoId");

    if (!pedidoId) {
      return NextResponse.json(
        { message: "pedidoId é obrigatório" },
        { status: 400 },
      );
    }

    const status = pedidosStatus.get(pedidoId);

    if (!status) {
      return NextResponse.json(
        { message: "Pedido não encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json(status, { status: 200 });
  } catch (error) {
    console.error("Erro ao buscar status:", error);
    return NextResponse.json(
      { message: "Erro ao buscar status" },
      { status: 500 },
    );
  }
}
