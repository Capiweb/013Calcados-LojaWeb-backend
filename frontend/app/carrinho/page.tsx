"use client";
import { CartPageLoading } from "@/components/LoadingPages";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { CarrinhoItem, useCart } from "@/hooks/useCart";
import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useCallback, useState } from "react";
import AuthGuard from "../../components/auth/AuthGuard";

// Otimização: Componente de item separado e memoizado para evitar re-renderizar a lista toda
const CartItem = memo(
  ({
    item,
    onUpdateQuantity,
    onRemove,
  }: {
    item: CarrinhoItem;
    onUpdateQuantity: (id: string, q: number) => void;
    onRemove: (id: string) => void;
  }) => {
    // Use promotional price when product is on promotion. Fall back to regular price.
    const produto = item.produtoVariacao.produto as any;
    const precoBase = Number(produto?.preco ? parseFloat(produto.preco) : 0) || 0;
    const precoPromocional = produto?.emPromocao && produto?.precoPromocional
      ? Number(parseFloat(produto.precoPromocional) || precoBase)
      : undefined;
    const unitPrice = precoPromocional !== undefined ? precoPromocional : precoBase;

    return (
      <div className="flex gap-4 p-6 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
        <div className="w-20 h-20 shrink-0 bg-gray-100 dark:bg-neutral-700 rounded flex items-center justify-center relative">
          <Image
            src={item.produtoVariacao?.produto?.imagemUrl}
            alt={item.produtoVariacao.sku}
            fill
            sizes="80px"
            className="object-cover rounded"
          />
        </div>

        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1 font-petra">
            {item.produtoVariacao.produto.nome}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            Tamanho: {item.produtoVariacao.tamanho}
          </p>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => onUpdateQuantity(item.id, item.quantidade - 1)}
              variant="ghost"
              className="p-1 hover:bg-gray-100 dark:hover:bg-neutral-700 rounded text-gray-800 dark:text-gray-200"
              title="Remover um item"
            >
              <Minus size={16} />
            </Button>
            <span className="w-8 text-center font-petra font-medium text-gray-900 dark:text-white">
              {item.quantidade}
            </span>
            <Button
              onClick={() => onUpdateQuantity(item.id, item.quantidade + 1)}
              variant="ghost"
              className="p-1 hover:bg-gray-100 dark:hover:bg-neutral-700 rounded text-gray-800 dark:text-gray-200"
              title="Adicionar um item"
            >
              <Plus size={16} />
            </Button>
          </div>
        </div>

        <div className="text-right flex flex-col justify-between">
          <Button
            onClick={() => onRemove(item.id)}
            variant="ghost"
            className="text-red-500 hover:text-red-700 self-end"
            title="Remover do carrinho"
          >
            <Trash2 size={18} />
          </Button>
          <div className="font-bold text-gray-900 dark:text-white font-petra">
            R${" "}
            {(item.quantidade * unitPrice).toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
            })}
          </div>
        </div>
      </div>
    );
  },
);

CartItem.displayName = "CartItem";

function CarrinhoContent() {
  const router = useRouter();
  const { cart, removeFromCart, addToCart, isLoading, getCartTotal } =
    useCart();
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const updateQuantity = useCallback(
    async (itemId: string, newQuantity: number) => {
      if (newQuantity <= 0) {
        await removeFromCart(itemId);
        return;
      }

      const item = cart?.itens.find((i) => i.id === itemId);
      if (item) {
        setIsUpdating(itemId);
        await addToCart(
          item.produtoVariacao.produto,
          newQuantity,
          item.produtoVariacao.id,
        );
        setIsUpdating(null);
      }
    },
    [cart, addToCart, removeFromCart],
  );

  if (isLoading) {
    return <CartPageLoading />;
  }

  if (!cart || cart.itens.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-neutral-950">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold mb-4 font-petra text-gray-900 dark:text-white">
            Seu Carrinho está vazio
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Adicione produtos para continuar.
          </p>
          <Link
            href="/produtos"
            className="bg-primary-500 text-white px-8 py-3 rounded-lg hover:bg-primary-600 transition font-petra"
          >
            Continuar Comprando
          </Link>
        </div>
      </div>
    );
  }

  const total = getCartTotal();

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 pb-12">
      <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white font-petra">
            Seu Carrinho
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
            {cart.itens.length} produto(s)
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-neutral-800 shadow-sm">
              {cart.itens.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 sticky top-24">
              <h2 className="text-lg font-bold mb-4 font-petra text-gray-900 dark:text-white">Resumo</h2>

              {isLoading ? (
                <div className="space-y-4">
                  {/* Skeleton do subtotal */}
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-32" />
                  </div>

                  {/* Skeleton do divisor */}
                  <div className="h-px bg-gray-300" />

                  {/* Skeleton do total */}
                  <div className="space-y-2 pt-2">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-6 w-40" />
                  </div>

                  {/* Skeleton do botão */}
                  <div className="pt-4">
                    <Skeleton className="h-12 w-full rounded-lg" />
                  </div>

                  {/* Skeleton do link */}
                  <Skeleton className="h-4 w-32 mx-auto" />
                </div>
              ) : (
                <>
                  <div className="space-y-3 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                      <span className="font-petra text-gray-900 dark:text-white">
                        R${" "}
                        {cart.itens
                          .reduce((total, item) => {
                              const produto = item.produtoVariacao.produto as any;
                              const precoBase = Number(produto?.preco ? parseFloat(produto.preco) : 0) || 0;
                              const precoPromocional = produto?.emPromocao && produto?.precoPromocional
                                ? Number(parseFloat(produto.precoPromocional) || precoBase)
                                : undefined;
                              const unitPrice = precoPromocional !== undefined ? precoPromocional : precoBase;
                              return total + item.quantidade * unitPrice;
                            }, 0)
                          .toFixed(2)
                          .replace(".", ",")}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between text-lg font-bold mb-6 font-petra text-gray-900 dark:text-white">
                    <span>Total:</span>
                    <span>
                      R${" "}
                      {cart.itens
                        .reduce((total, item) => {
                            const produto = item.produtoVariacao.produto as any;
                            const precoBase = Number(produto?.preco ? parseFloat(produto.preco) : 0) || 0;
                            const precoPromocional = produto?.emPromocao && produto?.precoPromocional
                              ? Number(parseFloat(produto.precoPromocional) || precoBase)
                              : undefined;
                            const unitPrice = precoPromocional !== undefined ? precoPromocional : precoBase;
                            return total + item.quantidade * unitPrice;
                          }, 0)
                        .toFixed(2)
                        .replace(".", ",")}
                    </span>
                  </div>

                  <Button
                    onClick={() => router.push("/checkout")}
                    className="w-full font-petra font-semibold mb-3"
                  >
                    Ir para Checkout
                  </Button>

                  <Link
                    href="/produtos"
                    className="block text-center text-primary-500 hover:text-primary-600 transition text-sm font-petra"
                  >
                    Continuar Comprando
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CarrinhoPage() {
  return (
    <AuthGuard requireAuth={true} redirectTo="/login">
      <CarrinhoContent />
    </AuthGuard>
  );
}
