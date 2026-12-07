// components/Products/RelatedProducts.tsx
import { fetchProdutos, ProdutoAPI } from "@/lib/produtos-service";
import { Button } from "../ui/button";
import { ShoppingCart, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop";

// Componente de Card de Produto Relacionado
function RelatedProductCard({ produto }: { produto: ProdutoAPI }) {
  const preco = parseFloat(produto.preco);
  const precoPromocional = produto.precoPromocional
    ? parseFloat(produto.precoPromocional)
    : undefined;

  const desconto = precoPromocional
    ? Math.round(((preco - precoPromocional) / preco) * 100)
    : 0;

  const finalPrice = precoPromocional || preco;
  const imagemUrl = produto.imagemUrl || FALLBACK_IMAGE;

  return (
    <Link href={`/produto/${produto.slug}`}>
      <div className="bg-white dark:bg-neutral-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer h-full flex flex-col">
        {/* Imagem do Produto */}
        <div className="relative w-full h-64 bg-gray-100 dark:bg-neutral-700 overflow-hidden">
          <Image
            src={imagemUrl}
            alt={produto.nome}
            fill
            className="object-cover hover:scale-110 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 20vw"
          />

          {/* Etiqueta de Desconto */}
          {desconto > 0 && (
            <div className="absolute top-3 right-3 bg-primary-100 text-primary-700 px-2 py-1 rounded text-sm font-bold">
              -{desconto}%
            </div>
          )}

          {/* Badge de Promoção */}
          {produto.emPromocao && (
            <div className="absolute top-3 left-3 bg-primary-500 text-white px-2 py-1 rounded text-xs font-bold">
              PROMOÇÃO
            </div>
          )}
        </div>

        {/* Conteúdo do Card */}
        <div className="flex-1 p-4 flex flex-col">
          {/* Tipo do Produto */}
          {produto.tipo && (
            <p className="text-xs text-primary-500 font-semibold mb-1 uppercase tracking-wide">
              {produto.tipo}
            </p>
          )}

          {/* Nome do Produto */}
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 line-clamp-2 mb-2">
            {produto.nome}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => {
                const filled = i < Math.floor(produto.estrelas);
                return (
                  <Star
                    key={i}
                    size={16}
                    className={filled ? "fill-yellow-400 text-yellow-400" : "text-gray-300 dark:text-gray-600"}
                  />
                );
              })}
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">{produto.estrelas > 0 ? `(${produto.estrelas.toFixed(1)})` : "0.0"}</span>
          </div>

          {/* Preço */}
          <div className="mt-auto">
            {precoPromocional && (
              <p className="text-xs text-gray-400 dark:text-gray-500 line-through">
                R$ {preco.toFixed(2)}
              </p>
            )}
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              R$ {finalPrice.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Botão de Compra */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <Button className="w-full font-semibold" variant="default">
            <ShoppingCart size={18} />
            Comprar
          </Button>
        </div>
      </div>
    </Link>
  );
}

interface RelatedProductsProps {
  currentProductId?: string;
  limit?: number;
}

export default async function RelatedProducts({
  currentProductId,
  limit = 10,
}: RelatedProductsProps) {
  let produtosMostrados: ProdutoAPI[] = [];

  try {
    const response = await fetchProdutos({ limit: limit + 5 });

    let produtos = Array.isArray(response?.produtos) ? response.produtos : [];
    if (currentProductId) {
      produtos = produtos.filter((p) => p.id !== currentProductId);
    }

    produtosMostrados = produtos.slice(0, limit);
  } catch (error) {
    console.error("Erro ao carregar produtos relacionados:", error);
  }

  if (produtosMostrados.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 py-12 rounded-lg">
      {/* Cabeçalho */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 text-center">
          Produtos Relacionados
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-center">
          Produtos que você também pode gostar
        </p>
      </div>

      {/* Grid de Produtos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {produtosMostrados.map((produto) => (
          <RelatedProductCard key={produto.id} produto={produto} />
        ))}
      </div>

      {/* Botão Ver Mais Produtos */}
      <div className="flex justify-center">
        <Link href="/produtos">
          <Button variant="default" className="font-bold px-8 py-3 rounded-lg">
            Ver Mais Produtos
          </Button>
        </Link>
      </div>
    </section>
  );
}
