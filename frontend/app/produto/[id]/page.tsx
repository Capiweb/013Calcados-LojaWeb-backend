// app/produto/[id]/page.tsx - Página de produto
import { ProductDetailWrapper } from "@/components/componentsproductsection/ProductDetailWrapper";
import { ProductDetailPageLoading } from "@/components/LoadingPages";
import { Suspense } from "react";
import ProductReviewsWrapper from "../../../components/Products/ProductReviewsWrapper";
import RelatedProducts from "../../../components/Products/RelatedProducts";

// Imagem padrão para fallback quando a API falha
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop";

// Interfaces
interface Variacao {
  id: string;
  tipoTamanho: string;
  tamanho: string;
  estoque: number;
  sku: string;
  cores: string[];
  criadoEm: string;
}

interface Categoria {
  id: string;
  nome: string;
  slug: string;
}

interface ProdutoAPI {
  id: string;
  nome: string;
  descricao: string;
  preco: string | number;
  emPromocao: boolean;
  precoPromocional?: string | number;
  slug: string;
  imagemUrl: string;
  imagemUrls?: string[];
  categoria: Categoria;
  variacoes?: Variacao[];
  criadoEm: string;
  atualizadoEm: string;
}

// Helpers
function extractSizes(variacoes?: Variacao[]): string[] {
  const sizes = new Set<string>();
  if (!variacoes || !Array.isArray(variacoes)) return Array.from(sizes);
  variacoes.forEach((v) => {
    if (v?.tamanho) sizes.add(v.tamanho);
  });
  return Array.from(sizes).sort();
}

function extractColors(variacoes?: Variacao[]): string[] {
  const colors = new Set<string>();
  if (!variacoes || !Array.isArray(variacoes)) return Array.from(colors);
  variacoes.forEach((v) => {
    v?.cores?.forEach((cor) => {
      if (cor) colors.add(cor);
    });
  });
  return Array.from(colors).sort();
}

function getMaxStock(variacoes?: Variacao[]): number {
  if (!variacoes || !Array.isArray(variacoes) || variacoes.length === 0) {
    return 15;
  }
  return variacoes.reduce((max, v) => Math.max(max, v?.estoque || 0), 0);
}

function convertToProductCardProps(produtoAPI: ProdutoAPI) {
  const preco =
    typeof produtoAPI.preco === "string"
      ? parseFloat(produtoAPI.preco)
      : produtoAPI.preco || 0;

  const precoPromocional = produtoAPI.precoPromocional
    ? typeof produtoAPI.precoPromocional === "string"
      ? parseFloat(produtoAPI.precoPromocional)
      : produtoAPI.precoPromocional
    : undefined;

  const desconto =
    precoPromocional && preco > 0
      ? Math.round(((preco - precoPromocional) / preco) * 100)
      : 0;

  const mainImage = produtoAPI.imagemUrl || FALLBACK_IMAGE;
  const variacoes = produtoAPI.variacoes || [];
  const sizes = extractSizes(variacoes);
  const colors = extractColors(variacoes);
  const maxStock = getMaxStock(variacoes);

  const categoryMap: { [key: string]: "MASCULINO" | "FEMININO" } = {
    feminino: "FEMININO",
    masculino: "MASCULINO",
  };
  const categorySlug = produtoAPI.categoria?.slug?.toLowerCase() || "masculino";
  const category = categoryMap[categorySlug] || "MASCULINO";

  return {
    id: produtoAPI.id,
    category,
    name: produtoAPI.nome,
    brand: produtoAPI.categoria?.nome || produtoAPI.nome.split(" ")[0],
    description:
      produtoAPI.descricao || `Produto: ${produtoAPI.nome}. Qualidade premium.`,
    price: precoPromocional || preco,
    originalPrice: precoPromocional ? preco : undefined,
    discount: desconto > 0 ? desconto : undefined,
    rating: 4.5,
    reviewCount: 0,
    colors: colors.length > 0 ? colors : ["Padrão"],
    sizes: sizes.length > 0 ? sizes : ["U"],
    // If backend provides imagemUrls array, use it (all images). Otherwise use single imagemUrl.
    mainImage:
      (Array.isArray(produtoAPI.imagemUrls) && produtoAPI.imagemUrls[0]) || mainImage,
    thumbnailImages: Array.isArray(produtoAPI.imagemUrls) && produtoAPI.imagemUrls.length > 0
      ? produtoAPI.imagemUrls
      : [mainImage],
    features: [],
    freeShippingThreshold: 299,
    maxStock: maxStock > 0 ? maxStock : 15,
    variacoes,
  };
}

