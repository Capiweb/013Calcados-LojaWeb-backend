"use client";

import { Produto } from "@/components/CardProduto/typeProduto";
import { useFavorites } from "@/hooks/useFavorites";
import { Button } from "../ui/button";
import { Heart, ShoppingCart, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

interface ProductCardBasicProps {
  produto: Produto;
}

export default function ProductCardBasic({ produto }: ProductCardBasicProps) {
  const [activeImage] = useState(0);
  const { isFavorite, toggleFavorite } = useFavorites();

  // O ID pode vir como 'id' ou estar embutido no href (fallback)
  const realId = produto.id || produto.href.split("/").pop() || "";
  const favorited = isFavorite(realId);
  const hasDiscount = produto.oldPrice && produto.oldPrice > produto.price;

  const discountPercentage =
    hasDiscount && produto.oldPrice
      ? Math.round(
          ((produto.oldPrice - produto.price) / produto.oldPrice) * 100,
        )
      : null;

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(realId);
  };

  const badgeBottomArray = Array.isArray(produto.badgeBottom)
    ? produto.badgeBottom
    : produto.badgeBottom
      ? [produto.badgeBottom]
      : [];

  return (
    <div className="w-full h-full">
      <div className="card h-full flex flex-col bg-white dark:bg-neutral-800 shadow-sm sm:shadow-md hover:shadow-lg sm:hover:shadow-2xl transition-all duration-300 border border-primary-100 hover:border-primary-500 overflow-hidden">
        {/* Image Section */}
        <figure className="relative">
          <div className="space-y-3 w-full">
            <Link href={produto.href} className="block">
              <div className="group relative w-full aspect-square overflow-hidden bg-gray-100 dark:bg-slate-100">
                {/* Overlay - hide on small screens to avoid visual congestion */}
                <div className="absolute inset-0 bg-white/5 z-10 hidden sm:block" />

                {/* Badge DIREITA – Desconto */}
                {hasDiscount && (
                  <span className="absolute top-2 sm:top-3 right-2 sm:right-3 z-20 badge text-xs font-semibold bg-primary-400 text-white border-none font-petra">
                    -{discountPercentage}%
                  </span>
                )}

                {/* Badge BOTTOM – múltiplos lado a lado */}
                {badgeBottomArray.length > 0 && (
                  <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 z-20 flex gap-2 flex-wrap">
                    {badgeBottomArray.map((label, index) => (
                      <span
                        key={index}
                        className={`badge text-xs font-semibold shadow-sm font-petra ${
                          index === 0
                            ? "bg-primary-500 text-white border-none"
                            : "bg-gray-900 text-white border-none"
                        }`}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                )}

                {/* Favorite Button */}
                <button
                  onClick={handleFavorite}
                  className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 z-20 p-2 rounded-full bg-white dark:bg-neutral-700 hover:bg-primary-50 dark:hover:bg-neutral-600 transition"
                  title={
                    favorited
                      ? "Remover dos favoritos"
                      : "Adicionar aos favoritos"
                  }
                >
                  <Heart
                    size={18}
                    className={
                      favorited
                        ? "fill-primary-500 text-primary-500"
                        : "text-gray-400"
                    }
                  />
                </button>

                {/* Image */}
                <Image
                  src={produto.images[activeImage]}
                  alt={produto.title}
                  fill
                  // remove `priority` to avoid preloading many images at once
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  loading="lazy"
                  className="
                object-cover
                transition-transform duration-500
                group-hover:scale-110
              "
                />
              </div>
            </Link>
          </div>
        </figure>

        {/* Card Body */}
        <div className="card-body p-3 sm:p-4 gap-2 sm:gap-3 flex flex-col flex-1">
          {/* Rating */}
          <div className="flex items-center justify-between gap-2">
            <div className="rating rating-sm sm:rating-md rating-half">
              {Array.from({ length: 10 }).map((_, i) => (
                <input
                  key={i}
                  type="radio"
                  className={`mask mask-star-2 ${
                    i % 2 === 0 ? "mask-half-1" : "mask-half-2"
                  } ${
                    Math.round(produto.rating * 2) >= i + 1
                      ? "bg-yellow-300 dark:bg-yellow-400 shadow-md ring-1 ring-primary-800"
                      : "bg-gray-200 dark:bg-gray-600"
                  }`}
                  checked={Math.round(produto.rating * 2) === i + 1}
                  readOnly
                />
              ))}
            </div>
            <span className="text-xs text-gray-600 dark:text-slate-400 font-medium">
              {typeof produto.rating === "number"
                ? produto.rating.toFixed(1)
                : "0.0"}
            </span>
          </div>

          {/* Info */}
          <div className="space-y-1">
            <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide font-semibold font-petra">
              {produto.category}
            </p>
            <h3 className="font-bold text-xs sm:text-sm leading-tight line-clamp-2 text-neutral-900 dark:text-gray-100 hover:text-primary-600 transition-colors font-petra">
              {produto.title}
            </h3>
          </div>

          {/* Prices */}
          <div className="space-y-1">
            {produto.oldPrice && (
              <div className="text-xs line-through text-gray-400 dark:text-slate-500">
                R${" "}
                {typeof produto.oldPrice === "number"
                  ? produto.oldPrice.toFixed(2)
                  : "0.00"}
              </div>
            )}

            <div className="flex items-baseline gap-1">
              <span className="text-base sm:text-lg font-bold text-primary-600 font-petra">
                R${" "}
                {typeof produto.price === "number"
                  ? produto.price.toFixed(2)
                  : "0.00"}
              </span>
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium font-petra">
                Pix
              </span>
            </div>

            <div className="text-xs text-gray-600 dark:text-gray-400 font-petra">
              ou 3x de{" "}
              <span className="font-semibold text-neutral-900 dark:text-gray-200">
                R${" "}
                {typeof produto.price === "number"
                  ? (produto.price / 3).toFixed(2)
                  : "0.00"}
              </span>
            </div>
          </div>

          {/* Button - Ir para Página do Produto */}
          <Link href={produto.href} className="block">
            <Button variant="default" size="sm" className="w-full gap-1 sm:gap-2 mt-auto text-xs sm:text-sm font-petra font-semibold">
              <ShoppingCart size={14} className="sm:w-4 sm:h-4" />
              <span>Ver Detalhes</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
