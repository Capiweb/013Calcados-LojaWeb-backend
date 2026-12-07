/* eslint-disable @typescript-eslint/no-explicit-any */
// components/Products/ProductReviewsWrapper.tsx
"use client";

import { Button } from "@/components/ui/button";
import { FeedbackForm } from "@/components/Feedback/FeedbackForm";
import { useEffect, useState } from "react";
import ProductReviews, {
  type ProductReviewsProps,
  type ReviewStats,
} from "./ProductReviews";

interface ProductReviewsWrapperProps {
  productId: string;
  productName: string;
}

interface ReviewItemData {
  id: string;
  rating: number;
  title: string;
  comment: string;
  userName?: string;
  userEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

const ProductReviewsWrapper: React.FC<ProductReviewsWrapperProps> = ({
  productId,
  productName,
}) => {
  const [stats, setStats] = useState<ReviewStats>({
    averageRating: 0,
    totalReviews: 0,
    starDistribution: {
      five: 0,
      four: 0,
      three: 0,
      two: 0,
      one: 0,
    },
  });
  const [reviews, setReviews] = useState<ReviewItemData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

  // Buscar dados do backend
  const fetchReviews = async (pageNum: number = 1) => {
    try {
      setIsLoading(true);

      // Buscar reviews/feedbacks
      const reviewsResponse = await fetch(
        `/api/feedback?productId=${productId}&limit=10&page=${pageNum}`,
      );

      if (reviewsResponse.ok) {
        const reviewsData = await reviewsResponse.json();
        const raw = reviewsData.feedbacks || reviewsData.data || [];

        // Normalizar campos (API pode retornar em pt-BR ou en)
        const feedbacks = (Array.isArray(raw) ? raw : []).map((f: any) => ({
          id: f.id,
          rating: f.estrelas ?? f.rating ?? 0,
          title: f.titulo ?? f.title ?? "",
          comment: f.comentario ?? f.comment ?? "",
          userName: f.usuario?.nome ?? f.userName ?? "Usuário",
          userEmail: f.usuario?.email ?? f.userEmail ?? undefined,
          createdAt: f.criadoEm ?? f.createdAt ?? undefined,
          updatedAt: f.atualizadoEm ?? f.updatedAt ?? undefined,
        }));

        if (pageNum === 1) {
          setReviews(feedbacks);
          // Calcular estatísticas com base nos feedbacks recebidos
          calculateAndSetStats(feedbacks);
        } else {
          setReviews((prev) => [...prev, ...feedbacks]);
        }
      } else {
        console.warn("Não foi possível buscar reviews");
        // Manter stats padrão se houver erro
        setStats({
          averageRating: 0,
          totalReviews: 0,
          starDistribution: { five: 0, four: 0, three: 0, two: 0, one: 0 },
        });
      }
    } catch (error) {
      console.error("Erro ao buscar reviews:", error);
      // Manter stats padrão em caso de erro
      setStats({
        averageRating: 0,
        totalReviews: 0,
        starDistribution: { five: 0, four: 0, three: 0, two: 0, one: 0 },
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Calcular estatísticas com base nos feedbacks
  const calculateAndSetStats = (feedbacks: ReviewItemData[]) => {
    if (!feedbacks || feedbacks.length === 0) {
      setStats({
        averageRating: 0,
        totalReviews: 0,
        starDistribution: { five: 0, four: 0, three: 0, two: 0, one: 0 },
      });
      return;
    }

    const totalReviews = feedbacks.length;
    const starDistribution = { five: 0, four: 0, three: 0, two: 0, one: 0 };
    let totalRating = 0;

    feedbacks.forEach((feedback) => {
      const rating = Math.min(5, Math.max(1, feedback.rating || 0));
      totalRating += rating;

      // Contar distribuição de estrelas
      if (rating === 5) starDistribution.five++;
      else if (rating === 4) starDistribution.four++;
      else if (rating === 3) starDistribution.three++;
      else if (rating === 2) starDistribution.two++;
      else if (rating === 1) starDistribution.one++;
    });

    const averageRating = totalReviews > 0 ? totalRating / totalReviews : 0;

    setStats({
      averageRating: Math.round(averageRating * 10) / 10, // Arredondar para 1 decimal
      totalReviews,
      starDistribution,
    });
  };

  useEffect(() => {
    fetchReviews(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const handleLoadMoreReviews = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchReviews(nextPage);
  };

  const handleFeedbackSuccess = () => {
    // Atualizar reviews após sucesso
    setShowForm(false);
    setPage(1);
    fetchReviews(1);
  };

  const props: ProductReviewsProps = {
    productName,
    stats,
    reviews: reviews.map((r: ReviewItemData) => ({
      id: r.id,
      userName: r.userName || "Usuário",
      date: r.createdAt
        ? new Date(r.createdAt).toLocaleDateString("pt-BR")
        : "Data indisponível",
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      sizePurchased: "",
      helpfulCount: 0,
      verifiedPurchase: true,
    })),
    onLoadMore: handleLoadMoreReviews,
    isLoading,
  };

  return (
    <div className="space-y-6">
      {/* Formulário para escrever avaliação */}
      {showForm ? (
        <div className="space-y-4">
          <Button
            onClick={() => setShowForm(false)}
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-gray-900"
          >
            ← Voltar
          </Button>
          <FeedbackForm
            productId={productId}
            productName={productName}
            onSuccess={handleFeedbackSuccess}
          />
        </div>
      ) : (
        <>
          <ProductReviews {...props} onWriteReview={() => setShowForm(true)} />
        </>
      )}
    </div>
  );
};

export default ProductReviewsWrapper;
