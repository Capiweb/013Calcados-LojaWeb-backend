/**
 * Serviço de Checkout
 * Gerencia pedidos e integração com sistema de pagamentos
 */

export interface CartItem {
  id: string;
  nome: string;
  preco: number;
  quantidade: number;
  imagem: string;
  tamanho?: string;
  cor?: string;
}

export interface CheckoutData {
  items: CartItem[];
  endereco: {
    rua: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
  pagamento: {
    metodo: "credito" | "debito" | "pix" | "boleto";
    nomeCartao?: string;
    numeroCartao?: string;
    validadeCartao?: string;
    cvcCartao?: string;
  };
}

export interface PedidoResponse {
  id: string;
  numero: string;
  status: string;
  total: number;
  dataCompra: string;
  dataPrevistEntrega: string;
  linkRastreamento?: string;
}

/**
 * Calcula o total do carrinho com frete
 */
export const calcularTotal = (
  items: CartItem[],
  freteGratis = false
): number => {
  const subtotal = items.reduce(
    (sum, item) => sum + item.preco * item.quantidade,
    0
  );
  const frete = freteGratis || subtotal >= 199 ? 0 : 15;
  return subtotal + frete;
};

/**
 * Valida dados do checkout
 */
export const validarCheckout = (
  data: CheckoutData
): { valido: boolean; erros: string[] } => {
  const erros: string[] = [];

  if (!data.items || data.items.length === 0) {
    erros.push("Carrinho vazio");
  }

  if (!data.endereco.rua || !data.endereco.numero) {
    erros.push("Endereço incompleto");
  }

  if (!data.endereco.cep || !data.endereco.cep.match(/^\d{5}-?\d{3}$/)) {
    erros.push("CEP inválido");
  }

  if (
    data.pagamento.metodo === "credito" ||
    data.pagamento.metodo === "debito"
  ) {
    if (!data.pagamento.numeroCartao || !data.pagamento.cvcCartao) {
      erros.push("Dados do cartão incompletos");
    }
  }

  return {
    valido: erros.length === 0,
    erros,
  };
};

/**
 * Cria um novo pedido no backend
 * O backend deve retornar um webhook com os dados do pagamento
 */
export const criarPedido = async (
  data: CheckoutData
): Promise<PedidoResponse> => {
  const validacao = validarCheckout(data);
  if (!validacao.valido) {
    throw new Error(`Validação falhou: ${validacao.erros.join(", ")}`);
  }

  const response = await fetch("/api/pedidos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: data.items,
      endereco: data.endereco,
      pagamento: {
        metodo: data.pagamento.metodo,
        // Nunca enviar dados sensíveis do cartão para o frontend
        // O backend deve processar via tokenização (Stripe, Paypal, etc)
      },
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Erro ao criar pedido");
  }

  return response.json();
};

/**
 * Busca status do pedido
 * Pode ser chamado via polling ou webhook
 */
export const buscarStatusPedido = async (
  pedidoId: string
): Promise<PedidoResponse> => {
  const response = await fetch(`/api/pedidos/${pedidoId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Erro ao buscar pedido");
  }

  return response.json();
};

/**
 * Calcula data prevista de entrega (exemplo: 7-10 dias úteis)
 */
export const calcularDataEntrega = (): string => {
  const hoje = new Date();
  const diasAdicionados = 7; // Exemplos: 7 dias úteis mínimo
  hoje.setDate(hoje.getDate() + diasAdicionados);
  return hoje.toLocaleDateString("pt-BR");
};

/**
 * Formata valor em moeda brasileira
 */
export const formatarMoeda = (valor: number): string => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
};
