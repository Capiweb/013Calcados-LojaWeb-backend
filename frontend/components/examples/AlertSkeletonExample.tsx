"use client";

import AlertModal from "@/components/Modals/AlertModal";
import {
  SkeletonLoader,
  SkeletonProductCard,
} from "@/components/Skeleton/Skeleton";
import { useAlert } from "@/hooks/useAlert";
import React from "react";

/**
 * Exemplo de uso dos componentes AlertModal e Skeleton
 * Este arquivo demonstra como usar os novos componentes de alerta e carregamento
 */

export default function AlertSkeletonExample() {
  const {
    isOpen,
    alertConfig,
    handleConfirm,
    closeAlert,
    success,
    error,
    warning,
    info,
  } = useAlert();
  const [isLoading, setIsLoading] = React.useState(false);

  // Exemplo 1: Alerta de sucesso
  const handleSuccessAlert = () => {
    success(
      "Parabéns!",
      "Seu pedido foi confirmado com sucesso!\nPedido #123456\nTotal: R$ 299,90",
      { autoClose: 4000 }
    );
  };

  // Exemplo 2: Alerta de erro
  const handleErrorAlert = () => {
    error(
      "Erro ao Processar",
      "Não foi possível completar a compra. Por favor, tente novamente ou entre em contato com suporte.",
      {
        confirmText: "Entendi",
      }
    );
  };

  // Exemplo 3: Alerta de aviso com confirmação
  const handleWarningAlert = () => {
    warning(
      "Confirmar Ação",
      "Tem certeza que deseja remover este produto do carrinho?",
      {
        confirmText: "Sim, Remover",
        cancelText: "Cancelar",
        onConfirm: async () => {
          success("Removido", "Produto removido do carrinho", {
            autoClose: 2000,
          });
        },
      }
    );
  };

  // Exemplo 4: Alerta informativo
  const handleInfoAlert = () => {
    info(
      "Informação Importante",
      "Frete grátis para compras acima de R$ 100.\nPromoção válida até 31 de dezembro!",
      { autoClose: 5000 }
    );
  };

  // Exemplo 5: Carregamento simulado com Skeleton
  const handleLoadingExample = async () => {
    setIsLoading(true);
    // Simular requisição à API
    setTimeout(() => {
      setIsLoading(false);
      success("Carregado!", "Produtos carregados com sucesso", {
        autoClose: 3000,
      });
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Cabeçalho */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 font-petra">
            Exemplos: Modais e Skeleton
          </h1>
          <p className="text-gray-600">
            Explore os diferentes tipos de alertas e estados de carregamento
          </p>
        </div>

        {/* Grid de Exemplos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Botão 1: Sucesso */}
          <button
            onClick={handleSuccessAlert}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            ✓ Alerta de Sucesso
          </button>

          {/* Botão 2: Erro */}
          <button
            onClick={handleErrorAlert}
            className="bg-red-500 hover:bg-red-600 text-white font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            ✕ Alerta de Erro
          </button>

          {/* Botão 3: Aviso */}
          <button
            onClick={handleWarningAlert}
            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            ⚠ Alerta de Aviso
          </button>

          {/* Botão 4: Informação */}
          <button
            onClick={handleInfoAlert}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            ℹ Alerta Informativo
          </button>

          {/* Botão 5: Carregamento */}
          <button
            onClick={handleLoadingExample}
            disabled={isLoading}
            className="bg-primary-500 hover:bg-primary-600 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg disabled:cursor-not-allowed"
          >
            {isLoading ? "Carregando..." : "⌛ Simular Carregamento"}
          </button>
        </div>

        {/* Exemplo de Skeleton */}
        <div className="bg-white rounded-lg p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 font-petra">
            Exemplos de Skeleton Loading
          </h2>

          {isLoading ? (
            <div>
              <h3 className="text-lg font-semibold mb-4">
                Carregando produtos...
              </h3>
              <SkeletonProductCard count={3} />
            </div>
          ) : (
            <div className="bg-green-50 p-6 rounded-lg border-2 border-green-200">
              <p className="text-green-700">
                ✓ Produtos carregados com sucesso!
              </p>
            </div>
          )}

          {/* Outros exemplos de Skeleton */}
          <div className="mt-8 space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Skeleton de Texto</h3>
              <SkeletonLoader type="text" />
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Skeleton de Header</h3>
              <SkeletonLoader type="header" />
            </div>
          </div>
        </div>

        {/* Documentação */}
        <div className="mt-12 bg-blue-50 border-2 border-blue-200 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-blue-900 mb-4 font-petra">
            💡 Como Usar
          </h2>
          <div className="text-blue-800 space-y-3">
            <p>
              <strong>Importar o hook:</strong>
            </p>
            <code className="bg-white p-3 block rounded border border-blue-300">
              import &#123; useAlert &#125; from &quot;@/hooks&quot;;
            </code>

            <p className="mt-4">
              <strong>Usar em seu componente:</strong>
            </p>
            <code className="bg-white p-3 block rounded border border-blue-300 whitespace-pre-wrap">
              {`const { success, error } = useAlert();

// Mostrar alerta de sucesso
success("Título", "Mensagem", { autoClose: 3000 });

// Mostrar alerta de erro
error("Erro", "Algo deu errado");`}
            </code>

            <p className="mt-4">
              <strong>Importar Skeleton:</strong>
            </p>
            <code className="bg-white p-3 block rounded border border-blue-300">
              import &#123; SkeletonProductCard &#125; from
              &quot;@/components/Skeleton/Skeleton&quot;;
            </code>
          </div>
        </div>
      </div>

      {/* Modal AlertModal */}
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
        autoClose={alertConfig.autoClose}
      />
    </div>
  );
}
