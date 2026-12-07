"use client";

import { Button } from "@/components/ui/button";
import { EnderecoFormData, PagamentoFormData } from "@/hooks/useCheckoutForm";
import { AlertCircle, CheckCircle, Package, Truck } from "lucide-react";

interface ConfirmacaoCompraProps {
  endereco: EnderecoFormData;
  pagamento: PagamentoFormData;
  pedidoId?: string;
  error: string;
  loading: boolean;
  onConfirmar: () => Promise<void>;
  onVoltar: () => void;
}

export function ConfirmacaoCompra({
  endereco,
  pagamento,
  pedidoId,
  error,
  loading,
  onConfirmar,
  onVoltar,
}: ConfirmacaoCompraProps) {
  const formatarMetodoPagamento = (metodo: string): string => {
    const mapa: Record<string, string> = {
      credito: "Cartão de Crédito",
      debito: "Cartão de Débito",
      pix: "PIX",
      boleto: "Boleto Bancário",
    };
    return mapa[metodo] || metodo;
  };

  const formatarCEP = (cep: string) => {
    const limpo = cep.replace(/\D/g, "");
    return `${limpo.slice(0, 5)}-${limpo.slice(5)}`;
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        {pedidoId ? (
          <>
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
              Pedido Realizado com Sucesso!
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Obrigado por comprar na 013 Calçados
            </p>
            <div className="bg-gray-50 dark:bg-neutral-800 p-4 rounded-lg inline-block">
              <p className="text-sm text-gray-600 dark:text-gray-400">Número do Pedido</p>
              <p className="text-2xl font-bold text-primary-600 font-mono">
                #{pedidoId.slice(0, 8).toUpperCase()}
              </p>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              Resumo do Pedido
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Verifique os dados abaixo antes de confirmar
            </p>
          </>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          <span className="text-red-600 dark:text-red-400">{error}</span>
        </div>
      )}

      {/* Endereço de Entrega */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Truck className="w-6 h-6 text-primary-500" />
          <h3 className="font-semibold text-gray-800 dark:text-white">Endereço de Entrega</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600 dark:text-gray-400">CEP</p>
            <p className="font-medium text-gray-800 dark:text-gray-200">
              {formatarCEP(endereco.cep)}
            </p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Rua</p>
            <p className="font-medium text-gray-800 dark:text-gray-200">{endereco.rua}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Número</p>
            <p className="font-medium text-gray-800 dark:text-gray-200">{endereco.numero}</p>
          </div>
          {endereco.complemento && (
            <div>
              <p className="text-gray-600 dark:text-gray-400">Complemento</p>
              <p className="font-medium text-gray-800 dark:text-gray-200">
                {endereco.complemento}
              </p>
            </div>
          )}
          <div>
            <p className="text-gray-600 dark:text-gray-400">Bairro</p>
            <p className="font-medium text-gray-800 dark:text-gray-200">{endereco.bairro}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Cidade</p>
            <p className="font-medium text-gray-800 dark:text-gray-200">
              {endereco.cidade}, {endereco.estado}
            </p>
          </div>
        </div>
      </div>

      {/* Forma de Pagamento */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Package className="w-6 h-6 text-primary-500" />
          <h3 className="font-semibold text-gray-800 dark:text-white">Forma de Pagamento</h3>
        </div>

        <div className="text-sm">
          <p className="text-gray-600 dark:text-gray-400">Método</p>
          <p className="font-medium text-gray-800 dark:text-gray-200">
            {formatarMetodoPagamento(pagamento.metodo)}
          </p>
        </div>

        {(pagamento.metodo === "credito" || pagamento.metodo === "debito") && (
          <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Titular do Cartão</p>
              <p className="font-medium text-gray-800 dark:text-gray-200">
                {pagamento.nomeCartao}
              </p>
            </div>
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">Número do Cartão</p>
              <p className="font-medium text-gray-800 dark:text-gray-200 font-mono">
                **** **** **** {pagamento.numeroCartao?.slice(-4)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Validade</p>
                <p className="font-medium text-gray-800 dark:text-gray-200">
                  {pagamento.validadeCartao}
                </p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">CVC</p>
                <p className="font-medium text-gray-800 dark:text-gray-200">***</p>
              </div>
            </div>
          </div>
        )}

        {pagamento.metodo === "pix" && (
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-sm text-blue-800 dark:text-blue-300">
            ✓ QR Code PIX será enviado por email após confirmação
          </div>
        )}

        {pagamento.metodo === "boleto" && (
          <div className="bg-primary-50 dark:bg-primary-950/20 border border-primary-200 dark:border-primary-800 rounded-lg p-4 text-sm text-primary-800 dark:text-primary-300">
            ✓ Código de barras será enviado por email
          </div>
        )}
      </div>

      {/* Segurança */}
      <div className="flex items-center gap-2 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
        <span className="text-green-700 dark:text-green-300 text-sm">
          Compre 100% seguro e protegido por criptografia
        </span>
      </div>

      {/* Botões de Ação */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 pt-6">
        <Button
          variant="outline"
          onClick={onVoltar}
          disabled={loading}
          className="flex-1 px-6 py-3 rounded-lg"
        >
          Voltar
        </Button>
        <Button
          variant="default"
          onClick={onConfirmar}
          disabled={loading || !!pedidoId}
          className="flex-1 px-6 py-3 rounded-lg"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
              Processando...
            </>
          ) : pedidoId ? (
            "✓ Pedido Confirmado"
          ) : (
            "Confirmar Pedido"
          )}
        </Button>
      </div>
    </div>
  );
}
