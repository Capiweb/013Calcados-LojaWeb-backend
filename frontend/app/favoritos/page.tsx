"use client";

import AuthGuard from "@/components/auth/AuthGuard";
import { Produto } from "@/components/CardProduto/typeProduto";
import { FavoritosPageLoading } from "@/components/LoadingPages";
import ProductCardBasic from "@/components/Products/ProductCardBasic";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

function FavoritosContent() {
  const [favoriteProducts, setFavoriteProducts] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFavoritos = async () => {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("authToken") || localStorage.getItem("token")
          : null;

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/favorites", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Erro ${res.status}`);
        }

        const data = await res.json();
        const items: any[] = Array.isArray(data) ? data : data.favorites ?? [];

        const produtos: Produto[] = items.map((fav: any) => {
          const preco = parseFloat(fav.preco ?? fav.price ?? 0);
          const precoPromocional = fav.precoPromocional
            ? parseFloat(fav.precoPromocional)
            : undefined;
          return {
            id: fav.id,
            href: `/produto/${fav.slug}`,
            images: [
              fav.imagemUrl ||
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop",
            ],
            title: fav.nome,
            category: "Produtos",
            price: precoPromocional ?? preco,
            oldPrice: precoPromocional ? preco : undefined,
            rating: fav.estrelas ?? 0,
            badgeTop: fav.emPromocao ? "Promoção" : undefined,
            badgeBottom: fav.emPromocao ? ["Em Promoção"] : undefined,
            discountLabel:
              fav.emPromocao && precoPromocional
                ? `-${Math.round(((preco - precoPromocional) / preco) * 100)}%`
                : undefined,
          };
        });

        setFavoriteProducts(produtos);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao carregar favoritos");
      } finally {
        setLoading(false);
      }
    };

    fetchFavoritos();
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      {/* Carregamento da página inteira */}
      {loading && favoriteProducts.length === 0 && !error ? (
        <FavoritosPageLoading />
      ) : (
        <>
          <div className="bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-700">
            <div className="container mx-auto px-4 py-6">
              <div className="flex items-center gap-3 mb-2">
                <Heart
                  className="text-primary-500"
                  size={32}
                  fill="currentColor"
                />
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white font-petra">
                  Meus Favoritos
                </h1>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {favoriteProducts.length} produto(s) adicionado(s) aos favoritos
              </p>
            </div>
          </div>

          <div className="container mx-auto px-4 py-8">
            {/* Mensagens de status */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                ⚠️ {error}
              </div>
            )}

            {/* Vazio */}
            {!loading && favoriteProducts.length === 0 && !error && (
              <div className="flex justify-center items-center min-h-96">
                <div className="text-center">
                  <Heart
                    className="mx-auto mb-4 text-gray-300"
                    size={64}
                    strokeWidth={1}
                  />
                  <p className="text-xl text-gray-600 dark:text-gray-400 font-petra mb-2">
                    Nenhum produto favoritado
                  </p>
                  <p className="text-gray-500 dark:text-gray-400">
                    Adicione produtos aos favoritos para vê-los aqui!
                  </p>
                </div>
              </div>
            )}

            {/* Grid de produtos favoritos */}
            {!loading && favoriteProducts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {favoriteProducts.map((produto) => (
                  <ProductCardBasic key={produto.id} produto={produto} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function FavoritosPage() {
  return (
    <AuthGuard requireAuth={true} redirectTo="/login">
      <FavoritosContent />
    </AuthGuard>
  );
}
