// components/frete/OpcoesFrete.tsx
"use client";

import { OpcaoFrete } from "@/hooks/useFrete";
import {
  AlertCircle,
  Check,
  Clock,
  DollarSign,
  Package,
  TrendingDown,
  Zap,
} from "lucide-react";

interface OpcoesFreteProps {
  opcoes: OpcaoFrete[];
  opcaoSelecionada: OpcaoFrete | null;
  onSelecionar: (opcao: OpcaoFrete) => void;
  carregando: boolean;
  erro: string;
}

export function OpcoesFrete({
  opcoes,
  opcaoSelecionada,
  onSelecionar,
  carregando,
  erro,
}: OpcoesFreteProps) {
  // Função para obter informações do serviço
  const getInfoServico = (servico: string) => {
    if (servico === "04014") {
      return {
        nome: "SEDEX",
        descricao: "Entrega Rápida",
        icone: <Zap className="w-6 h-6" />,
        cor: "from-red-50 to-red-100",
        bordoCor: "border-red-300",
        badgeCor: "bg-red-100 text-red-700 border-red-300",
        textoCor: "text-red-600",
        tipoBadge: "⚡ RÁPIDO",
      };
    }
    return {
      nome: "PAC",
      descricao: "Entrega Econômica",
      icone: <Package className="w-6 h-6" />,
      cor: "from-blue-50 to-blue-100",
      bordoCor: "border-blue-300",
      badgeCor: "bg-blue-100 text-blue-700 border-blue-300",
      textoCor: "text-blue-600",
      tipoBadge: "💰 ECONÔMICO",
    };
  };

  // Calcular diferença de preço
  const getDiferencaPreco = () => {
    if (opcoes.length < 2) return null;
    const sedex = opcoes.find((o) => o.servico === "04014");
    const pac = opcoes.find((o) => o.servico === "04510");

    if (sedex && pac) {
      const diferenca = sedex.preco - pac.preco;
      return {
        texto:
          diferenca > 0
            ? `SEDEX é R$ ${diferenca.toFixed(2).replace(".", ",")} mais caro`
            : `PAC é R$ ${Math.abs(diferenca).toFixed(2).replace(".", ",")} mais barato`,
        eh_economico: diferenca > 0,
      };
    }
    return null;
  };

  const diferenca = getDiferencaPreco();

  if (carregando) {
    return (
      <div className="w-full p-8 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-neutral-800 dark:to-neutral-900 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-base font-semibold text-gray-700 dark:text-gray-300">
            Consultando opções de entrega...
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Conectando à API Fretnet</p>
        </div>
      </div>
    );
  }

  if (erro) {
    return (
      <div className="w-full p-4 bg-yellow-50 dark:bg-yellow-950/20 border-l-4 border-yellow-400 dark:border-yellow-600 rounded-lg flex gap-3">
        <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-yellow-900 dark:text-yellow-300">Aviso</p>
          <p className="text-sm text-yellow-800 dark:text-yellow-400">{erro}</p>
        </div>
      </div>
    );
  }

  if (!opcoes || opcoes.length === 0) {
    return (
      <div className="w-full p-6 bg-gray-50 dark:bg-neutral-800 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
        <p className="text-gray-600 dark:text-gray-400">Nenhuma opção de entrega disponível</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      {/* Cabeçalho com informações */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Package className="w-5 h-5 text-primary-600" />
          Escolha seu tipo de entrega
        </h3>
        {diferenca && (
          <div className="flex items-center gap-1 px-3 py-1 bg-green-100 rounded-full text-xs font-semibold text-green-700">
            <TrendingDown className="w-3 h-3" />
            {diferenca.texto}
          </div>
        )}
      </div>

      {/* Cartões de opções */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {opcoes.map((opcao) => {
          const info = getInfoServico(opcao.servico);
          const selecionado = opcaoSelecionada?.servico === opcao.servico;

          return (
            <button
              key={opcao.servico}
              onClick={() => onSelecionar(opcao)}
              className={`relative p-5 rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                selecionado
                  ? `${info.bordoCor} bg-gradient-to-br ${info.cor} shadow-lg scale-105`
                  : "border-gray-300 dark:border-gray-600 bg-white dark:bg-neutral-800 hover:border-primary-300 hover:shadow-md"
              }`}
            >
              {/* Badge de seleção */}
              {selecionado && (
                <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center shadow-lg">
                  <Check className="w-5 h-5 text-white" />
                </div>
              )}

              {/* Conteúdo do cartão */}
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        selecionado ? "bg-white/50" : "bg-gray-100 dark:bg-neutral-700"
                      }`}
                    >
                      <div className={info.textoCor}>{info.icone}</div>
                    </div>
                    <div className="text-left">
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {info.nome}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{info.descricao}</p>
                    </div>
                  </div>
                </div>

                {/* Badge tipo */}
                <div
                  className={`inline-block px-3 py-1 rounded-full border text-xs font-bold ${info.badgeCor}`}
                >
                  {info.tipoBadge}
                </div>

                {/* Detalhes */}
                <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                  {/* Prazo */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm font-medium">Prazo:</span>
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {opcao.prazo} dias úteis
                    </span>
                  </div>

                  {/* Valor */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm font-medium">Valor:</span>
                    </div>
                    {opcao.preco === 0 ? (
                      <span className="font-bold text-green-600 text-lg">
                        GRÁTIS
                      </span>
                    ) : (
                      <span className="font-bold text-gray-900 dark:text-white text-lg">
                        R$ {opcao.preco.toFixed(2).replace(".", ",")}
                      </span>
                    )}
                  </div>
                </div>

                {/* Botão de ação (visual feedback) */}
                <div className="pt-2">
                  {selecionado ? (
                    <div className="text-center text-sm font-semibold text-primary-600">
                      ✓ Selecionado
                    </div>
                  ) : (
                    <div className="text-center text-sm font-semibold text-gray-500">
                      Clique para selecionar
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Informações de segurança */}
      <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800 text-center text-sm text-blue-900 dark:text-blue-300">
        <p className="font-semibold">✓ Cotação em tempo real da Fretnet</p>
        <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
          Preços e prazos atualizados para o seu CEP
        </p>
      </div>
    </div>
  );
}
