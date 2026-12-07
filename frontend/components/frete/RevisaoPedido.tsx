/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Truck,
} from "lucide-react";

import AlertModal from "@/components/Modals/AlertModal";
import { PagamentoRedirecionamentoModal } from "@/components/PagamentoRedirecionamentoModal";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAlert } from "@/hooks/useAlert";
import {
  EnderecoEntrega,
  ItemPedido,
  OpcaoFrete,
  PedidoResumo,
} from "@/types/checkout";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface RevisaoPedidoProps {
  pedido: PedidoResumo;
  endereco: EnderecoEntrega;
  loading: boolean;
  error: string;
  successMessage: string;
  onVoltar: () => void;
  frete?: OpcaoFrete;
}

export function RevisaoPedido({
  pedido,
  endereco,
  loading,
  frete,
  error,
  successMessage,
  onVoltar,
}: RevisaoPedidoProps) {
  const router = useRouter();
  const {
    isOpen,
    alertConfig,
    closeAlert,
    handleConfirm,
    error: showError,
  } = useAlert();
  const [carregandoProdutos, setCarregandoProdutos] = useState(false);
  const [itensCarrinho, setItensCarrinho] = useState<any[]>([]);
  const [modalStatus, setModalStatus] = useState<
    "redirecionando" | "sucesso" | "erro" | null
  >(null);
  const [showModal, setShowModal] = useState(false);
  const [webhookData, setWebhookData] = useState<any>(null);
  const [loadingPagamento, setLoadingPagamento] = useState(false);

  useEffect(() => {
    const buscarItensCarrinho = async () => {
      setCarregandoProdutos(true);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("token") || localStorage.getItem("authToken")
            : null;

        const response = await fetch("/api/orders/cart", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });

        if (response.ok) {
          const data = await response.json();
          setItensCarrinho(data.itens || data || []);
        }
      } catch (error) {
        console.error("Erro ao buscar itens do carrinho:", error);
      } finally {
        setCarregandoProdutos(false);
      }
    };

    buscarItensCarrinho();
  }, []);
  if (!pedido) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary-500" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Carregando detalhes...
          </h3>
          <p className="text-gray-600 text-sm">
            Estamos preparando tudo para você
          </p>
        </div>
      </div>
    );
  }

  // Função auxiliar para extrair valor do frete
  const getFretePrice = (): number => {
    if (!pedido.frete) return 0;
    if (typeof pedido.frete === "number") return Number(pedido.frete);
    if (typeof pedido.frete === "object" && "preco" in pedido.frete) {
      return Number((pedido.frete as any).preco) || 0;
    }
    return 0;
  };

  const calcularSubtotalCarrinho = (): number => {
    if (itensCarrinho.length > 0) {
      return itensCarrinho.reduce((sum, item) => {
        const produto = item.produtoVariacao?.produto || {};
        const precoBase = Number(
          item.produtoVariacao?.preco || produto?.preco || item.preco || 0,
        ) || 0;
        const preco = produto?.emPromocao && produto?.precoPromocional
          ? Number(parseFloat(produto.precoPromocional) || precoBase)
          : precoBase;
        return sum + preco * (item.quantidade || 1);
      }, 0);
    }
    return Number(pedido.subtotal) || 0;
  };

  const subtotal = calcularSubtotalCarrinho();
  const totalComDesconto = subtotal + getFretePrice();

  return (
    <div className="space-y-4 sm:space-y-6">
      {error && (
        <div className="p-3 sm:p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg flex gap-3 text-sm sm:text-base">
          <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-red-900 dark:text-red-300">Erro</p>
            <p className="text-red-700 dark:text-red-400 text-xs sm:text-sm">{error}</p>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="p-3 sm:p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg flex gap-3 text-sm sm:text-base">
          <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-green-900 dark:text-green-300">Sucesso!</p>
            <p className="text-green-700 dark:text-green-400 text-xs sm:text-sm">
              {successMessage}
            </p>
          </div>
        </div>
      )}

      {/* Itens do Pedido */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 sm:p-6">
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
          <Package className="w-5 h-5 text-primary-500" />
          Itens
        </h3>

        {pedido.itens?.length > 0 ? (
          <div className="space-y-3 sm:space-y-4">
            {pedido.itens.map((item: ItemPedido, index: number) => (
              <div
                key={item.id || index}
                className="flex justify-between items-start pb-3 sm:pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white text-sm sm:text-base truncate">
                    {item.produtoNome ||
                      item.nome ||
                      item.sku ||
                      `Item ${index + 1}`}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-600 dark:text-gray-400">
                    <span>Qtd: {item.quantidade}</span>
                    {item.tamanho && <span>Tam: {item.tamanho}</span>}
                  </div>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white ml-2 text-sm sm:text-base whitespace-nowrap">
                  R${" "}
                  {((Number(item.preco) || 0) * (item.quantidade || 1))
                    .toFixed(2)
                    .replace(".", ",")}
                </p>
              </div>
            ))}
          </div>
        ) : carregandoProdutos ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
            <span className="ml-2 text-gray-600 text-sm">
              Carregando produtos...
            </span>
          </div>
        ) : itensCarrinho.length > 0 ? (
          <div className="space-y-3">
            {itensCarrinho.map((item: any, index: number) => {
              const nomeProduto =
                item.produtoVariacao?.produto?.nome ||
                item.produtoVariacao?.sku ||
                item.produtoNome ||
                item.nome ||
                `Item ${index + 1}`;
              const produto = item.produtoVariacao?.produto || {};
              const precoBase = Number(
                item.produtoVariacao?.preco || produto?.preco || item.preco || 0,
              ) || 0;
              const precoProduto = produto?.emPromocao && produto?.precoPromocional
                ? Number(parseFloat(produto.precoPromocional) || precoBase)
                : precoBase;
              const tamanho = item.produtoVariacao?.tamanho || item.tamanho;
              const sku = item.produtoVariacao?.sku || item.sku;

              return (
                <div
                  key={item.id || index}
                  className="flex justify-between items-start pb-3 sm:pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white text-sm sm:text-base truncate">
                      {nomeProduto}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-600 dark:text-gray-400">
                      <span>Qtd: {item.quantidade}</span>
                      {sku && <span className="text-gray-500 dark:text-gray-500">•</span>}
                      {sku && <span className="font-mono">{sku}</span>}
                      {tamanho && <span className="text-gray-500 dark:text-gray-500">•</span>}
                      {tamanho && <span>Tam: {tamanho}</span>}
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900 dark:text-white ml-2 text-sm sm:text-base whitespace-nowrap">
                    R${" "}
                    {(precoProduto * (item.quantidade || 1))
                      .toFixed(2)
                      .replace(".", ",")}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400 py-6 text-sm">
            Nenhum item encontrado
          </p>
        )}

      </div>

      {/* Endereço de Entrega */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 sm:p-6">
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
          <MapPin className="w-5 h-5 text-primary-500" />
          Endereço
        </h3>

        <div className="space-y-2 text-xs sm:text-sm">
          <p className="text-gray-600 dark:text-gray-400">
            {endereco.rua}, {endereco.numero}
            {endereco.complemento && ` - ${endereco.complemento}`}
          </p>
          <p className="text-gray-600 dark:text-gray-400">
            {endereco.bairro} - {endereco.cidade}, {endereco.estado}
          </p>
          <p className="text-gray-600 dark:text-gray-400 font-medium">CEP: {endereco.cep}</p>
        </div>
      </div>

      {/* Frete */}
      {frete && (
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 sm:p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
            <Truck className="w-5 h-5 text-primary-500" />
            Entrega
          </h3>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                {frete.nome}
              </p>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                {frete.prazoTexto}
              </p>
            </div>
            <p className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
              {frete.preco === 0 ? (
                <span className="text-green-600">Grátis</span>
              ) : (
                `R$ ${frete.preco.toFixed(2).replace(".", ",")}`
              )}
            </p>
          </div>
        </div>
      )}

      {/* Resumo do Pedido */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 sm:p-6">
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm sm:text-base">
          Resumo
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Subtotal</span>
            <span className="text-gray-900 dark:text-white">
              R$ {subtotal.toFixed(2).replace(".", ",")}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Frete</span>
            <span className="text-gray-900 dark:text-white">
              {getFretePrice() === 0 ? "Grátis" : `R$ ${getFretePrice().toFixed(2).replace(".", ",")}`}
            </span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between items-center">
            <span className="font-bold text-gray-900 dark:text-white">Total</span>
            <div className="text-right">
              <span className="text-xl font-bold text-primary-600">
                R$ {totalComDesconto.toFixed(2).replace(".", ",")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pagamento */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 sm:p-6">
        <h3 className="font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
          <CreditCard className="w-5 h-5 text-primary-500" />
          Pagamento
        </h3>

        <div className="p-3 sm:p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg text-center text-xs sm:text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-300">Mercado Pago</p>
          <p className="text-blue-700 dark:text-blue-400 mt-1">
            Você será redirecionado para pagar com segurança
          </p>
        </div>
      </div>

      {/* Segurança */}
      <div className="p-3 sm:p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg flex gap-3 text-xs sm:text-sm">
        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="font-semibold text-green-900 dark:text-green-300">Seu pedido é seguro</p>
          <p className="text-green-700 dark:text-green-400">Dados protegidos com criptografia</p>
        </div>
      </div>

      {/* Modal de Redirecionamento */}
      <PagamentoRedirecionamentoModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onNavigateToPedidos={async () => {
          const id = await (await import("@/lib/get-current-user-id")).getCurrentUserId();
          setShowModal(false);
          if (id) {
            router.push(`/usuario/${id}`);
          } else {
            router.push("/login");
          }
        }}
        status={modalStatus}
        webhookResponse={webhookData}
      />

      {/* Botões */}
      <div className="flex flex-col sm:flex-row sm:justify-center gap-2 sm:gap-4 pt-3 sm:pt-4">
        <Button
          onClick={onVoltar}
          disabled={loadingPagamento || loading}
          variant="outline"
          className="w-auto px-4 py-2 sm:py-2.5 text-sm sm:text-base"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
        <Button
          onClick={() => {
            // ✅ Abrir janela SINCRONAMENTE antes de qualquer operação async
            const newWindow = window.open("", "_blank");

            if (!newWindow) {
              showError(
                "Pop-up Bloqueado",
                "Pop-up foi bloqueado. Por favor, permita pop-ups neste site.",
              );
              return;
            }

            // ✅ Mostrar página de carregamento na janela vazia
            newWindow.document.write(`
              <!DOCTYPE html>
              <html>
              <head>
                <title>Redirecionando para Mercado Pago...</title>
                <style>
                  body {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100vh;
                    margin: 0;
                     background: #ffffff;

                  }
                  .container {
                    text-align: center;
                    background: white;
                    padding: 40px;
                    border-radius: 12px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.1);
                  }
                  .spinner {
                    border: 4px solid #f3f3f3;
                    border-top: 4px solid primary-500;
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 20px;
                  }
                  @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                  }
                  h2 { color: #333; margin: 0 0 10px 0; font-size: 18px; }
                  p { color: #666; margin: 0; font-size: 14px; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="spinner"></div>
                  <h2>Redirecionando...</h2>
                  <p>Por favor aguarde enquanto preparamos seu pagamento</p>
                </div>
              </body>
              </html>
            `);
            newWindow.document.close();

            setLoadingPagamento(true);
            setModalStatus("redirecionando");
            setShowModal(true);

            // ✅ Executar requisição async após abrir a janela
            (async () => {
              try {
                const token =
                  typeof window !== "undefined"
                    ? localStorage.getItem("token") ||
                      localStorage.getItem("authToken")
                    : null;

                if (!token) {
                  throw new Error("Token não autenticado");
                }

                const enderecoData = endereco;
                // Estrutura conforme curl fornecido (criar pedido primeiro)
                const checkoutPayload: any = {
                  endereco: {
                    rua: enderecoData.rua,
                    numero: enderecoData.numero,
                    complemento: enderecoData.complemento || "",
                    bairro: enderecoData.bairro,
                    cidade: enderecoData.cidade,
                    estado: enderecoData.estado,
                    cep: enderecoData.cep.replace(/\D/g, ""),
                  },
                };

                if (frete && (frete as any).melhorenvioServiceId) {
                  checkoutPayload.melhorenvio_service_id = (frete as any).melhorenvioServiceId;
                }

                // 3) Agora chamar o webhook para gerar o link de pagamento
                console.log("[CHECKOUT-FRONT] Payload enviado:", JSON.stringify(checkoutPayload, null, 2));
                const response = await fetch("/api/webhook/mercadopago", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify(checkoutPayload),
                });

                console.log("[CHECKOUT-FRONT] Response status:", response.status);
                const responseText = await response.text();
                console.log("[CHECKOUT-FRONT] Response body:", responseText.substring(0, 500));

                if (!response.ok) {
                  let errorMsg = "Erro ao processar pagamento";
                  try {
                    const errorData = JSON.parse(responseText);
                    console.error("[CHECKOUT-FRONT] Erro backend:", JSON.stringify(errorData, null, 2));
                    errorMsg = errorData.message || errorMsg;
                  } catch {
                    console.error("[CHECKOUT-FRONT] Erro raw:", responseText.substring(0, 300));
                  }
                  throw new Error(errorMsg);
                }

                const webhookResponse = JSON.parse(responseText);
                console.log("[CHECKOUT-FRONT] Sucesso:", JSON.stringify(webhookResponse, null, 2).substring(0, 300));

                // Extrair URL de pagamento com validação
                const urlPagamento =
                  webhookResponse?.url ||
                  webhookResponse?.paymentUrl ||
                  webhookResponse?.initPoint ||
                  webhookResponse?.preference?.init_point;

                const pedidoId =
                  webhookResponse?.pedidoId ||
                  webhookResponse?.id ||
                  webhookResponse?.preference?.external_reference;

                // Validar se URL é válida antes de usar
                if (
                  urlPagamento &&
                  typeof urlPagamento === "string" &&
                  urlPagamento.startsWith("http")
                ) {
                  // ✅ Atualizar a janela já aberta com a URL real
                  newWindow.location.href = urlPagamento;

                  setModalStatus("sucesso");
                } else {
                  // Erro: não conseguiu extrair URL de pagamento
                  console.error("[PAGAMENTO] ❌ URL não encontrada", {
                    urlPagamento,
                    response: webhookResponse,
                  });
                  newWindow.close();
                  setModalStatus("erro");
                  setWebhookData({
                    message:
                      "Não foi possível gerar o link de pagamento. Por favor, tente novamente.",
                  });
                }
              } catch (err: any) {
                newWindow.close();
                setModalStatus("erro");
                console.error("[PAGAMENTO] ❌ Erro:", err);
                setWebhookData({
                  message:
                    err.message ||
                    "Erro ao processar pagamento. Tente novamente.",
                });
              } finally {
                setLoadingPagamento(false);
              }
            })();
          }}
          disabled={loadingPagamento || loading}
          className="w-auto px-4 py-2 sm:py-2.5 text-sm sm:text-base bg-primary-500 hover:bg-primary-600 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loadingPagamento ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processando Pagamento...
            </>
          ) : (
            "Confirmar e Pagar"
          )}
        </Button>
      </div>
      <AlertModal
        isOpen={isOpen}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={closeAlert}
        onConfirm={alertConfig.onConfirm ? handleConfirm : undefined}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        showCancelButton={alertConfig.showCancelButton}
        autoClose={alertConfig.autoClose}
      />
    </div>
  );
}
