// Exemplos de como usar a página de produtos em diferentes partes do app

// 1. Link simples para catálogo
import Link from "next/link";

export function CatalogoLink() {
  return <Link href="/produtos">Ver Catálogo</Link>;
}

// 2. Link com filtro de categoria
export function CalcadosLink() {
  return <Link href="/produtos?categoria=calcados&limit=12">Ver Calçados</Link>;
}

// 3. Link com promoções apenas
export function PromocoesLink() {
  return <Link href="/produtos?emPromocao=true&limit=12">Ver Promoções</Link>;
}

// 4. Link com faixa de preço
export function ProdutosEconomicosLink() {
  return (
    <Link href="/produtos?precoMin=0&precoMax=300&limit=12">
      Produtos até R$ 300
    </Link>
  );
}

// 5. Link com busca específica
export function BuscaLink({ query }: { query: string }) {
  return (
    <Link href={`/produtos?q=${encodeURIComponent(query)}&limit=12`}>
      Buscar: {query}
    </Link>
  );
}

// 6. Usando useRouter para navegação programática
("use client");

import { useRouter } from "next/navigation";

export function FiltroButton() {
  const router = useRouter();

  const aplicarFiltro = () => {
    const params = new URLSearchParams();
    params.append("categoria", "calcados");
    params.append("precoMin", "200");
    params.append("precoMax", "500");
    params.append("emEstoque", "true");
    params.append("limit", "12");

    router.push(`/produtos?${params.toString()}`);
  };

  return (
    <button onClick={aplicarFiltro}>
      Filtrar Calçados entre R$200 e R$500 em Estoque
    </button>
  );
}

// 7. Exemplo em componente de card com redirecionamento
("use client");

export function CategoriaMasculinoCard() {
  const router = useRouter();

  const verProdutos = () => {
    router.push("/produtos?categoria=calcados&limit=12");
  };

  return (
    <div onClick={verProdutos} className="cursor-pointer">
      <img src="..." alt="Calçados Masculinos" />
      <h3>Calçados Masculinos</h3>
      <button>Ver Produtos</button>
    </div>
  );
}

// 8. Exemplo com navegação por preço dinâmico
export function FaixaPrecoDinamica() {
  const faixas = [
    { min: 0, max: 200, label: "Até R$ 200" },
    { min: 200, max: 500, label: "R$ 200 a R$ 500" },
    { min: 500, max: 1000, label: "R$ 500 a R$ 1000" },
    { min: 1000, max: Infinity, label: "Acima de R$ 1000" },
  ];

  return (
    <div>
      {faixas.map((faixa) => (
        <Link
          key={faixa.label}
          href={
            faixa.max === Infinity
              ? `/produtos?precoMin=${faixa.min}&limit=12`
              : `/produtos?precoMin=${faixa.min}&precoMax=${faixa.max}&limit=12`
          }
        >
          {faixa.label}
        </Link>
      ))}
    </div>
  );
}

// 9. Componente de navegação com múltiplos parâmetros
("use client");

import { useState } from "react";

export function PesquisaAvancada() {
  const router = useRouter();
  const [termo, setTermo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [precoMin, setPrecoMin] = useState("");
  const [precoMax, setPrecoMax] = useState("");

  const buscar = () => {
    const params = new URLSearchParams();

    if (termo) params.append("q", termo);
    if (categoria) params.append("categoria", categoria);
    if (precoMin) params.append("precoMin", precoMin);
    if (precoMax) params.append("precoMax", precoMax);

    params.append("limit", "12");
    params.append("page", "1");

    router.push(`/produtos?${params.toString()}`);
  };

  return (
    <div>
      <input
        value={termo}
        onChange={(e) => setTermo(e.target.value)}
        placeholder="Produto"
      />
      <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
        <option value="">Categoria</option>
        <option value="calcados">Calçados</option>
        <option value="bolsas">Bolsas</option>
      </select>
      <input
        type="number"
        value={precoMin}
        onChange={(e) => setPrecoMin(e.target.value)}
        placeholder="Preço Mínimo"
      />
      <input
        type="number"
        value={precoMax}
        onChange={(e) => setPrecoMax(e.target.value)}
        placeholder="Preço Máximo"
      />
      <button onClick={buscar}>Buscar</button>
    </div>
  );
}

// 10. Função helper para construir URLs de filtro
export function buildProductsUrl(filters: {
  page?: number;
  limit?: number;
  q?: string;
  categoria?: string;
  emPromocao?: boolean;
  precoMin?: number;
  precoMax?: number;
  tamanho?: string;
  emEstoque?: boolean;
}): string {
  const params = new URLSearchParams();

  if (filters.page) params.append("page", filters.page.toString());
  if (filters.limit) params.append("limit", filters.limit.toString());
  if (filters.q) params.append("q", filters.q);
  if (filters.categoria) params.append("categoria", filters.categoria);
  if (filters.emPromocao) params.append("emPromocao", "true");
  if (filters.precoMin) params.append("precoMin", filters.precoMin.toString());
  if (filters.precoMax) params.append("precoMax", filters.precoMax.toString());
  if (filters.tamanho) params.append("tamanho", filters.tamanho);
  if (filters.emEstoque) params.append("emEstoque", "true");

  return `/produtos?${params.toString()}`;
}

// Uso:
// <Link href={buildProductsUrl({ categoria: 'calcados', limit: 12 })}>
//   Calçados
// </Link>
