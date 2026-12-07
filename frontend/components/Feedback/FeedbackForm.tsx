"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

interface FeedbackFormProps {
  productId: string;
  productName: string;
  onSuccess?: () => void;
}

export function FeedbackForm({
  productId,
  productName,
  onSuccess,
}: FeedbackFormProps) {
  const { user, isAuthenticated } = useAuth();
  const [rating, setRating] = useState<number>(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isAuthenticated || !user?.id) {
      setError("Você precisa estar autenticado para avaliar este produto");
      return;
    }

    if (rating === 0) {
      setError("Por favor, selecione uma classificação");
      return;
    }

    if (!title.trim()) {
      setError("O título da avaliação é obrigatório");
      return;
    }

    if (!comment.trim()) {
      setError("O comentário é obrigatório");
      return;
    }

    setIsLoading(true);

    try {
      // Obter token do localStorage
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("authToken")
          : null;

      if (!token) {
        setError("Token de autenticação não encontrado. Faça login novamente.");
        setIsLoading(false);
        return;
      }

      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId,
          rating,
          title,
          comment,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.message || "Erro ao enviar avaliação, tente novamente",
        );
      }

      setSuccess(true);
      setRating(0);
      setTitle("");
      setComment("");

      setTimeout(() => {
        setSuccess(false);
        onSuccess?.();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar avaliação");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center">
        <p className="text-sm text-amber-800">
          Faça login para avaliar este produto
        </p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center">
        <p className="text-sm font-medium text-green-800">
          ✅ Avaliação enviada com sucesso!
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 sm:space-y-4 rounded-lg sm:rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-800 p-3 sm:p-4 md:p-6"
    >
      <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
        Avaliar {productName}
      </h3>

      {/* Rating Stars */}
      <div className="space-y-2">
        <label className="block text-xs sm:text-sm md:text-base font-medium text-gray-700 dark:text-gray-300">
          Classificação *
        </label>
        <div className="flex gap-1 sm:gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <Button
              key={star}
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setRating(star)}
              className={`text-2xl sm:text-3xl md:text-4xl hover:scale-110 hover:bg-transparent ${
                rating >= star ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"
              }`}
              title={`${star} estrela${star > 1 ? "s" : ""}`}
            >
              ★
            </Button>
          ))}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {rating > 0
            ? `Você classificou com ${rating} estrela${rating > 1 ? "s" : ""}`
            : "Clique nas estrelas para classificar"}
        </p>
      </div>

      {/* Title */}
      <div className="space-y-1 sm:space-y-2">
        <label
          htmlFor="title"
          className="block text-xs sm:text-sm md:text-base font-medium text-gray-700 dark:text-gray-300"
        >
          Título da Avaliação *
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Prodoto excelente!"
          maxLength={100}
          className="w-full rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-neutral-700 text-gray-900 dark:text-white px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 md:py-2.5 text-xs sm:text-sm md:text-base focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
  <p className="text-xs text-gray-500 dark:text-gray-400">{(title?.length || 0)}/100</p>
      </div>

      {/* Comment */}
      <div className="space-y-1 sm:space-y-2">
        <label
          htmlFor="comment"
          className="block text-xs sm:text-sm md:text-base font-medium text-gray-700 dark:text-gray-300"
        >
          Seu Comentário *
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Compartilhe sua experiência com este produto..."
          maxLength={1000}
          rows={4}
          className="w-full rounded-lg sm:rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-neutral-700 text-gray-900 dark:text-white px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 md:py-2.5 text-xs sm:text-sm md:text-base focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 resize-none"
        />
  <p className="text-xs text-gray-500 dark:text-gray-400">{(comment?.length || 0)}/1000</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg sm:rounded-xl border border-red-200 bg-red-50 p-2.5 sm:p-3 md:p-4">
          <p className="text-xs sm:text-sm md:text-base text-red-800">
            {error}
          </p>
        </div>
      )}

      {/* Submit Button */}
      <Button
        variant="default"
        type="submit"
        disabled={isLoading}
        className="w-full rounded-lg sm:rounded-xl px-3 sm:px-4 md:px-6 py-2 sm:py-2.5 md:py-3 text-xs sm:text-sm md:text-base"
      >
        {isLoading ? "Enviando..." : "Enviar Avaliação"}
      </Button>
    </form>
  );
}
