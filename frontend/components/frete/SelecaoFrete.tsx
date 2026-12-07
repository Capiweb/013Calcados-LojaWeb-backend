// components/frete/SelecaoFrete.tsx
"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { OpcaoFrete, useFrete } from "@/hooks/useFrete";
import { AlertCircle, Check, Loader2, Package, Zap } from "lucide-react";
import { useEffect, useRef } from "react";

interface SelecaoFreteProps {
  cep: string;
  valorTotal: number;
  quantidadeItens?: number;
  onFreteSelecionado?: (frete: OpcaoFrete | null) => void;
}

export function SelecaoFrete({
  cep,
  valorTotal,
  quantidadeItens = 1,
  onFreteSelecionado,
}: SelecaoFreteProps) {
  const {
    carregando,
    erro,
    dadosFrete,
    opcaoSelecionada,
    calcularFrete,
    selecionarFrete,
    carregarFreteLocalStorage,
  } = useFrete();

  // ✅ Rastrear última chamada para evitar duplicatas
  const ultimaOpcaoRef = useRef<string | null>(null);

  useEffect(() => {
    const cepLimpo = cep.replace(/\D/g, "");
    if (cepLimpo.length === 8) {
      // Always recalculate shipping when CEP changes or value changes
      calcularFrete({
        cepDestino: cepLimpo,
        valorDeclarado: valorTotal,
        quantidadeItens,
      });
    }
  }, [
    cep,
    valorTotal,
    quantidadeItens,
    calcularFrete,
    // removed carregarFreteLocalStorage: we always re-query
  ]);

  useEffect(() => {
    // ✅ Guard: Só chamar se realmente há uma nova seleção
    if (opcaoSelecionada && onFreteSelecionado) {
      const chaveOpcao = `${opcaoSelecionada.servico}:${opcaoSelecionada.preco}`;

      // Se é a mesma opção, não fazer nada
      if (ultimaOpcaoRef.current === chaveOpcao) {
        return;
      }

      ultimaOpcaoRef.current = chaveOpcao;
      onFreteSelecionado(opcaoSelecionada);
    }
  }, [opcaoSelecionada]); // ✅ Remover onFreteSelecionado das dependências

  if (carregando) {
    return (
      <div className="space-y-2 sm:space-y-3">
        <div className="flex items-center justify-center gap-2 py-4 sm:py-6 px-3 sm:px-4 bg-primary-50 dark:bg-primary-950/20 rounded-lg border-2 border-dashed border-primary-200 dark:border-primary-800">
          <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
          <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
            Consultando Fretnet...
          </span>
        </div>
      </div>
    );
  }

  if (erro) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{erro}</AlertDescription>
      </Alert>
    );
  }

  if (!dadosFrete?.opcoes || dadosFrete.opcoes.length === 0) {
    return (
      <div className="p-3 sm:p-4 text-center bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-xs sm:text-sm text-yellow-800 font-medium">
          Nenhuma opção de entrega
        </p>
        <p className="text-xs text-yellow-700 mt-1">Verifique o CEP</p>
      </div>
    );
  }

  const getServiceInfo = (servico: string) => {
    if (servico === "04014") {
      return {
        nome: "SEDEX",
        icone: <Zap className="w-6 h-6" />,
        cor: "from-red-50 to-red-100",
        bordoCor: "border-red-300 dark:border-red-700",
        bgCor: "bg-red-50 dark:bg-red-950/30",
      };
    }
    return {
      nome: "PAC",
      icone: <Package className="w-6 h-6" />,
      cor: "from-blue-50 to-blue-100",
      bordoCor: "border-blue-300 dark:border-blue-700",
      bgCor: "bg-blue-50 dark:bg-blue-950/30",
    };
  };

  return (
    <div className="space-y-2 sm:space-y-3">
      <div role="radiogroup" aria-label="Opções de frete" className="space-y-2">
        {dadosFrete.opcoes.map((opcao) => {
          const info = getServiceInfo(opcao.servico);
          const selecionado =
            opcaoSelecionada?.servico === opcao.servico &&
            Number(opcaoSelecionada?.preco) === Number(opcao.preco);

          return (
            <label
              key={`${opcao.servico}:${opcao.preco}`}
              role="radio"
              aria-checked={selecionado}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  selecionarFrete(opcao);
                }
              }}
              className={`w-full p-3 sm:p-4 rounded-lg border-2 transition-all text-left flex items-center justify-between gap-3 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-200 ${
                selecionado
                  ? `${info.bordoCor} ${info.bgCor} shadow-md`
                  : "border-gray-200 dark:border-gray-600 bg-white dark:bg-neutral-700/40 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-neutral-700"
              }`}
            >
              <input
                type="radio"
                name="frete"
                className="sr-only"
                checked={selecionado}
                onChange={() => selecionarFrete(opcao)}
                aria-hidden
              />

              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                    selecionado
                      ? "bg-primary-500 border-primary-500"
                      : "border-gray-300 group-hover:border-primary-400"
                  }`}
                >
                  {selecionado && <Check className="w-3 h-3 text-white" />}
                </div>

                <div className="text-left min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-primary-500 shrink-0">{info.icone}</span>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base truncate">
                      {opcao.companyName ? (
                        <>
                          {opcao.companyName}
                          {opcao.serviceName ? (
                            <span className="text-gray-500"> • {opcao.serviceName}</span>
                          ) : null}
                        </>
                      ) : (
                        opcao.nome || info.nome
                      )}
                    </p>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
                    {opcao.prazoTexto}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                {opcao.preco === 0 ? (
                  <div className="flex flex-col items-end">
                    <p className="font-bold text-green-600 text-sm sm:text-base">Grátis</p>
                    <p className="text-xs text-green-600">Promo</p>
                  </div>
                ) : (
                  <p className="font-bold text-gray-900 dark:text-white text-base sm:text-lg">
                    R${" "}
                    {typeof opcao.preco === "number"
                      ? opcao.preco.toFixed(2).replace(".", ",")
                      : "0,00"}
                  </p>
                )}
              </div>
            </label>
          );
        })}
      </div>

      {/* Info */}
      <div className="mt-2 sm:mt-3 p-2 sm:p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg text-center text-xs text-blue-900 dark:text-blue-300">
        <p className="font-medium">Cotacao em tempo real</p>
      </div>
    </div>
  );
}
