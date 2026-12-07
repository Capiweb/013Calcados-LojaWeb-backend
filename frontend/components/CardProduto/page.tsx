"use client";

import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/useFavorites";
import { Heart, ShoppingCart, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type CardProdutoProps = {
  href: string;
  id: string;
  images: string[];
  title: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  badgeTop?: string;
  badgeBottom?: string | string[];
};

export function CardProduto({
  href,
  id,
  images,
  title,
  category,
  price,
  oldPrice,
  rating,
  badgeTop,
  badgeBottom,
}: CardProdutoProps) {
  // CardProduto render
  const [activeImage] = useState(0);
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(id);
  const hasDiscount = oldPrice && oldPrice > price;

  const discountPercentage = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : null;

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleFavorite(id);
  };

  const router = useRouter();

  const handleCardBodyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // if the click started on a link or button inside the card body, don't override it
    if (target.closest("a,button")) return;
    router.push(href);
  };

  const handleCardBodyKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") {
      router.push(href);
    }
  };

  return (
    <div className="w-full h-full">
      <div className="card h-full flex flex-col bg-white dark:bg-neutral-800 shadow-sm sm:shadow-md hover:shadow-lg sm:hover:shadow-2xl transition-all duration-300 border border-primary-100 dark:border-neutral-700 hover:border-primary-500 overflow-hidden">
        {/* Image Section */}
        <figure className="relative">
          <div className="space-y-3 w-full">
            <Link href={href} className="block">
              <div className="group relative w-full aspect-square overflow-hidden bg-gray-100 dark:bg-slate-100">
                {/* Overlay - hide on small screens to avoid visual congestion */}
                <div className="absolute inset-0 bg-white/5 z-10 hidden sm:block" />

                {/* Badge ESQUERDA – Tag */}
                {badgeTop && (
                  // Hide the top badge on small screens to avoid duplicate 'Promoção' label
                  <span className="hidden sm:flex absolute top-2 sm:top-3 left-2 sm:left-3 z-20 badge badge-accent gap-1 text-xs font-semibold bg-primary-100 text-primary-600 border-none font-petra">
                    <Tag size={14} />
                    {badgeTop}
                  </span>
                )}

                {/* Badge DIREITA – Desconto */}
                {hasDiscount && (
                  <span className="absolute top-2 sm:top-3 right-2 sm:right-3 z-20 badge text-[10px] sm:text-xs font-semibold bg-primary-100 text-primary-700 border-none font-petra px-2 py-1">
                    -{discountPercentage}%
                  </span>
                )}

                {/* Badge BOTTOM – múltiplos lado a lado */}
                {badgeBottom && (badgeBottom as string[]).length > 0 && (
                  <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 z-20 flex gap-2 flex-wrap">
                    {(badgeBottom as string[]).map((label, index) => (
                      <span
                        key={index}
                        className={`badge text-[10px] sm:text-xs font-semibold shadow-sm font-petra ${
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
                <Button
                  onClick={handleToggleFavorite}
                  variant="ghost"
                  size="icon"
                  className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 z-20 bg-white hover:bg-primary-50 rounded-full"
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
                </Button>

                {/* Image */}
                <Image
                  src={images[activeImage]}
                  alt={title}
                  fill
                  // remove `priority` so we don't preload every product image
                  // add sizes so Next can generate appropriate srcset for responsive images
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  // prefer lazy loading for product grid images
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

        {/* Card Body (click anywhere to open product) */}
        <div
          className="card-body p-3 sm:p-4 gap-2 sm:gap-3 flex flex-col flex-1 cursor-pointer bg-white dark:bg-neutral-800"
          role="button"
          tabIndex={0}
          onClick={handleCardBodyClick}
          onKeyDown={handleCardBodyKeyDown}
        >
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
                    Math.round(rating * 2) >= i + 1
                      ? "bg-yellow-400 dark:bg-yellow-500 shadow-md ring-1 ring-primary-800"
                      : "bg-gray-400 dark:bg-primary-600"
                  }`}
                  checked={Math.round(rating * 2) === i + 1}
                  readOnly
                />
              ))}
            </div>
            <span className="text-xs text-gray-600 dark:text-slate-400 font-medium">
              {rating.toFixed(1)}
            </span>
          </div>

          {/* Info */}
          <div className="space-y-1">
            <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide font-semibold font-petra">
              {category}
            </p>
            <h3 className="font-bold text-xs sm:text-sm leading-tight line-clamp-2 text-neutral-900 dark:text-gray-100 hover:text-primary-600 transition-colors font-petra">
              {title}
            </h3>
          </div>

          {/* Prices */}
          <div className="space-y-1">
            {oldPrice && (
              <div className="text-xs line-through text-gray-400 dark:text-slate-500">
                R$ {oldPrice.toFixed(2)}
              </div>
            )}

            <div className="flex items-baseline gap-1">
              <span className="text-base sm:text-lg font-bold text-primary-600 font-petra">
                R$ {price.toFixed(2)}
              </span>
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium font-petra">
                Pix
              </span>
            </div>

            <div className="text-xs text-gray-600 dark:text-gray-400 font-petra">
              ou 3x de{" "}
              <span className="font-semibold text-neutral-900 dark:text-gray-200">
                R$ {(price / 3).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Button - Ir para Página do Produto */}
          <Link href={href} className="block">
            <Button variant="default" size="sm" className="w-full gap-1 sm:gap-2 mt-auto font-petra font-semibold">
              <ShoppingCart size={14} className="sm:w-4 sm:h-4" />
              <span>Ver Detalhes</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
