/**
 * API Route: POST /api/orders/checkout
 * Finaliza o checkout e cria um novo pedido
 * Integra com o backend e sistema de pagamentos
 */

import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.KEP_API;

interface CheckoutRequest {
  endereco: {
    rua: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
  frete?: number; // Novo: frete pode ser enviado diretamente
  pagamento?: {
    metodo: "credito" | "debito" | "pix" | "boleto";
    nomeCartao?: string;
    numeroCartao?: string;
    validadeCartao?: string;
    cvcCartao?: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    // Obter o token do header Authorization
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Token de autenticação não fornecido" },
        { status: 401 },
      );
    }

    const token = authHeader.substring(7);

    const body: CheckoutRequest = await request.json();

    // Validações básicas
    if (!body.endereco) {
      return NextResponse.json(
        { message: "Endereço é obrigatório" },
        { status: 400 },
      );
    }

    // Validar endereço
    const { endereco } = body;
    if (
      !endereco.rua ||
      !endereco.numero ||
      !endereco.bairro ||
      !endereco.cidade
    ) {
      return NextResponse.json(
        { message: "Endereço incompleto" },
        { status: 400 },
      );
    }

    // Validar pagamento (opcional se frete foi enviado)
    const { pagamento } = body;
    if (pagamento) {
      if (!pagamento.metodo) {
        return NextResponse.json(
          { message: "Método de pagamento não selecionado" },
          { status: 400 },
        );
      }

      // Se for cartão, validar dados
      if (
        (pagamento.metodo === "credito" || pagamento.metodo === "debito") &&
        (!pagamento.nomeCartao ||
          !pagamento.numeroCartao ||
          !pagamento.validadeCartao ||
          !pagamento.cvcCartao)
      ) {
        return NextResponse.json(
          { message: "Dados do cartão incompletos" },
          { status: 400 },
        );
      }
    }

    // Buscar carrinho do usuário
    const cartResponse = await fetch(`${API_BASE_URL}/api/orders/cart`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!cartResponse.ok) {
      throw new Error("Erro ao buscar carrinho");
    }

    const cart = await cartResponse.json();

    if (!cart.itens || cart.itens.length === 0) {
      return NextResponse.json({ message: "Carrinho vazio" }, { status: 400 });
    }

    // Calcular total do pedido
    const subtotal = cart.itens.reduce(
      (
        sum: number,
        item: { produtoVariacao: { preco: number }; quantidade: number },
      ) => {
        const preco = item.produtoVariacao?.preco || 0;
        return sum + preco * item.quantidade;
      },
      0,
    );

    const frete =
      body.frete !== undefined ? body.frete : subtotal >= 199 ? 0 : 15;
    const total = subtotal + frete;

    // Preparar dados para criar pedido no backend
    const pedidoPayload = {
      carrinho_id: cart.id,
      endereco_entrega: {
        logradouro: endereco.rua,
        numero: endereco.numero,
        complemento: endereco.complemento || "",
        bairro: endereco.bairro,
        localidade: endereco.cidade,
        uf: endereco.estado,
        cep: endereco.cep,
      },
      pagamento_metodo: pagamento?.metodo || "pix", // Usar pix como padrão se não informado
      pagamento_dados:
        pagamento &&
        (pagamento.metodo === "credito" || pagamento.metodo === "debito")
          ? {
              nome_titular: pagamento.nomeCartao,
              numero_cartao: pagamento.numeroCartao?.replace(/\s/g, ""),
              validade: pagamento.validadeCartao,
              cvc: pagamento.cvcCartao,
            }
          : {},
      total_subtotal: subtotal,
      total_frete: frete,
      total: total,
    };

    // Criar pedido no backend
    const createOrderResponse = await fetch(
      `${API_BASE_URL}/api/orders/checkout`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pedidoPayload),
      },
    );

    if (!createOrderResponse.ok) {
      const errorData = await createOrderResponse.json();
      throw new Error(errorData.message || "Erro ao criar pedido");
    }

    const pedido = await createOrderResponse.json();

    // Limpar carrinho após sucesso
    try {
      await fetch(`${API_BASE_URL}/api/orders/cart/clear`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error("Erro ao limpar carrinho:", error);
      // Não falhar o pedido se o carrinho não limpar
    }

    return NextResponse.json(
      {
        success: true,
        message: "Pedido criado com sucesso",
        pedidoId: pedido.id || pedido.numero,
        numero: pedido.numero,
        total: pedido.total,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Erro ao processar checkout:", error);

    const message =
      error instanceof Error ? error.message : "Erro ao processar checkout";

    return NextResponse.json(
      {
        success: false,
        message: message,
      },
      { status: 500 },
    );
  }
}
