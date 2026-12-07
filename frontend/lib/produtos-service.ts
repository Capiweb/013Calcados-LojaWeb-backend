import { Produto } from "@/components/CardProduto/typeProduto";

// Imagem padrão para fallback quando a API falha
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop";

export interface ProdutoAPI {
  id: string;
  nome: string;
  slug: string;
  imagemUrl: string;
  preco: string;
  estrelas: number;
  emPromocao?: boolean;
  precoPromocional?: string;
  tipo?: string;
}

export interface ProdutosResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  produtos: ProdutoAPI[];
}

interface ProdutosFilters {
  q?: string;
  categoria?: string;
  page?: number;
  limit?: number;
  emPromocao?: string;
  precoMin?: number;
  precoMax?: number;
  tamanho?: string;
  emEstoque?: boolean;
}

// ---------------------------------------------------------------------------
// SERVER-SIDE fetch — calls the backend directly (no proxy hop).
// Only use this in Server Components or Route Handlers.
// ---------------------------------------------------------------------------
export async function fetchProdutosServer(
  filters: ProdutosFilters = {},
): Promise<ProdutosResponse> {
  const backendUrl = (
    process.env.KEP_API ||
    "https://zero13calcados-lojaweb-backend.onrender.com"
  ).replace(/\/$/, "");

  const params = new URLSearchParams();
  if (filters.q) params.append("q", filters.q);
  if (filters.categoria && filters.categoria !== "Todos")
    params.append("categoria", filters.categoria);
  if (filters.page) params.append("page", filters.page.toString());
  if (filters.limit) params.append("limit", filters.limit.toString());
  if (filters.emPromocao) params.append("emPromocao", filters.emPromocao);
  if (filters.precoMin) params.append("precoMin", filters.precoMin.toString());
  if (filters.precoMax) params.append("precoMax", filters.precoMax.toString());
  if (filters.tamanho) params.append("tamanho", filters.tamanho);
  if (filters.emEstoque) params.append("emEstoque", "true");

  const url = `${backendUrl}/api/products?${params.toString()}`;

  try {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 }, // cache por 60s — produtos mudam pouco
    });
    if (!res.ok) throw new Error(`Backend error: ${res.status}`);
    return res.json() as Promise<ProdutosResponse>;
  } catch (err) {
    console.error("[fetchProdutosServer] error:", err);
    return { page: 1, limit: 30, total: 0, totalPages: 0, produtos: [] };
  }
}

// ---------------------------------------------------------------------------
// CLIENT-SIDE fetch — vai pelo proxy /api/products para ocultar o backend.
// Use em Client Components (useEffect).
// ---------------------------------------------------------------------------
export async function fetchProdutos(
  filters: ProdutosFilters = {},
): Promise<ProdutosResponse> {
  try {
    const params = new URLSearchParams();
    if (filters.q) params.append("q", filters.q);
    if (filters.categoria) params.append("categoria", filters.categoria);
    if (filters.page) params.append("page", filters.page.toString());
    if (filters.limit) params.append("limit", filters.limit.toString());

    const url = `/api/products?${params.toString()}`;

    const response = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    return response.json() as Promise<ProdutosResponse>;
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);
    return { page: 1, limit: 10, total: 0, totalPages: 0, produtos: [] };
  }
}

// Converter ProdutoAPI para Produto (estrutura esperada pelo frontend)
export function convertProdutoAPIToProduto(api: ProdutoAPI): Produto {
  const preco = parseFloat(api.preco);
  const precoPromocional = api.precoPromocional
    ? parseFloat(api.precoPromocional)
    : undefined;

  // Usar fallback se a imagem não estiver disponível
  const mainImage = api.imagemUrl || FALLBACK_IMAGE;

  return {
    id: api.id,
    href: `/produto/${api.slug}`,
    images: [mainImage],
    title: api.nome,
    category: "Produtos", // A API não retorna categoria, usar genérico
    price: precoPromocional || preco,
    oldPrice: precoPromocional ? preco : undefined,
    rating: api.estrelas ?? 0,
    badgeTop: api.emPromocao ? "Promoção" : undefined,
    badgeBottom: api.emPromocao ? ["Em Promoção"] : undefined,
    discountLabel: api.emPromocao
      ? `-${Math.round(
          ((preco - (precoPromocional || preco)) / preco) * 100,
        )}% OFF`
      : undefined,
  };
}

export async function fetchProdutoById(id: string): Promise<Produto | null> {
  try {
    const response = await fetchProdutos({ limit: 100 });
    const produtoApi = response.produtos.find((p) => p.id === id);
    return produtoApi ? convertProdutoAPIToProduto(produtoApi) : null;
  } catch (error) {
    console.error("Erro ao buscar produto:", error);
    return null;
  }
}
