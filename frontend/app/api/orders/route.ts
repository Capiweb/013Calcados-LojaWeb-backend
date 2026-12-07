import { NextRequest, NextResponse } from "next/server";

// Interface interna do backend
interface PedidoBackend {
  id: string;
  usuarioId: string;
  status: "PENDENTE" | "ENVIADO" | "ENTREGUE";
  total: string;
  rua: string;
  numero: string;
  complemento: string | null;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
  criadoEm: string;
  atualizadoEm: string;
  itens: Array<{
    id: string;
    quantidade: number;
    preco: string;
    pedidoId: string;
    produtoVariacaoId: string;
    produto?: {
      id: string;
      nome: string;
      imagemUrl: string;
      tamanho?: string;
      cor?: string;
    };
  }>;
  pagamento: {
    id: string;
    pedidoId: string;
    provedor: string;
    pagamentoId: string;
    status: string;
    criadoEm: string;
  };
  usuario: {
    id: string;
    nome: string;
    email: string;
  };
}

// Interface frontend esperada
interface OrderItem {
  id: string;
  image: string;
  nome?: string;
  tamanho?: string;
  cor?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: "entregue" | "em-transporte" | "em-processamento";
  date: string;
  trackingCode: string;
  total: number;
  items: OrderItem[];
  action?: "comprar-novamente" | "rastrear-pedido" | "none";
  endereco?: {
    rua: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
}

// Função para mapear status do backend para frontend
function mapearStatusPedido(
  status: string,
): "entregue" | "em-transporte" | "em-processamento" {
  const statusMap: Record<
    string,
    "entregue" | "em-transporte" | "em-processamento"
  > = {
    PENDENTE: "em-processamento",
    ENVIADO: "em-transporte",
    ENTREGUE: "entregue",
  };
  return statusMap[status] || "em-processamento";
}

// Função para transformar pedido do backend para formato frontend
function transformarPedido(pedido: PedidoBackend): Order {
  const date = new Date(pedido.criadoEm);
  const dateFormatted = date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const totalNum = parseFloat(pedido.total);
  const statusMapeado = mapearStatusPedido(pedido.status);

  // Determinar ação baseado em status
  let action: "comprar-novamente" | "rastrear-pedido" | "none" = "none";
  if (statusMapeado === "entregue") {
    action = "comprar-novamente";
  } else if (statusMapeado === "em-transporte") {
    action = "rastrear-pedido";
  }

  return {
    id: pedido.id,
    orderNumber: `#PED-${pedido.id.slice(0, 8).toUpperCase()}`,
    status: statusMapeado,
    date: dateFormatted,
    trackingCode:
      pedido.pagamento.pagamentoId || `RAD-${pedido.id.slice(0, 8)}`,
    total: totalNum,
    items: pedido.itens.map((item) => ({
      id: item.id,
      image:
        item.produto?.imagemUrl ||
        "https://via.placeholder.com/64?text=Produto",
      nome: item.produto?.nome || "Produto",
      tamanho: item.produto?.tamanho,
      cor: item.produto?.cor,
      quantidade: item.quantidade,
      preco: item.preco,
    })),
    action,
    endereco: {
      rua: pedido.rua,
      numero: pedido.numero,
      complemento: pedido.complemento || undefined,
      bairro: pedido.bairro,
      cidade: pedido.cidade,
      estado: pedido.estado,
      cep: pedido.cep,
    },
  };
}

export async function GET(request: NextRequest) {
  try {
    // ✅ Verificar autenticação
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Não autenticado", message: "Bearer token necessário" },
        { status: 401 },
      );
    }

    const token = authHeader;
    const backendUrl = process.env.KEP_API;

    if (!backendUrl) {
      console.error("❌ KEP_API não configurada");
      return NextResponse.json(
        { error: "Configuração de backend não encontrada" },
        { status: 500 },
      );
    }

    // ✅ Chamando backend para buscar pedidos
    const response = await fetch(`${backendUrl}/api/pedidos`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Backend error: ${response.status}`, errorText);

      // Se for 404, retornar array vazio em vez de erro
      if (response.status === 404) {
        return NextResponse.json([], { status: 200 });
      }

      return NextResponse.json(
        {
          error: "Erro ao buscar pedidos",
          message: `Backend retornou status ${response.status}`,
        },
        { status: response.status },
      );
    }

    const data = await response.json();
    // ✅ Transformar pedidos para o formato frontend
    const pedidos = Array.isArray(data) ? data : [data];
    const pedidosTransformados = pedidos.map((pedido: PedidoBackend) =>
      transformarPedido(pedido),
    );

    return NextResponse.json(pedidosTransformados, { status: 200 });
  } catch (error) {
    console.error("💥 Erro em /api/orders:", error);
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        message: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 },
    );
  }
}
