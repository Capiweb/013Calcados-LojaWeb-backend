export interface Endereco {
  id: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
  criadoEm: string;
}

export interface ProdutoVariacao {
  id: string;
  estrelas: number;
  tipoTamanho: "NUMERICO" | "LETRA";
  tamanho: string;
  estoque: number;
  sku: string;
  criadoEm: string;
}

export interface PedidoItem {
  id: string;
  quantidade: number;
  preco: number;
  produtoVariacao: ProdutoVariacao;
}

export interface Pagamento {
  id: string;
  pedidoId: string;
  provedor: string;
  pagamentoId: string;
  status: string;
  criadoEm: string;
}

export interface Pedido {
  id: string;
  usuarioId: string;
  status: string;
  total: number;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
  itens: PedidoItem[];
  pagamento: Pagamento;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CarrinhoItem {
  id: string;
  quantidade: number;
  produtoVariacao: ProdutoVariacao;
  criadoEm: string;
}

export interface Carrinho {
  id: string;
  usuarioId: string;
  itens: CarrinhoItem[];
  criadoEm: string;
  atualizadoEm: string;
}

export interface UserProfile {
  id: string;
  nome: string;
  email: string;
  papel: "USUARIO";
  criadoEm: string;
  atualizadoEm: string;
  enderecos: Endereco[];
  pedidos: Pedido[];
  carrinho: Carrinho;
}
