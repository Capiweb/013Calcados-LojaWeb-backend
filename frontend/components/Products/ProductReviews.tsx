// components/ProductReviews/ProductReviews.tsx
"use client";

import {
  Calendar,
  CheckCircle,
  MessageSquare,
  PenLine,
  ThumbsUp,
  User,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import { Button } from "../ui/button";

// Interface para uma avaliação individual
export interface ReviewItem {
  id: string;
  userName: string;
  date: string;
  rating: number; // 1-5
  title: string;
  comment: string;
  sizePurchased: string;
  helpfulCount: number;
  verifiedPurchase: boolean;
  readMore?: boolean;
}

// Interface para estatísticas de avaliações
export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  starDistribution: {
    five: number;
    four: number;
    three: number;
    two: number;
    one: number;
  };
}

// Props do componente
export interface ProductReviewsProps {
  productName: string;
  stats?: Partial<ReviewStats>;
  reviews: ReviewItem[];
  onWriteReview?: () => void;
  onLoadMore?: () => void;
  isLoading?: boolean;
}

const ProductReviews: React.FC<ProductReviewsProps> = ({
  productName,
  stats,
  reviews,
  onWriteReview,
  onLoadMore,
  isLoading = false,
}) => {
  const [helpfulClicked, setHelpfulClicked] = useState<Set<string>>(new Set());

  // Garantir que stats sempre tem valores válidos e é um objeto
  const safeStats = {
    averageRating:
      stats && Number.isFinite(stats.averageRating)
        ? Number(stats.averageRating)
        : 0,
    totalReviews:
      stats && Number.isFinite(stats.totalReviews)
        ? Number(stats.totalReviews)
        : 0,
    starDistribution: {
      five:
        stats?.starDistribution && Number.isFinite(stats.starDistribution.five)
          ? Number(stats.starDistribution.five)
          : 0,
      four:
        stats?.starDistribution && Number.isFinite(stats.starDistribution.four)
          ? Number(stats.starDistribution.four)
          : 0,
      three:
        stats?.starDistribution && Number.isFinite(stats.starDistribution.three)
          ? Number(stats.starDistribution.three)
          : 0,
      two:
        stats?.starDistribution && Number.isFinite(stats.starDistribution.two)
          ? Number(stats.starDistribution.two)
          : 0,
      one:
        stats?.starDistribution && Number.isFinite(stats.starDistribution.one)
          ? Number(stats.starDistribution.one)
          : 0,
    },
  };

  // Calcular porcentagens para a distribuição de estrelas
  const calculatePercentage = (count: number) => {
    const totalReviews = safeStats.totalReviews ?? 0;
    return totalReviews > 0 ? (count / totalReviews) * 100 : 0;
  };

  // Renderizar estrelas com daisyUI
  const renderStars = (
    rating: number,
    size: "sm" | "md" | "lg" = "md",
    id: string = "default",
  ) => {
    const sizeClasses = {
      sm: "rating-sm",
      md: "rating-md",
      lg: "rating-lg",
    };

    return (
      <div className={`rating rating-half ${sizeClasses[size]}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <input
            key={star}
            type="radio"
            name={`rating-${id}-${star}`}
            className={`mask mask-star-2 ${
              star <= rating ? "bg-primary-500" : "bg-gray-300"
            }`}
            checked={star <= rating}
            disabled
            readOnly
          />
        ))}
      </div>
    );
  };

  // Renderizar estrelas interativas para o formulário
  const renderInteractiveStars = (
    currentRating: number,
    onRatingChange: (rating: number) => void,
    size: "sm" | "md" | "lg" = "md",
  ) => {
    const sizeClasses = {
      sm: "rating-sm",
      md: "rating-md",
      lg: "rating-lg",
    };

    return (
      <div className={`rating rating-half ${sizeClasses[size]}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <input
            key={star}
            type="radio"
            name="rating"
            className="mask mask-star-2 bg-primary-500"
            checked={star === currentRating}
            onChange={() => onRatingChange(star)}
          />
        ))}
      </div>
    );
  };

  // Marcar review como útil (toggle on/off)
  const markAsHelpful = (reviewId: string) => {
    setHelpfulClicked((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(reviewId)) {
        newSet.delete(reviewId); // Remove like ao segundo clique
      } else {
        newSet.add(reviewId); // Adiciona like ao primeiro clique
      }
      return newSet;
    });
  };

  return (
    <div className="card bg-white dark:bg-neutral-800 shadow-xl border border-gray-200 dark:border-gray-700 p-6 mt-8">
      {/* Cabeçalho */}
      <div className="mb-8">
        <h2 className="text-2xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Avaliações dos Clientes
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Veja o que nossos clientes estão dizendo sobre{" "}
          <span className="font-semibold">{productName}</span>
        </p>
      </div>

      {/* Resumo e Estatísticas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Rating Médio */}
        <div className="bg-gray-100 dark:bg-neutral-700 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
          <div className="text-center">
            <div className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
              {Number(safeStats.averageRating || 0).toFixed(1)}
            </div>
            <div className="flex justify-center mb-3">
              {renderStars(
                Math.round(Number(safeStats.averageRating || 0)),
                "lg",
                "average",
              )}
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Baseado em{" "}
              <span className="font-semibold">
                {Number(safeStats.totalReviews || 0)}
              </span>{" "}
              avaliações
            </p>
          </div>
        </div>

        {/* Distribuição de Estrelas */}
        <div className="lg:col-span-2">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Distribuição de Avaliações
          </h3>
          <div className="space-y-3">
            {[
              { stars: 5, count: safeStats.starDistribution.five },
              { stars: 4, count: safeStats.starDistribution.four },
              { stars: 3, count: safeStats.starDistribution.three },
              { stars: 2, count: safeStats.starDistribution.two },
              { stars: 1, count: safeStats.starDistribution.one },
            ].map((item) => {
              const percentage = calculatePercentage(item.count);
              return (
                <div key={item.stars} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 w-16">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {item.stars}
                    </span>
                    {renderStars(item.stars, "sm", `dist-${item.stars}`)}
                  </div>
                  <div className="flex-1">
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-yellow-400 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-12 text-right">
                    {item.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Botão de escrever avaliação (removido da visualização principal) */}

      {/* Lista de Avaliações */}
      <div className="space-y-6">
        {reviews.map((review) => {
          const shouldTruncate = (review.comment?.length || 0) > 200;

          return (
            <div
              key={review.id}
              className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-b-0"
            >
              {/* Cabeçalho da Avaliação */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {renderStars(review.rating, "md", `review-${review.id}`)}
                    {review.verifiedPurchase && (
                      <div className="flex items-center gap-1 text-green-600 text-sm">
                        <CheckCircle className="h-4 w-4" />
                        <span className="font-medium">Compra Verificada</span>
                      </div>
                    )}
                  </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span>{review.userName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{review.date}</span>
                    </div>
                  </div>
                </div>
                <Button
                  onClick={() => markAsHelpful(review.id)}
                  variant="outline"
                  size="sm"
                  className="gap-2 font-bold"
                >
                  <ThumbsUp
                    className={`h-5 w-5 transition-all duration-300 ${
                      helpfulClicked.has(review.id)
                        ? "fill-primary-500 text-primary-500"
                        : "text-gray-700"
                    }`}
                  />
                  {review.helpfulCount +
                    (helpfulClicked.has(review.id) ? 1 : 0)}
                </Button>
              </div>

              {/* Conteúdo da Avaliação */}
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">{review.title}</h4>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  {shouldTruncate
                    ? `${review.comment.substring(0, 200)}...`
                    : review.comment}
                  {shouldTruncate && (
                    <span className="ml-1 link link-primary\">Ler mais</span>
                  )}
                </p>


              </div>
            </div>
          );
        })}
      </div>

      {/* Botão Carregar Mais */}
      {onLoadMore && reviews.length > 0 && (
        <div className="mt-8 text-center">
          <Button
            onClick={onLoadMore}
            disabled={isLoading}
            variant="outline"
            size="lg"
            className="font-bold"
          >
            {isLoading ? (
              <span className="loading loading-spinner"></span>
            ) : (
              "CARREGAR MAIS AVALIAÇÕES"
            )}
          </Button>
        </div>
      )}

      {/* Mensagem se não houver avaliações */}
      {reviews.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Nenhuma avaliação ainda
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Seja o primeiro a compartilhar sua experiência com este produto!
          </p>
          {/* write-review button removed from empty state per request */}
        </div>
      )}
    </div>
  );
};

export default ProductReviews;
