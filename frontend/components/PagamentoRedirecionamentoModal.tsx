/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface PagamentoRedirecionamentoModalProps {
  isOpen: boolean;
  onClose: () => void;
  // optional: if not provided the modal will navigate using localStorage userId
  onNavigateToPedidos?: () => void;
  status: "redirecionando" | "sucesso" | "erro" | null;
  webhookResponse?: any;
}

export function PagamentoRedirecionamentoModal({
  isOpen,
  onClose,
  onNavigateToPedidos,
  status,
  webhookResponse,
}: PagamentoRedirecionamentoModalProps) {
  const [tempoRestante, setTempoRestante] = useState(5);
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) return;

    if (tempoRestante <= 0) {
      return;
    }

    const timer = setTimeout(() => {
      setTempoRestante((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [tempoRestante, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-md w-full p-6 sm:p-8 animate-in fade-in duration-300">
        {status === "redirecionando" && (
          <div>
            <div className="flex justify-center mb-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 bg-primary-100 rounded-full animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-primary-600" />
                </div>
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-center text-gray-900 dark:text-white mb-3">
              Redirecionando para Pagamento
            </h2>

            <p className="text-center text-gray-600 dark:text-gray-400 text-sm sm:text-base mb-6">
              Uma nova aba foi aberta com a página de pagamento. Complete o
              pagamento no Mercado Pago e voltaremos automaticamente após a
              confirmação.
            </p>

            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
              <p className="text-blue-900 dark:text-blue-300 font-semibold text-sm mb-2">
                📋 Instruções:
              </p>
              <ul className="text-blue-700 dark:text-blue-400 text-xs sm:text-sm space-y-1">
                <li>✓ Verifique se uma nova aba foi aberta no seu navegador</li>
                <li>✓ Complete o pagamento de forma segura</li>
                <li>✓ Voltaremos automaticamente após a confirmação</li>
                <li>✓ Esta janela permanecerá aberta monitorando o status</li>
              </ul>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
              <p className="text-yellow-900 dark:text-yellow-300 font-semibold text-sm mb-2">
                ⏳ Acompanhamento em tempo real
              </p>
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-yellow-600 dark:border-yellow-400 border-t-transparent" />
                <p className="text-yellow-700 dark:text-yellow-400 text-xs sm:text-sm">
                  Verificando status do pagamento...
                </p>
              </div>
            </div>

            <p className="text-center text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-4">
              Você também pode acompanhar seu pedido em{" "}
              <button
                onClick={async () => {
                  if (onNavigateToPedidos) {
                    onNavigateToPedidos();
                    return;
                  }

                  const id = await (await import("@/lib/get-current-user-id")).getCurrentUserId();
                  if (id) {
                    router.push(`/usuario/${id}`);
                  } else {
                    router.push("/login");
                  }
                }}
                className="text-primary-600 font-semibold hover:underline"
              >
                Meus Pedidos
              </button>
            </p>

            <Button
              onClick={onClose}
              variant="outline"
              className="w-full py-2 text-sm"
            >
              Fechar
            </Button>
          </div>
        )}

        {status === "sucesso" && (
          <div>
            {tempoRestante > 0 ? (
              <>
                <div className="flex justify-center mb-4">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 bg-blue-100 rounded-full animate-pulse" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {tempoRestante}
                      </div>
                    </div>
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-center text-gray-900 dark:text-white mb-3">
                  Você está sendo redirecionado
                </h2>

                <p className="text-center text-gray-600 dark:text-gray-400 text-sm sm:text-base mb-6">
                  Uma nova aba foi aberta com o Mercado Pago. Por favor,
                  complete o pagamento de forma segura.
                </p>

                <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
                  <p className="text-blue-900 dark:text-blue-300 font-semibold text-sm mb-3">
                    ✓ Não feche esta aba!
                  </p>
                  <ul className="text-blue-700 dark:text-blue-400 text-xs sm:text-sm space-y-2">
                    <li>📋 Uma nova aba com Mercado Pago foi aberta</li>
                    <li>💳 Complete o pagamento de forma segura</li>
                    <li>⏱️ Aguarde o redirecionamento automático</li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-center mb-4">
                  <div className="bg-green-100 rounded-full p-3">
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-center text-gray-900 dark:text-white mb-3">
                  Pagamento em Processamento
                </h2>

                <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6">
                  <p className="text-green-800 dark:text-green-300 font-medium text-sm sm:text-base">
                    ✓ Você tem 24 horas para efetuar o pagamento
                  </p>
                  <p className="text-green-700 dark:text-green-400 text-xs sm:text-sm mt-2">
                    Agradecemos pela sua preferência!
                  </p>
                </div>

                <p className="text-center text-gray-600 dark:text-gray-400 text-sm sm:text-base mb-6">
                  Complete o pagamento na aba aberta do Mercado Pago. Seu pedido
                  está reservado e aguardando confirmação do pagamento.
                </p>

                <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
                  <p className="text-blue-900 dark:text-blue-300 font-semibold text-sm mb-2">
                    📧 Em breve você receberá um email com:
                  </p>
                  <ul className="text-blue-700 dark:text-blue-400 text-xs sm:text-sm space-y-1">
                    <li>✓ Status do seu pagamento</li>
                    <li>✓ Detalhes do seu pedido</li>
                    <li>✓ Informações de rastreamento</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <Button
                    onClick={onNavigateToPedidos}
                    className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 text-sm"
                  >
                    Acompanhar Pedidos
                  </Button>
                  <Button
                    onClick={onClose}
                    variant="outline"
                    className="w-full py-2 text-sm border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-white"
                  >
                    Fechar
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        {status === "erro" && (
          <div>
            <div className="flex justify-center mb-4">
              <div className="bg-red-100 rounded-full p-3">
                <AlertCircle className="w-12 h-12 text-red-600" />
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-center text-gray-900 dark:text-white mb-3">
              Erro no Pagamento
            </h2>

            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
              <p className="text-red-800 dark:text-red-300 font-medium text-sm sm:text-base">
                ✗ Ocorreu um problema ao processar seu pagamento
              </p>
              {webhookResponse?.message && (
                <p className="text-red-700 dark:text-red-400 text-xs sm:text-sm mt-2">
                  {webhookResponse.message}
                </p>
              )}
            </div>

            <p className="text-center text-gray-600 dark:text-gray-400 text-sm sm:text-base mb-6">
              Por favor, verifique seus dados e tente novamente ou entre em
              contato com nosso suporte.
            </p>

            <div className="space-y-3">
              <Button
                onClick={onClose}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2 text-sm"
              >
                Voltar ao Checkout
              </Button>
              <Button
                onClick={onNavigateToPedidos}
                variant="outline"
                className="w-full py-2 text-sm"
              >
                Meus Pedidos
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
