/**
 * API Route: GET /api/products/variacoes/todas
 * Retorna todas as variações disponíveis de todos os produtos
 *
 * Estratégia:
 * 1. Busca todos os produtos do backend com limit alto
 * 2. Extrai todas as variações
 * 3. Remove duplicatas
 * 4. Retorna como array
 *
 * Resposta 200: Array de variações
 * [
 *   {
 *     id: string,
 *     tipoTamanho: string,
 *     tamanho: string,
 *     estoque: number,
 *     sku: string,
 *     cores: string[],
 *     criadoEm: string
 *   }
 * ]
 *
 * Autenticação: pública
 */

import { NextResponse } from "next/server";

interface Variacao {
  id: string;
  tipoTamanho: string;
  tamanho: string;
  estoque: number;
  sku: string;
  cores: string[];
  criadoEm: string;
}

interface Produto {
  id: string;
  variacoes: Variacao[];
}

interface ProdutosResponse {
  produtos: Produto[];
  total: number;
}

export async function GET() {
  try {
    const backendUrl = process.env.KEP_API;

    if (!backendUrl) {
      console.error("❌ KEP_API não configurada");
      // Retornar fallback com tamanhos padrão
      const tamanhosPadrao: Variacao[] = [
        {
          id: "t35",
          tipoTamanho: "Sapato",
          tamanho: "35",
          estoque: 0,
          sku: "default-35",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t36",
          tipoTamanho: "Sapato",
          tamanho: "36",
          estoque: 0,
          sku: "default-36",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t37",
          tipoTamanho: "Sapato",
          tamanho: "37",
          estoque: 0,
          sku: "default-37",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t38",
          tipoTamanho: "Sapato",
          tamanho: "38",
          estoque: 0,
          sku: "default-38",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t39",
          tipoTamanho: "Sapato",
          tamanho: "39",
          estoque: 0,
          sku: "default-39",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t40",
          tipoTamanho: "Sapato",
          tamanho: "40",
          estoque: 0,
          sku: "default-40",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t41",
          tipoTamanho: "Sapato",
          tamanho: "41",
          estoque: 0,
          sku: "default-41",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t42",
          tipoTamanho: "Sapato",
          tamanho: "42",
          estoque: 0,
          sku: "default-42",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t43",
          tipoTamanho: "Sapato",
          tamanho: "43",
          estoque: 0,
          sku: "default-43",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t44",
          tipoTamanho: "Sapato",
          tamanho: "44",
          estoque: 0,
          sku: "default-44",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
        {
          id: "t45",
          tipoTamanho: "Sapato",
          tamanho: "45",
          estoque: 0,
          sku: "default-45",
          cores: [],
          criadoEm: new Date().toISOString(),
        },
      ];
      return NextResponse.json(tamanhosPadrao, { status: 200 });
    }

    // Remover trailing slash se existir
    const cleanUrl = backendUrl.replace(/\/$/, "");

    // Estratégia 1: Tentar o endpoint específico de variações
    let response = await fetch(`${cleanUrl}/api/products/variacoes/todas`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(data, { status: 200 });
    }

    // Estratégia 2: Tentar extrair do endpoint /api/products
    response = await fetch(`${cleanUrl}/api/products?page=1&limit=1000`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (response.ok) {
      const produtosData: ProdutosResponse = await response.json();

      // Extrair todas as variações de todos os produtos
      const todasVariacoes: Variacao[] = [];
      const variacoesPorSku = new Map<string, Variacao>();

      for (const produto of produtosData.produtos || []) {
        if (produto.variacoes && Array.isArray(produto.variacoes)) {
          for (const variacao of produto.variacoes) {
            // Usar SKU como chave única para evitar duplicatas
            if (!variacoesPorSku.has(variacao.sku)) {
              variacoesPorSku.set(variacao.sku, variacao);
              todasVariacoes.push(variacao);
            }
          }
        }
      }

      return NextResponse.json(todasVariacoes, { status: 200 });
    }

    // Estratégia 3: Fallback com tamanhos padrão
    const tamanhosPadrao: Variacao[] = [
      {
        id: "t35",
        tipoTamanho: "Sapato",
        tamanho: "35",
        estoque: 0,
        sku: "default-35",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t36",
        tipoTamanho: "Sapato",
        tamanho: "36",
        estoque: 0,
        sku: "default-36",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t37",
        tipoTamanho: "Sapato",
        tamanho: "37",
        estoque: 0,
        sku: "default-37",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t38",
        tipoTamanho: "Sapato",
        tamanho: "38",
        estoque: 0,
        sku: "default-38",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t39",
        tipoTamanho: "Sapato",
        tamanho: "39",
        estoque: 0,
        sku: "default-39",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t40",
        tipoTamanho: "Sapato",
        tamanho: "40",
        estoque: 0,
        sku: "default-40",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t41",
        tipoTamanho: "Sapato",
        tamanho: "41",
        estoque: 0,
        sku: "default-41",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t42",
        tipoTamanho: "Sapato",
        tamanho: "42",
        estoque: 0,
        sku: "default-42",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t43",
        tipoTamanho: "Sapato",
        tamanho: "43",
        estoque: 0,
        sku: "default-43",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t44",
        tipoTamanho: "Sapato",
        tamanho: "44",
        estoque: 0,
        sku: "default-44",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t45",
        tipoTamanho: "Sapato",
        tamanho: "45",
        estoque: 0,
        sku: "default-45",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
    ];

    return NextResponse.json(tamanhosPadrao, { status: 200 });
  } catch (error) {
    console.error("❌ Erro ao buscar variações:", error);

    // Retornar tamanhos padrão mesmo em erro
    const tamanhosPadrao: Variacao[] = [
      {
        id: "t35",
        tipoTamanho: "Sapato",
        tamanho: "35",
        estoque: 0,
        sku: "default-35",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t36",
        tipoTamanho: "Sapato",
        tamanho: "36",
        estoque: 0,
        sku: "default-36",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t37",
        tipoTamanho: "Sapato",
        tamanho: "37",
        estoque: 0,
        sku: "default-37",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t38",
        tipoTamanho: "Sapato",
        tamanho: "38",
        estoque: 0,
        sku: "default-38",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t39",
        tipoTamanho: "Sapato",
        tamanho: "39",
        estoque: 0,
        sku: "default-39",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t40",
        tipoTamanho: "Sapato",
        tamanho: "40",
        estoque: 0,
        sku: "default-40",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t41",
        tipoTamanho: "Sapato",
        tamanho: "41",
        estoque: 0,
        sku: "default-41",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t42",
        tipoTamanho: "Sapato",
        tamanho: "42",
        estoque: 0,
        sku: "default-42",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t43",
        tipoTamanho: "Sapato",
        tamanho: "43",
        estoque: 0,
        sku: "default-43",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t44",
        tipoTamanho: "Sapato",
        tamanho: "44",
        estoque: 0,
        sku: "default-44",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
      {
        id: "t45",
        tipoTamanho: "Sapato",
        tamanho: "45",
        estoque: 0,
        sku: "default-45",
        cores: [],
        criadoEm: new Date().toISOString(),
      },
    ];

    return NextResponse.json(tamanhosPadrao, { status: 200 });
  }
}
