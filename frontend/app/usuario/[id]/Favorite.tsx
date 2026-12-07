/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks";
import { Heart, Share2, ShoppingCart, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

interface WishlistItem {
  id: string;
  produtoId?: string;
  brand?: string;
  name: string;
  originalPrice?: number;
  price: number;
  discount?: number;
  image?: string;
  addedDate?: string;
  available?: boolean;
  unavailableText?: string;
  [key: string]: any;
}

export default function Favorite() {
  const { favorites, loading, error, removeFavorite } = useFavorites();
  const [favoriteDetails, setFavoriteDetails] = useState<WishlistItem[]>([]);
  const [fetchingDetails, setFetchingDetails] = useState(false);

  // Carregar detalhes dos favoritos quando a lista de favoritos mudar
  useEffect(() => {
    if (favorites.length === 0) {
      setFavoriteDetails([]);
      return;
    }

    // Mapear diretamente a lista de favoritos compartilhada sem refazer a requisição
    try {
      const items = favorites;
      const mappedItems = items.map((item: any) => ({
        id: item.id,
        produtoId: item.id,
        name: item.nome || item.name || "Produto sem nome",
        price:
          typeof item.preco === "string"
            ? parseFloat(item.preco)
            : item.preco || item.price || 0,
        image: item.imagemUrl || item.image || "https://via.placeholder.com/300?text=Produto",
        brand: item.marca || item.brand || "Sem marca",
        discount: item.desconto || item.discount || 0,
        originalPrice: item.precoOriginal || item.originalPrice || item.oldPrice || null,
        available: item.disponivel !== false && (item.disponivel !== undefined ? item.disponivel : true),
        unavailableText: item.unavailableText || "Indisponível",
        addedDate: item.dataCriacao || item.addedDate || new Date().toLocaleDateString("pt-BR"),
      }));

      setFavoriteDetails(mappedItems);
    } catch (err) {
      console.error("Erro ao mapear detalhes dos favoritos:", err);
    }
  }, [favorites.length]);

  const removeItem = async (id: string) => {
    await removeFavorite(id);
    // Atualizar lista de favoritos após remover
    setFavoriteDetails((prev) => prev.filter((item) => item.id !== id));
  };

  const addToCart = (id: string) => {
  };

  const shareWishlist = () => {
  };

  if (loading || fetchingDetails) {
    return (
      <div className="w-full min-h-screen bg-gray-50 dark:bg-neutral-950 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-screen bg-gray-50 dark:bg-neutral-950 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 font-semibold">⚠️ {error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 dark:bg-neutral-950 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Header da Lista de Desejos */}
      <div className="max-w-7xl mx-auto">
        <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
              Lista de Desejos
            </h1>
            <Button
              onClick={shareWishlist}
              variant="outline"
              size="sm"
            >
              <Share2 size={16} />
              Compartilhar
            </Button>
          </div>
          <p className="text-base text-gray-600 dark:text-gray-400">
            {favoriteDetails.length}{" "}
            {favoriteDetails.length === 1 ? "produto" : "produtos"} na sua lista
          </p>
        </div>

        {/* Grid de Produtos - Responsivo */}
        {favoriteDetails.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {favoriteDetails.map((item) => {
              const itemId = item.id || item.produtoId || "";
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow flex flex-col"
                >
                  {/* Imagem do Produto */}
                  <div className="relative bg-gray-100 dark:bg-neutral-700 aspect-square overflow-hidden">
                    <img
                      src={item.image || "/placeholder-shoe-1.jpg"}
                      alt={item.name || "Produto"}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect fill='%23e5e7eb' width='300' height='300'/%3E%3C/svg%3E";
                      }}
                    />

                    {/* Badge de Desconto */}
                    {item.discount && (
                      <div className="absolute top-2 sm:top-3 left-2 sm:left-3 bg-red-600 text-white px-2 py-1 rounded-lg text-xs sm:text-sm font-bold">
                        -{item.discount}%
                      </div>
                    )}

                    {/* Botão de Remover */}
                    <Button
                      onClick={() => removeItem(itemId)}
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-white/90 dark:bg-neutral-700/90 hover:bg-white dark:hover:bg-neutral-600 shadow-md rounded-full"
                      aria-label="Remover da lista de desejos"
                    >
                      <Trash2
                        size={18}
                        className="text-red-600"
                      />
                    </Button>

                    {/* Overlay de Indisponível */}
                    {!item.available && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <div className="bg-white px-3 sm:px-4 py-2 rounded-lg">
                          <p className="text-xs sm:text-sm font-bold text-gray-900">
                            {item.unavailableText}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Informações do Produto */}
                  <div className="p-3 sm:p-4 flex flex-col flex-grow">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1 sm:mb-2">
                      {item.brand || "Sem marca"}
                    </p>
                    <h3 className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white mb-2 sm:mb-3 line-clamp-2 flex-grow">
                      {item.name || "Produto sem nome"}
                    </h3>

                    {/* Preços */}
                    <div className="mb-2 sm:mb-3">
                      {item.originalPrice && item.originalPrice > 0 && (
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-through">
                          R$ {item.originalPrice.toFixed(2).replace(".", ",")}
                        </p>
                      )}
                      <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                        R$ {(item.price || 0).toFixed(2).replace(".", ",")}
                      </p>
                    </div>

                    {/* Data de Adição */}
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 sm:mb-4">
                      {item.addedDate || "Data não disponível"}
                    </p>

                    {/* Botão de Ação */}
                    {item.available !== false ? (
                      <Button
                        onClick={() => addToCart(itemId)}
                        variant="gradient"
                        className="w-full"
                      >
                        <ShoppingCart size={16} />
                        <span className="hidden sm:inline">
                          ADICIONAR AO CARRINHO
                        </span>
                        <span className="sm:hidden">ADICIONAR</span>
                      </Button>
                    ) : (
                      <Button
                        disabled
                        variant="secondary"
                        className="w-full cursor-not-allowed"
                      >
                        AVISAR QUANDO DISPONÍVEL
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Mensagem quando lista vazia */
          <div className="text-center py-12 sm:py-16">
            <Heart size={48} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Sua lista está vazia
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              Adicione produtos à sua lista de desejos para vê-los aqui
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
