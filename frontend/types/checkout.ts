/* eslint-disable @typescript-eslint/no-explicit-any */
// @/types/checkout.ts

export interface EnderecoEntrega {
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface ItemPedido {
  produtoNome?: string;
  sku?: string;
  nome?: string;
  quantidade: number;
  preco: number;
  tamanho?: string;
  [key: string]: any;
}

export interface PedidoResumo {
  itens: ItemPedido[];
  subtotal: number;
  frete: number;
  total: number;
  [key: string]: any;
}

export interface OpcaoFrete {
  servico: string;
  nome: string;
  preco: number;
  prazoTexto: string;
  [key: string]: any;
}

export interface CartItem {
  id: string;
  quantidade: number;
  produtoVariacao?: {
    id: string;
    sku: string;
    tamanho: string;
    preco: number;
    produto?: {
      preco: string | number;
      nome?: string;
    };
  };
  produtoNome?: string;
  preco?: number;
  [key: string]: any;
}
export interface DadosFreteCheckout {
  cep: string;
  preco?: number;
  prazoTexto?: string;
  nome?: string;
  servico?: string;
  opcaoSelecionada?: OpcaoFrete;
  // ... outros campos
}
