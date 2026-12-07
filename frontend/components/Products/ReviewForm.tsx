// components/ProductReviews/ReviewForm.tsx
"use client";

import AlertModal from "@/components/Modals/AlertModal";
import { useAlert } from "@/hooks/useAlert";
import {
  AlertCircle,
  CheckCircle,
  MessageSquare,
  Send,
  User,
  X,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export interface ReviewFormData {
  userName: string;
  rating: number;
  title: string;
  comment: string;
  sizePurchased: string;
}

export interface ReviewFormProps {
  productName: string;
  onSubmit: (data: ReviewFormData) => Promise<void> | void;
  onCancel?: () => void;
  isLoading?: boolean;
  isSuccess?: boolean;
  error?: string;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
  productName,
  onSubmit,
  onCancel,
  isLoading = false,
  isSuccess = false,
  error = "",
}) => {
  const { isOpen, alertConfig, handleConfirm, closeAlert, warning } =
    useAlert();
  const [formData, setFormData] = useState<ReviewFormData>({
    userName: "",
    rating: 0,
    title: "",
    comment: "",
    sizePurchased: "",
  });

  const [hoverRating, setHoverRating] = useState(0);

  // Tamanhos disponíveis
  const availableSizes = ["38", "39", "40", "41", "42", "43", "44"];

  // Manipular mudanças no formulário
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Manipular envio do formulário
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.rating === 0) {
      warning(
        "Avaliação Obrigatória",
        "Por favor, selecione uma avaliação de 1 a 5 estrelas."
      );
      return;
    }
    onSubmit(formData);
  };

  // Renderizar estrelas interativas com daisyUI
  const renderInteractiveStars = () => {
    return (
      <div className="rating rating-lg rating-half">
        {[1, 2, 3, 4, 5].map((star) => (
          <input
            key={star}
            type="radio"
            name="rating"
            className={`mask mask-star-2 ${
              star <= (hoverRating || formData.rating)
                ? "bg-primary-500"
                : "bg-gray-300"
            }`}
            checked={star === formData.rating}
            onChange={() => setFormData((prev) => ({ ...prev, rating: star }))}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
          />
        ))}
        <span className="ml-4 text-gray-700">
          {formData.rating > 0 &&
            `${formData.rating} estrela${formData.rating !== 1 ? "s" : ""}`}
        </span>
      </div>
    );
  };

  // Se sucesso, mostrar mensagem
  if (isSuccess) {
    return (
      <div className="alert alert-success">
        <CheckCircle className="h-6 w-6" />
        <div>
          <h3 className="font-bold">Avaliação Enviada com Sucesso!</h3>
          <p>
            Obrigado por compartilhar sua experiência. Sua avaliação será
            revisada e em breve estará disponível para outros clientes.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-white border border-gray-200 p-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900">
            Escrever Avaliação
          </h3>
          <p className="text-gray-600">
            Avalie o produto:{" "}
            <span className="font-semibold">{productName}</span>
          </p>
        </div>
        {onCancel && (
          <Button
            onClick={onCancel}
            variant="ghost"
            size="icon"
            className="rounded-full"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Mensagem de erro */}
      {error && (
        <div className="alert alert-error mb-6">
          <AlertCircle className="h-6 w-6" />
          <span>{error}</span>
        </div>
      )}

      {/* Formulário */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Nome do usuário */}
        <div className="form-control">
          <label className="label">
            <span className="label-text flex items-center gap-2">
              <User className="h-4 w-4" />
              Seu Nome
            </span>
          </label>
          <input
            type="text"
            name="userName"
            value={formData.userName}
            onChange={handleChange}
            required
            className="input input-bordered bg-white text-black border-gray-300 focus:border-primary-500 focus:outline-none"
            placeholder="Como você gostaria de ser chamado?"
          />
        </div>

        {/* Avaliação com estrelas */}
        <div className="form-control">
          <label className="label">
            <span className="label-text">Sua Avaliação</span>
          </label>
          <div className="mb-4">{renderInteractiveStars()}</div>
        </div>

        {/* Título da avaliação */}
        <div className="form-control">
          <label className="label">
            <span className="label-text">Título da Avaliação</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="input input-bordered bg-white text-black border-gray-300 focus:border-primary-500 focus:outline-none"
            placeholder="Resuma sua experiência"
            maxLength={100}
          />
        </div>

        {/* Comentário */}
        <div className="form-control">
          <label className="label">
            <span className="label-text flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Seu Comentário
            </span>
          </label>
          <textarea
            name="comment"
            value={formData.comment}
            onChange={handleChange}
            required
            rows={4}
            className="textarea textarea-bordered bg-white text-black border-gray-300 focus:border-primary-500 focus:outline-none"
            placeholder="Conte-nos sua experiência com o produto..."
            maxLength={1000}
          />
          <label className="label">
            <span className="label-text-alt">
              {(formData.comment?.length || 0)}/1000 caracteres
            </span>
          </label>
        </div>

        {/* Tamanho comprado */}
        <div className="form-control">
          <label className="label">
            <span className="label-text">Tamanho Comprado</span>
          </label>
          <div className="join">
            {availableSizes.map((size) => (
              <Button
                key={size}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, sizePurchased: size }))
                }
                variant={formData.sizePurchased === size ? "default" : "outline"}
                className={`join-item font-bold ${
                  formData.sizePurchased === size
                    ? ""
                    : "bg-white text-black"
                }`}
              >
                {size}
              </Button>
            ))}
          </div>
        </div>

        {/* Botões de ação */}
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={isLoading}
            variant="default"
            size="lg"
            className="flex-1 font-bold"
          >
            {isLoading ? (
              <>
                <span className="loading loading-spinner"></span>
                Enviando...
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                ENVIAR AVALIAÇÃO
              </>
            )}
          </Button>
          {onCancel && (
            <Button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              variant="outline"
              size="lg"
              className="bg-white text-black font-bold"
            >
              Cancelar
            </Button>
          )}
        </div>

        <AlertModal
          isOpen={isOpen}
          type={alertConfig.type}
          title={alertConfig.title}
          message={alertConfig.message}
          onClose={closeAlert}
          onConfirm={handleConfirm}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
          showCancelButton={alertConfig.showCancelButton}
        />
      </form>
    </div>
  );
};

export default ReviewForm;
