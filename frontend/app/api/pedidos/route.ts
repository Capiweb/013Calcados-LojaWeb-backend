/**
 * API Route: POST /api/pedidos
 * Cria um novo pedido e integra com sistema de pagamentos
 *
 * Webhook esperado do backend:
 * POST /api/webhook/pedidos
 * {
 *   pedidoId: string
 *   status: "pendente" | "confirmado" | "pago" | "cancelado"
 *   numeroRastreamento?: string
 * }
 */

import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { items, endereco, pagamento } = body;

    // Validações básicas
    if (!items || items.length === 0) {
      return NextResponse.json({ message: "Carrinho vazio" }, { status: 400 });
    }

    if (!endereco || !endereco.rua || !endereco.numero) {
      return NextResponse.json(
        { message: "Endereço inválido" },
        { status: 400 },
      );
    }

    // Gerar número do pedido
    const numeroPedido = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)
      .toUpperCase()}`;

    // Calcular total
    const subtotal = items.reduce(
      (sum: number, item: { preco: number; quantidade: number }) =>
        sum + item.preco * item.quantidade,
      0,
    );
    const frete = subtotal >= 199 ? 0 : 15;
    const total = subtotal + frete;

    // Dados do pedido
    const pedidoData = {
      numero: numeroPedido,
      items,
      endereco,
      pagamento: {
        metodo: pagamento.metodo,
        // Nunca salvar dados sensíveis do cartão no banco
      },
      valores: {
        subtotal,
        frete,
        total,
      },
      status: "pendente",
      dataCompra: new Date().toISOString(),
    };

    // AQUI: Chamar seu backend para criar o pedido
    // e processar pagamento com o provedor (Stripe, PayPal, etc)
    const backendResponse = await fetch(`${process.env.KEP_API}/api/pedidos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.API_SECRET_KEY}`,
      },
      body: JSON.stringify(pedidoData),
    }).catch(() => null);

    if (!backendResponse?.ok) {
      // Se o backend falhar, ainda retornar um ID provisório
      // O webhook do backend atualizará o status
      return NextResponse.json(
        {
          id: numeroPedido.split("-")[1],
          numero: numeroPedido,
          status: "pendente",
          total,
          dataCompra: new Date().toISOString(),
          dataPrevistEntrega: new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000,
          ).toISOString(),
        },
        { status: 201 },
      );
    }
    const pedidoBackend = await backendResponse.json();

    return NextResponse.json(
      {
        id: pedidoBackend.id || numeroPedido.split("-")[1],
        numero: pedidoBackend.numero || numeroPedido,
        status: pedidoBackend.status || "pendente",
        total,
        dataCompra: new Date().toISOString(),
        dataPrevistEntrega: new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        linkRastreamento: pedidoBackend.linkRastreamento,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Erro ao criar pedido:", error);
    return NextResponse.json(
      { message: "Erro ao processar pedido" },
      { status: 500 },
    );
  }
}