// Busca produto por slug. Server-side tenta consultar BACKEND direto quando configurado.
async function getProductBySlug(slug: string) {
  try {
    // Default: call frontend proxy route
    let fetchUrl = `/api/products/${slug}`;

    if (typeof window === "undefined") {
      // Prefer explicit backend URL env var; fall back to other known envs.
      const backendBase =
        process.env.NEXT_PUBLIC_BACKEND_URL || process.env.KEP_API || process.env.NEXT_PUBLIC_BACKEND_API || "";
      if (backendBase) {
        const clean = backendBase.endsWith("/") ? backendBase.slice(0, -1) : backendBase;
        fetchUrl = `${clean}/api/products/${slug}`;
      } else {
        const hostEnv = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_URL || process.env.NEXTAUTH_URL;
        const baseUrl = hostEnv ? (hostEnv.startsWith("http") ? hostEnv : `https://${hostEnv}`) : "http://localhost:3000";
        
        fetchUrl = `${baseUrl}/api/products/${slug}`;
      }
    }

        
  const response = await fetch(fetchUrl, { cache: "no-store", headers: { Accept: "application/json" } });

    if (response.ok) {
      try {
        const produto = await response.json();
        if (produto && produto.slug && produto.slug === slug) {
          return convertToProductCardProps(produto as ProdutoAPI);
        }
        
      } catch (err) {
        // Handle non-JSON response
      }
    }

    // Fallback: fetch list and find by slug
    let fallbackFetchUrl = `/api/proxy?path=/api/products&limit=1000`;
    if (typeof window === "undefined") {
      const backendBase =
        process.env.NEXT_PUBLIC_BACKEND_URL || process.env.KEP_API || process.env.NEXT_PUBLIC_BACKEND_API || "";
      if (backendBase) {
        const clean = backendBase.endsWith("/") ? backendBase.slice(0, -1) : backendBase;
        fallbackFetchUrl = `${clean}/api/products?limit=1000`;
      } else {
        const hostEnv = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_URL || process.env.NEXTAUTH_URL;
        const baseUrl = hostEnv ? (hostEnv.startsWith("http") ? hostEnv : `https://${hostEnv}`) : "http://localhost:3000";
        
        fallbackFetchUrl = `${baseUrl}/api/proxy?path=/api/products&limit=1000`;
      }
    }

        
  const fallbackResponse = await fetch(fallbackFetchUrl, { cache: "no-store" });
    if (!fallbackResponse.ok) throw new Error(`Erro ao buscar produtos: ${fallbackResponse.status}`);
    const data = await fallbackResponse.json();
    const produto = data.produtos?.find((p: ProdutoAPI) => p.slug === slug);
    if (produto) return convertToProductCardProps(produto);
    return null;
  } catch (error) {
    console.error("Erro ao buscar produto:", error);
    return null;
  }
}

interface PageProps {
  params: Promise<{ id: string }>;
}

// Force dynamic rendering so Next.js does not serve a cached SSR page when a
// product was recently created. This avoids showing a stale "Produto não encontrado".
export const dynamic = "force-dynamic";

export default async function ProdutoPage({ params }: PageProps) {
  const { id } = await params; // id here is the slug
  const product = await getProductBySlug(id);
    

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Produto não encontrado</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Desculpe, o produto que você está procurando não existe.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 dark:bg-neutral-950 min-h-screen">
      <Suspense fallback={<ProductDetailPageLoading />}>
        <ProductDetailWrapper productId={product.id}>
          <div className="mt-12">
            <ProductReviewsWrapper productId={product.id} productName={product.name} />
          </div>
          <div className="mt-12">
            <RelatedProducts currentProductId={product.id} limit={15} />
          </div>
        </ProductDetailWrapper>
      </Suspense>
    </div>
  );
}

export async function generateStaticParams() {
  // Retorna array vazio pois vamos usar ISR (Incremental Static Regeneration)
  return [];
}

export const dynamicParams = true;
