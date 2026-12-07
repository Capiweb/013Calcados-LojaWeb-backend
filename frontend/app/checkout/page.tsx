/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { FormEndereco } from "@/components/FormEndereco";
import { CheckoutPageLoading } from "@/components/LoadingPages";
import AuthGuard from "@/components/auth/AuthGuard";
import { SelecaoFrete } from "@/components/frete/SelecaoFrete";
import { useCart } from "@/hooks/useCart";
import { useCheckoutForm } from "@/hooks/useCheckoutForm";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { CartItem, EnderecoEntrega, PedidoResumo } from "@/types/checkout";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  CreditCard,
  Package,
  Truck,
} from "lucide-react";
import { RevisaoPedido } from "../../components/frete/RevisaoPedido";
import { OpcaoFrete } from "../../hooks/useFrete";

interface CheckoutContentProps {
  cart: any;
  cartLoading: boolean;
  step: string;
  loading: boolean;
  error: string;
  successMessage: string;
  proximaEtapa: (frete?: OpcaoFrete | null) => Promise<boolean>;
  etapaAnterior: () => void;
  enderecoForm: any;
  pedidoData: PedidoResumo;
  buscandoCEP: boolean;
  setEnderecoOriginal?: React.Dispatch<React.SetStateAction<any>>; // 🆕
}

export default function CheckoutPage() {
  const { cart, isLoading: cartLoading } = useCart();
  const {
    step,
    loading,
    error,
    successMessage,
    proximaEtapa,
    etapaAnterior,
    enderecoForm,
    pedidoData,
    buscandoCEP,
    setEnderecoOriginal, // 🆕 Função para rastrear endereço original
  } = useCheckoutForm();

  return (
    <AuthGuard requireAuth={true} redirectTo="/login">
      <CheckoutContent
        cart={cart}
        cartLoading={cartLoading}
        step={step}
        loading={loading}
        error={error}
        successMessage={successMessage}
        proximaEtapa={proximaEtapa}
        etapaAnterior={etapaAnterior}
        enderecoForm={enderecoForm}
        pedidoData={pedidoData}
        buscandoCEP={buscandoCEP}
        setEnderecoOriginal={setEnderecoOriginal}
      />
    </AuthGuard>
  );
}

