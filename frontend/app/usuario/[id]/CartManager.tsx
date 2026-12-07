/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks";
import { ShoppingCart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface CartManagerProps {
  carrinho?: any;
}

export default function CartManager({
  carrinho: propCarrinho,
}: CartManagerProps) {
  const { cart, isLoading, error, removeFromCart } = useCart();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Usa carrinho da prop se fornecido, senão usa do hook
  const displayCarrinho = propCarrinho || cart;

  const shouldShowLoading = isLoading && !propCarrinho;
  const shouldShowError = error && !propCarrinho;

  const handleRemoveItem = async (itemId: string) => {
    setDeletingId(itemId);
    await removeFromCart(itemId);
    setDeletingId(null);
  };

  if (shouldShowLoading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-0">
  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] px-4 sm:px-6.5 py-12">
          <div className="flex justify-center items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          </div>
          <p className="text-center mt-4 text-[#495565] text-sm">
            Carregando seu carrinho...
          </p>
        </div>
      </div>
    );
  }

  if (shouldShowError) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-0">
  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-red-200 px-4 sm:px-6.5 py-6">
          <p className="text-red-600 font-semibold">⚠️ {error}</p>
          <p className="text-red-500 text-sm mt-2">
            Tente fazer login novamente ou entre em contato com o suporte.
          </p>
        </div>
      </div>
    );
  }

  const items = displayCarrinho?.itens || [];
  const total = displayCarrinho?.total || 0;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-0">
      {/* Header */}
  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-4 mb-6">
        <h2 className="text-[#101727] text-xl sm:text-2xl font-bold font-poppins mb-2">
          Meu Carrinho
        </h2>
        <p className="text-[#495565] text-sm sm:text-base font-normal font-roboto">
          {items.length} {items.length === 1 ? "item" : "itens"} no carrinho
        </p>
      </div>

      {/* Cart Content */}
      {items.length === 0 ? (
  <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] px-4 sm:px-6.5 py-12 text-center">
          <ShoppingCart className="w-10 sm:w-12 h-10 sm:h-12 text-[#697282] mx-auto mb-4 opacity-50" />
          <p className="text-[#495565] text-sm sm:text-base font-normal font-roboto mb-6">
            Seu carrinho está vazio
          </p>
          <Link
            href="/produtos"
            className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-b from-primary-500 to-primary-600 text-white rounded-lg hover:opacity-90 transition font-semibold font-roboto text-sm uppercase"
          >
            <ShoppingCart className="w-4 h-4" />
            Ir para Produtos
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {items.map((item: any) => {
              const produto = item.produtoVariacao?.produto;
              const variacao = item.produtoVariacao;
              const preco = parseFloat(produto?.preco || 0);
              const subtotal = preco * item.quantidade;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] overflow-hidden p-4 sm:p-6"
                >
                  <div className="flex gap-4 sm:gap-6">
                    {/* Product Image */}
                    <div className="w-20 sm:w-24 h-20 sm:h-24 bg-gray-100 rounded-lg sm:rounded-[10px] overflow-hidden flex-shrink-0">
                      <img
                        src={produto?.imagemUrl || ""}
                        alt={produto?.nome || "Produto"}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Crect fill='%23e5e7eb' width='96' height='96'/%3E%3C/svg%3E";
                        }}
                      />
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <h3 className="text-[#101727] text-sm sm:text-base font-bold font-poppins truncate">
                          {produto?.nome || "Produto"}
                        </h3>
                        <div className="text-[#495565] text-xs sm:text-sm font-normal font-roboto space-y-0.5 mt-2">
                          <p>
                            Tamanho:{" "}
                            <span className="font-semibold">
                              {variacao?.tamanho}
                            </span>
                          </p>
                          {variacao?.cores && variacao.cores.length > 0 && (
                            <p>
                              Cores disponíveis:{" "}
                              <span className="font-semibold">
                                {variacao.cores.join(", ")}
                              </span>
                            </p>
                          )}
                          <p>
                            SKU:{" "}
                            <span className="text-[#697282]">
                              {variacao?.sku}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Price */}
                      <p className="text-primary-500 font-bold text-sm sm:text-base font-poppins mt-2">
                        R$ {preco.toFixed(2).replace(".", ",")}
                      </p>
                    </div>

                    {/* Quantity and Remove */}
                    <div className="flex flex-col items-end justify-between gap-4">
                      {/* Quantity Display */}
                      <div className="flex items-center gap-2 border-2 border-[#f2f4f6] rounded-lg px-3 py-2">
                        <ShoppingCart className="w-4 h-4 text-[#495565]" />
                        <span className="text-sm font-semibold text-[#101727]">
                          {item.quantidade}x
                        </span>
                      </div>

                      {/* Remove Button */}
                      <Button
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={deletingId === item.id}
                        variant="ghost"
                        size="icon"
                        className="hover:bg-red-50"
                        title="Remover do carrinho"
                      >
                        {deletingId === item.id ? (
                          <div className="animate-spin">⟳</div>
                        ) : (
                          <Trash2 className="w-4 h-4 text-red-500" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Subtotal */}
                  <div className="mt-4 pt-4 border-t-2 border-[#f2f4f6] flex justify-end">
                    <div className="text-right">
                      <p className="text-[#495565] text-xs sm:text-sm font-normal font-roboto mb-1">
                        Subtotal
                      </p>
                      <p className="text-[#101727] text-lg sm:text-xl font-bold font-poppins">
                        R$ {subtotal.toFixed(2).replace(".", ",")}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] p-4 sm:p-6 h-fit sticky top-20">
              <h3 className="text-[#101727] text-lg sm:text-xl font-bold font-poppins mb-4">
                Resumo do Carrinho
              </h3>

              <div className="space-y-3 mb-6 pb-6 border-b-2 border-[#f2f4f6]">
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-[#495565] font-roboto">Subtotal</span>
                  <span className="text-[#101727] font-semibold font-roboto">
                    R$ {total.toFixed(2).replace(".", ",")}
                  </span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-[#495565] font-roboto">Frete</span>
                  <span className="text-[#101727] font-semibold font-roboto">
                    A calcular
                  </span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-[#495565] font-roboto">Desconto</span>
                  <span className="text-green-600 font-semibold font-roboto">
                    R$ 0,00
                  </span>
                </div>
              </div>

              <div className="flex justify-between mb-6">
                <span className="text-[#101727] font-bold font-poppins">
                  Total
                </span>
                <span className="text-primary-500 text-xl sm:text-2xl font-bold font-poppins">
                  R$ {total.toFixed(2).replace(".", ",")}
                </span>
              </div>

              <Link
                href="/checkout"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-b from-primary-500 to-primary-600 text-white rounded-lg hover:opacity-90 transition font-bold font-roboto text-sm uppercase"
              >
                Ir para Checkout
              </Link>

              <Link
                href="/produtos"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 mt-3 bg-white border-2 border-[#f2f4f6] text-[#101727] rounded-lg hover:bg-gray-50 transition font-semibold font-roboto text-sm"
              >
                Continuar Comprando
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
