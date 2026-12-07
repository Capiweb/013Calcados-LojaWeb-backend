/**
 * API Route: GET /api/products/filters
 * Extrai filtros disponíveis dos produtos (tamanhos e faixas de preço)
 *
 * Query params (opcionais):
 * - page: número da página (default: 1)
 * - limit: itens por página (default: 1000)
 * - q: busca por nome
 * - categoria: slug da categoria
 * - emPromocao: true/false
 * - precoMin: preço mínimo
 * - precoMax: preço máximo
 * - tamanho: filtra por tamanho específico
 * - emEstoque: true/false
 *
 * Exemplo:
 * /api/products/filters?categoria=tenis&precoMin=200&precoMax=500
 * /api/products/filters?q=runner&emPromocao=true
 */

import { NextRequest, NextResponse } from "next/server";

interface Produto {
  preco: number;
  variacoes: Array<{
    tamanho: string;
  }>;
}

interface ProdutosResponse {
  produtos: Produto[];
}

export async function GET(request: NextRequest) {
  try {
    const backendUrl = process.env.KEP_API;

    // Pegar query parameters da requisição
    const searchParams = request.nextUrl.searchParams;

    // Construir URL com os query params passados
    const queryString = new URLSearchParams();

    // Adicionar parâmetros padrão
    queryString.append("page", searchParams.get("page") || "1");
    queryString.append("limit", searchParams.get("limit") || "1000");

    // Adicionar parâmetros de filtro se fornecidos
    if (searchParams.get("q")) queryString.append("q", searchParams.get("q")!);
    if (searchParams.get("categoria"))
      queryString.append("categoria", searchParams.get("categoria")!);
    if (searchParams.get("precoMin"))
      queryString.append("precoMin", searchParams.get("precoMin")!);
    if (searchParams.get("precoMax"))
      queryString.append("precoMax", searchParams.get("precoMax")!);
    if (searchParams.get("emPromocao"))
      queryString.append("emPromocao", searchParams.get("emPromocao")!);
    if (searchParams.get("tamanho"))
      queryString.append("tamanho", searchParams.get("tamanho")!);
    if (searchParams.get("emEstoque"))
      queryString.append("emEstoque", searchParams.get("emEstoque")!);

    const url = `${backendUrl}/products?${queryString.toString()}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.warn(
        `⚠️ Backend retornou ${response.status}, usando dados padrão`,
      );
      return NextResponse.json(getDefaultFilters());
    }

    const data: ProdutosResponse = await response.json();

    // Extrair tamanhos únicos
    const tamanhosSet = new Set<string>();
    const precosArray: number[] = [];

    if (data.produtos && Array.isArray(data.produtos)) {
      data.produtos.forEach((produto) => {
        // Coletar tamanhos
        if (produto.variacoes && Array.isArray(produto.variacoes)) {
          produto.variacoes.forEach((variacao) => {
            if (variacao.tamanho) {
              tamanhosSet.add(variacao.tamanho);
            }
          });
        }

        // Coletar preços
        if (produto.preco) {
          precosArray.push(produto.preco);
        }
      });
    }

    // Converter tamanhos em array e ordenar
    let tamanhos = Array.from(tamanhosSet)
      .sort((a, b) => {
        const numA = parseInt(a);
        const numB = parseInt(b);
        if (!isNaN(numA) && !isNaN(numB)) {
          return numA - numB;
        }
        return a.localeCompare(b);
      })
      .map((tamanho, index) => ({
        id: `${index + 1}`,
        tamanho,
      }));

    // Se não extraiu tamanhos, usar os padrões
    if (tamanhos.length === 0) {
      tamanhos = getDefaultFilters().tamanhos;
    }

    // Calcular faixas de preço dinamicamente
    const faixasPreco =
      precosArray.length > 0
        ? generatePriceBands(precosArray)
        : getDefaultFilters().faixasPreco;

    return NextResponse.json({
      tamanhos,
      faixasPreco,
    });
  } catch (error) {
    console.error("❌ Erro ao buscar filtros:", error);
    return NextResponse.json(getDefaultFilters());
  }
}

function getDefaultFilters() {
  return {
    tamanhos: [
      { id: "1", tamanho: "26" },
      { id: "2", tamanho: "27" },
      { id: "3", tamanho: "28" },
      { id: "4", tamanho: "29" },
      { id: "5", tamanho: "30" },
      { id: "6", tamanho: "31" },
      { id: "7", tamanho: "32" },
      { id: "8", tamanho: "33" },
      { id: "9", tamanho: "34" },
      { id: "10", tamanho: "35" },
      { id: "11", tamanho: "36" },
      { id: "12", tamanho: "37" },
      { id: "13", tamanho: "38" },
      { id: "14", tamanho: "39" },
      { id: "15", tamanho: "40" },
      { id: "16", tamanho: "41" },
      { id: "17", tamanho: "42" },
      { id: "18", tamanho: "43" },
      { id: "19", tamanho: "44" },
      { id: "20", tamanho: "45" },
    ],
    faixasPreco: [
      { label: "Até R$ 100", min: 0, max: 100 },
      { label: "R$ 100 - R$ 500", min: 100, max: 500 },
      { label: "R$ 500 - R$ 900", min: 500, max: 900 },
      { label: "R$ 800 - R$ 900", min: 800, max: 900 },
      { label: "Acima de R$ 600", min: 600, max: 99999 },
    ],
  };
}

function generatePriceBands(
  prices: number[],
): Array<{ label: string; min: number; max: number }> {
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const bands = [];

  // Faixa até 100
  if (maxPrice >= 100) {
    bands.push({ label: "Até R$ 100", min: minPrice, max: 100 });
  }

  // Faixa 100-500
  if (maxPrice >= 100) {
    bands.push({ label: "R$ 100 - R$ 500", min: 100, max: 500 });
  }

  // Faixa 500-900
  if (maxPrice >= 500) {
    bands.push({ label: "R$ 500 - R$ 900", min: 500, max: 900 });
  }

  // Faixa acima de 900
  if (maxPrice > 900) {
    bands.push({ label: `Acima de R$ 900`, min: 900, max: maxPrice });
  }

  return bands.length > 0 ? bands : getDefaultFilters().faixasPreco;
}