function CheckoutContent({
  cart,
  cartLoading,
  step,
  loading,
  error,
  successMessage,
  proximaEtapa,
  etapaAnterior,
  enderecoForm,
  pedidoData,
  buscandoCEP,
  setEnderecoOriginal,
}: CheckoutContentProps) {
  const router = useRouter();
  const [freteSelecionado, setFreteSelecionado] = useState<OpcaoFrete | null>(
    () => {
      if (typeof window !== "undefined") {
        const salvo = localStorage.getItem("checkout_frete_selecionado");
        if (salvo) {
          try {
            return JSON.parse(salvo);
          } catch {
            return null;
          }
        }
      }
      return null;
    },
  );
  const [loadingFrete, setLoadingFrete] = useState(false);
  const [successFrete, setSuccessFrete] = useState("");

  const handleFreteSelecionado = useCallback(
    async (frete: OpcaoFrete | null) => {
      if (!frete) {
        console.warn("[CHECKOUT] Frete nulo, ignorando");
        return;
      }

      // ✅ Guard 1: não fazer requisição se já está carregando
      if (loadingFrete) {
        console.warn(
          "[CHECKOUT] Já existe uma requisição de frete em andamento",
        );
        return;
      }

      setFreteSelecionado(frete);
      setLoadingFrete(true);
      setSuccessFrete("");

      // Do not persist selected frete to localStorage; keep in-memory only

      try {
        setSuccessFrete(
          `✓ ${frete.nome} - R$ ${frete.preco.toFixed(2).replace(".", ",")} selecionado!`,
        );
        setTimeout(() => setSuccessFrete(""), 3000);
      } catch (error) {
        console.error("[CHECKOUT] ❌ Erro na requisição:", error);
      } finally {
        setLoadingFrete(false);
      }
    },
    [loadingFrete],
  ); // ✅ Dependência correta

  const items: CartItem[] = cart?.itens || [];

  const total: number = items.reduce((sum: number, item: CartItem) => {
    const produto = (item.produtoVariacao as any)?.produto || {};
    const precoBase = Number(
      item.produtoVariacao?.preco || produto?.preco || item.preco || 0,
    ) || 0;
    const precoPromocional = produto?.emPromocao && produto?.precoPromocional
      ? Number(parseFloat(produto.precoPromocional) || precoBase)
      : undefined;
    const unitPrice = precoPromocional !== undefined ? precoPromocional : precoBase;
    return sum + unitPrice * (item.quantidade || 1);
  }, 0);

  const totalComFrete = total + (freteSelecionado?.preco || 0);
  const totalFinal = totalComFrete;

  if (cartLoading) {
    return <CheckoutPageLoading />;
  }

  if (!cartLoading && items.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-neutral-950 flex items-center justify-center">
        <div className="text-center max-w-md">
          <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Carrinho Vazio
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Adicione produtos ao seu carrinho para continuar
          </p>
          <Button
            onClick={() => router.push("/produtos")}
            className="bg-primary-500 hover:bg-primary-600 text-white"
          >
            Voltar às Compras
          </Button>
        </div>
      </div>
    );
  }

  const handleProximaEtapa = async () => {
    const sucesso = await proximaEtapa(freteSelecionado);
    if (!sucesso) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const prepararPedidoParaRevisao = (): PedidoResumo => {
    if (pedidoData) {
      return pedidoData;
    }

    return {
      itens: items.map((item) => ({
        produtoNome:
          item.produtoVariacao?.produto?.nome ||
          item.produtoNome ||
          item.produtoVariacao?.sku ||
          "Produto",
        sku: item.produtoVariacao?.sku,
        quantidade: item.quantidade,
        preco: (() => {
          const produto = (item.produtoVariacao as any)?.produto || {};
          const precoBase = Number(
            item.produtoVariacao?.preco || produto?.preco || item.preco || 0,
          ) || 0;
          const precoPromocional = produto?.emPromocao && produto?.precoPromocional
            ? Number(parseFloat(produto.precoPromocional) || precoBase)
            : undefined;
          return precoPromocional !== undefined ? precoPromocional : precoBase;
        })(),
        tamanho: item.produtoVariacao?.tamanho,
      })),
      subtotal: total,
      frete: freteSelecionado?.preco || 0,
      total: totalComFrete,
    };
  };

  return (
    <div
      className="min-h-screen bg-gray-50 dark:bg-neutral-950"
      role="application"
      aria-label="Página de Checkout"
    >
      {/* Skip to main content - Acessibilidade */}
      <a
        href="#checkout-main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-primary-500 focus:text-white focus:rounded"
      >
        Pular para conteúdo principal
      </a>

      {/* Header Breadcrumb - Minimalista */}
      <div className="sticky top-0 z-50 bg-white dark:bg-neutral-900 border-b border-transparent dark:border-gray-700">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between gap-4">
          <Button
            onClick={() => router.back()}
            variant="ghost"
            className="p-1.5 hover:opacity-70 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded-lg"
            aria-label="Voltar para a página anterior"
            title="Voltar"
          >
            <ArrowLeft className="w-5 h-5 text-[#101727] dark:text-white" aria-hidden="true" />
          </Button>

          <nav className="flex-1" role="navigation" aria-label="Breadcrumb">
            <ol className="flex items-center gap-2">
              <li>
                <Button
                  onClick={() => router.push("/")}
                  variant="ghost"
                  className="text-[#697282] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto cursor-pointer hover:text-[#101727] dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded px-1"
                  aria-label="Voltar ao início"
                >
                  Início
                </Button>
              </li>
              <li>
                <span
                  className="text-[#697282] text-xs sm:text-sm font-normal font-roboto"
                  aria-hidden="true"
                >
                  /
                </span>
              </li>
              <li>
                <Button
                  onClick={() => router.push("/carrinho")}
                  variant="ghost"
                  className="text-[#697282] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto cursor-pointer hover:text-[#101727] dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded px-1"
                  aria-label="Voltar ao carrinho"
                >
                  Carrinho
                </Button>
              </li>
              <li>
                <span
                  className="text-[#697282] text-xs sm:text-sm font-normal font-roboto"
                  aria-hidden="true"
                >
                  /
                </span>
              </li>
              <li>
                <span className="text-[#101727] dark:text-gray-200 text-xs sm:text-sm font-normal font-roboto">
                  {step === "endereco" && "Endereço"}
                  {step === "revisão" && "Pagamento"}
                  {step === "confirmação" && "Confirmação"}
                </span>
              </li>
            </ol>
          </nav>
        </div>
      </div>

      <main
        id="checkout-main"
        className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
      >
        {/* Steps Indicador - Design Melhorado */}
        <div
          className="mb-8 sm:mb-12"
          role="progressbar"
          aria-label="Progresso do checkout"
          aria-valuenow={step === "endereco" ? 1 : step === "revisão" ? 2 : 3}
          aria-valuemin={1}
          aria-valuemax={3}
        >
          <div className="flex items-center justify-between gap-2 sm:gap-3 lg:gap-4">
            {/* Step 1 - Endereço */}
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-sm sm:text-base transition-all duration-500 ${
                  step === "endereco"
                    ? "bg-primary-500 text-white ring-4 ring-primary-100"
                    : step === "revisão" || step === "confirmação"
                      ? "bg-primary-500 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                }`}
                aria-current={step === "endereco" ? "step" : undefined}
              >
                {step === "revisão" || step === "confirmação" ? (
                  <span className="text-lg" aria-hidden="true">
                    ✓
                  </span>
                ) : (
                  "1"
                )}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mt-2 text-center">
                Endereço
              </p>
            </div>

            {/* Linha conectora 1-2 */}
            <div
              className="flex-1 h-0.5 sm:h-1 mb-6 sm:mb-8"
              aria-hidden="true"
            >
              <div
                className={`h-full transition-all duration-500 ${
                  step === "revisão" || step === "confirmação"
                    ? "bg-primary-500"
                    : "bg-gray-300 dark:bg-gray-700"
                }`}
              />
            </div>

            {/* Step 2 - Pagamento */}
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-sm sm:text-base transition-all duration-500 ${
                  step === "revisão"
                    ? "bg-primary-500 text-white ring-4 ring-primary-100"
                    : step === "confirmação"
                      ? "bg-primary-500 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                }`}
                aria-current={step === "revisão" ? "step" : undefined}
              >
                {step === "confirmação" ? (
                  <span className="text-lg" aria-hidden="true">
                    ✓
                  </span>
                ) : (
                  "2"
                )}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mt-2 text-center">
                Pagamento
              </p>
            </div>

            {/* Linha conectora 2-3 */}
            <div
              className="flex-1 h-0.5 sm:h-1 mb-6 sm:mb-8"
              aria-hidden="true"
            >
              <div
                className={`h-full transition-all duration-500 ${
                  step === "confirmação" ? "bg-primary-500" : "bg-gray-300 dark:bg-gray-700"
                }`}
              />
            </div>

            {/* Step 3 - Confirmação */}
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-sm sm:text-base transition-all duration-500 ${
                  step === "confirmação"
                    ? "bg-primary-500 text-white ring-4 ring-primary-100"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                }`}
                aria-current={step === "confirmação" ? "step" : undefined}
              >
                {step === "confirmação" ? "3" : "3"}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mt-2 text-center">
                Confirmação
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          {/* Conteúdo Principal */}
          <div className="lg:col-span-2 order-2 lg:order-1 w-full">
            {/* Mensagens de Alerta */}
            {error && (
              <div
                className="mb-4 sm:mb-6 p-4 sm:p-5 bg-red-50 border-2 border-red-200 rounded-lg sm:rounded-xl flex gap-3 animate-in"
                role="alert"
                aria-live="assertive"
              >
                <AlertCircle
                  className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-bold text-red-900 text-sm sm:text-base">
                    Ops! Algo deu errado
                  </p>
                  <p className="text-red-700 text-xs sm:text-sm mt-1">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {successMessage && (
              <div
                className="mb-4 sm:mb-6 p-4 sm:p-5 bg-primary-50 border-2 border-primary-200 rounded-lg sm:rounded-xl flex gap-3"
                role="status"
                aria-live="polite"
              >
                <CheckCircle
                  className="w-5 h-5 text-primary-500 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-bold text-primary-900 text-sm sm:text-base">
                    Perfeito!
                  </p>
                  <p className="text-primary-700 text-xs sm:text-sm mt-1">
                    {successMessage}
                  </p>
                </div>
              </div>
            )}

            {successFrete && (
              <div
                className="mb-4 sm:mb-6 p-4 sm:p-5 bg-primary-50 border-2 border-primary-500 rounded-lg sm:rounded-xl flex gap-3 animate-in"
                role="status"
                aria-live="polite"
              >
                <CheckCircle
                  className="w-5 h-5 text-primary-500 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-bold text-primary-900 text-sm sm:text-base">
                    Frete Atualizado!
                  </p>
                  <p className="text-primary-700 text-xs sm:text-sm mt-1">
                    {successFrete}
                  </p>
                </div>
              </div>
            )}

            {/* Etapa: Endereço */}
            {step === "endereco" && (
              <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 shadow-sm">
                {/* Header com ícone */}
                <div className="bg-white dark:bg-neutral-900 border-b-2 border-[#f2f4f6] dark:border-gray-700 p-4 sm:p-6 flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                    <Package
                      className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-gray-900 dark:text-white text-base sm:text-xl font-poppins">
                      Endereço de Entrega
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm font-roboto">
                      Passo 1 de 3: Onde você quer receber?
                    </p>
                  </div>
                </div>

                {/* Conteúdo */}
                <div className="p-4 sm:p-6 lg:p-8">
                  <FormEndereco
                    form={enderecoForm}
                    buscandoCEP={buscandoCEP}
                    error={error}
                    successMessage={successMessage}
                    onEnderecoCarregado={setEnderecoOriginal}
                  />

                  {/* Seleção de Frete */}
                  {enderecoForm.watch("cep")?.length >= 8 && (
                    <>
                      <Separator className="my-6 sm:my-8" />
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 flex items-center gap-2 text-base sm:text-lg font-poppins">
                          <Truck
                            className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500"
                            aria-hidden="true"
                          />
                          Escolha como receber
                        </h3>
                        <SelecaoFrete
                          cep={enderecoForm.watch("cep")}
                          valorTotal={total}
                          quantidadeItens={items.length}
                          onFreteSelecionado={handleFreteSelecionado}
                        />
                      </div>
                    </>
                  )}

                  {/* Botões */}
                  <div className="flex flex-col sm:flex-row sm:justify-center gap-3 sm:gap-4 mt-8 sm:mt-10 pt-6 sm:pt-8 border-t-2 border-[#f2f4f6] dark:border-gray-700">
                    <Button
                      onClick={() => router.push("/carrinho")}
                      variant="outline"
                      className="w-auto px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold border-2 border-[#f2f4f6] hover:border-primary-500 hover:bg-primary-300 hover:text-white transition-colors"
                      aria-label="Voltar para o carrinho"
                    >
                      VOLTAR
                    </Button>
                    <Button
                      onClick={handleProximaEtapa}
                      disabled={
                        loading ||
                        buscandoCEP ||
                        (step === "endereco" &&
                          enderecoForm.watch("cep")?.length >= 8 &&
                          !freteSelecionado)
                      }
                      className="w-auto px-4 py-2 sm:py-2.5 text-xs sm:text-sm bg-primary-500 hover:bg-primary-700 text-white font-bold font-roboto transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Continuar para próxima etapa"
                    >
                      {loading || buscandoCEP ? (
                        <>
                          <div
                            className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"
                            aria-hidden="true"
                          />
                          Carregando...
                        </>
                      ) : (
                        "CONTINUAR"
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Etapa: Revisão */}
            {step === "revisão" && (
              <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 shadow-sm">
                {/* Header com ícone */}
                <div className="bg-white dark:bg-neutral-900 border-b-2 border-[#f2f4f6] dark:border-gray-700 p-4 sm:p-6 flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                    <CreditCard
                      className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-gray-900 dark:text-white text-base sm:text-xl font-poppins">
                      Forma de Pagamento
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm font-roboto">
                      Passo 2 de 3: Como você deseja pagar?
                    </p>
                  </div>
                </div>

                {/* Conteúdo */}
                <div className="p-4 sm:p-6 lg:p-8">
                  <RevisaoPedido
                    pedido={prepararPedidoParaRevisao()}
                    endereco={enderecoForm.getValues() as EnderecoEntrega}
                    loading={loading}
                    error={error}
                    successMessage={successMessage}
                    onVoltar={etapaAnterior}
                    frete={freteSelecionado || undefined}
                  />
                </div>
              </div>
            )}

            {/* Etapa: Confirmação */}
            {step === "confirmação" && (
              <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 shadow-sm">
                {/* Header com ícone */}
                <div className="bg-white dark:bg-neutral-900 border-b-2 border-[#f2f4f6] dark:border-gray-700 p-4 sm:p-6 flex items-center gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                    <CheckCircle
                      className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-gray-900 dark:text-white text-base sm:text-xl font-poppins">
                      Revisão do Pedido
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm font-roboto">
                      Passo 3 de 3: Confirme seu pedido
                    </p>
                  </div>
                </div>

                {/* Conteúdo */}
                <div className="p-4 sm:p-6 lg:p-8">
                  <RevisaoPedido
                    pedido={prepararPedidoParaRevisao()}
                    endereco={enderecoForm.getValues() as EnderecoEntrega}
                    loading={loading}
                    error={error}
                    successMessage={successMessage}
                    onVoltar={etapaAnterior}
                    frete={freteSelecionado || undefined}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Resumo do Pedido - Sidebar */}
          <aside className="lg:col-span-1 order-1 lg:order-2 h-fit">
            <div className="sticky top-24 space-y-4 sm:space-y-6">
              {/* Card Resumo - Responsivo */}
              <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 shadow-sm p-4 sm:p-6 lg:p-6">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 text-base sm:text-lg flex items-center gap-2 font-poppins">
                  <Package
                    className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500"
                    aria-hidden="true"
                  />
                  Seu Pedido
                </h3>

                {/* Itens */}
                <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6 pb-4 sm:pb-6 border-b-2 border-[#f2f4f6] dark:border-gray-700 max-h-64 sm:max-h-80 overflow-y-auto">
                  {cartLoading ? (
                    Array(3)
                      .fill(0)
                      .map((_, i) => (
                        <div key={i} className="space-y-2">
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-2 w-2/3" />
                        </div>
                      ))
                  ) : items.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm text-center py-4">
                      Sem itens
                    </p>
                  ) : (
                    items.map((item: CartItem) => (
                      <div key={item.id} className="text-xs sm:text-sm">
                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {item.produtoVariacao?.produto?.nome ||
                            item.produtoNome}
                        </p>
                          <div className="flex justify-between text-gray-600 dark:text-gray-400 text-xs mt-1">
                          <span>x{item.quantidade}</span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            R${" "}
                            {(() => {
                              const produto = (item.produtoVariacao as any)?.produto || {};
                              const precoBase = Number(
                                item.produtoVariacao?.preco || produto?.preco || item.preco || 0,
                              ) || 0;
                              const precoPromocional = produto?.emPromocao && produto?.precoPromocional
                                ? Number(parseFloat(produto.precoPromocional) || precoBase)
                                : undefined;
                              const unitPrice = precoPromocional !== undefined ? precoPromocional : precoBase;
                              return (unitPrice * item.quantidade)
                                .toFixed(2)
                                .replace(".", ",");
                            })()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Totalizador */}
                <div className="space-y-2 sm:space-y-4 mb-4 sm:mb-6 pb-4 sm:pb-6 border-b-2 border-[#f2f4f6] dark:border-gray-700 text-sm font-roboto">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Subtotal</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      R$ {total.toFixed(2).replace(".", ",")}
                    </span>
                  </div>

                  <div className="flex justify-between items-start">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Frete</span>
                    <span className="font-semibold text-gray-900 dark:text-white text-right">
                      {freteSelecionado &&
                      freteSelecionado.preco !== null &&
                      freteSelecionado.preco !== undefined ? (
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {freteSelecionado.preco === 0 ? (
                              <Badge className="bg-primary-100 text-primary-500 border-0 text-xs font-semibold">
                                Grátis
                              </Badge>
                            ) : (
                              <span>
                                R${" "}
                                {freteSelecionado.preco
                                  .toFixed(2)
                                  .replace(".", ",")}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 font-normal">
                            {freteSelecionado.nome} •{" "}
                            {freteSelecionado.prazoTexto ||
                              `${freteSelecionado.prazo} dias`}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 dark:text-gray-600">--</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Total - Destaque */}
                <div className="flex justify-between items-center bg-primary-50 dark:bg-primary-950/20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-4 sm:py-6 rounded-b-lg sm:rounded-b-2xl border-t-2 border-primary-500">
                  <span className="font-bold text-gray-900 dark:text-white text-base sm:text-lg font-poppins">
                    Total
                  </span>
                  <div className="text-right">
                    <span className="text-2xl sm:text-3xl font-bold text-primary-500">
                      R$ {totalFinal.toFixed(2).replace(".", ",")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
