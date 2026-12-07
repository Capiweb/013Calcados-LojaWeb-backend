"use client";

import { useEffect, useState } from "react";
import { CardFeedback } from "./CardFeedback";

interface FeedbackItem {
  id: string;
  estrelas: number;
  comentario: string;
  criadoEm?: string;
  usuario: {
    id: string;
    nome: string;
  };
}

export default function FeedbackList() {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFeedbacks() {
      try {
        const res = await fetch("/api/feedback?limit=10&page=1");
        if (!res.ok) throw new Error("Erro ao carregar feedbacks");
        const data = await res.json();
        setFeedbacks(data.feedbacks ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro desconhecido");
      } finally {
        setLoading(false);
      }
    }
    fetchFeedbacks();
  }, []);

  if (loading) {
    return (
      <div className="w-full py-6 sm:py-8 md:py-10 bg-white dark:bg-neutral-950">
        <div className="mx-auto max-w-full px-2 sm:px-4 md:px-6 lg:px-8">
          <div className="mb-4 sm:mb-6 md:mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-bold text-neutral-900 dark:text-white text-center px-2">
              AVALIAÇÕES DOS CLIENTES
            </h2>
          </div>
          <div className="flex justify-center gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-72 sm:w-80 md:w-96 animate-pulse">
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-800 p-5 space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || feedbacks.length === 0) {
    return null;
  }

  const sorted = [...feedbacks].sort(
    (a, b) =>
      new Date(b.criadoEm ?? 0).getTime() - new Date(a.criadoEm ?? 0).getTime(),
  );

  return (
    <div className="w-full py-6 sm:py-8 md:py-10 bg-white dark:bg-neutral-950">
      <div className="mx-auto max-w-full px-2 sm:px-4 md:px-6 lg:px-8">
        <div className="mb-4 sm:mb-6 md:mb-8">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-bold text-neutral-900 dark:text-white text-center px-2">
            AVALIAÇÕES DOS CLIENTES
          </h2>
        </div>

        <div className="relative overflow-hidden -mx-2 sm:-mx-4 md:-mx-6 px-2 sm:px-4 md:px-6">
          <div className="flex gap-3 sm:gap-4 md:gap-6 animate-feedback-scroll">
            {sorted.map((fb) => (
              <div
                key={`${fb.id}-1`}
                className="shrink-0 w-72 sm:w-80 md:w-96 lg:w-96"
              >
                <CardFeedback
                  text={fb.comentario}
                  rating={fb.estrelas}
                  href={`/usuario/${fb.usuario.id}`}
                  name={fb.usuario.nome}
                />
              </div>
            ))}
            {sorted.map((fb) => (
              <div
                key={`${fb.id}-2`}
                className="shrink-0 w-72 sm:w-80 md:w-96 lg:w-96"
              >
                <CardFeedback
                  text={fb.comentario}
                  rating={fb.estrelas}
                  href={`/usuario/${fb.usuario.id}`}
                  name={fb.usuario.nome}
                />
              </div>
            ))}
          </div>
        </div>

        <style jsx>{`
          @keyframes feedback-scroll {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(-50%);
            }
          }
          .animate-feedback-scroll {
            animation: feedback-scroll 30s linear infinite;
          }
          .animate-feedback-scroll:hover {
            animation-play-state: paused;
          }
          @media (max-width: 640px) {
            .animate-feedback-scroll {
              animation: feedback-scroll 20s linear infinite;
            }
          }
          @media (min-width: 1024px) {
            .animate-feedback-scroll {
              animation: feedback-scroll 35s linear infinite;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
