/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { DadosFreteCheckout } from "../types/checkout";
import { useCart } from "./useCart";
import { OpcaoFrete } from "./useFrete";

// Schemas de validação
const EnderecoSchema = z.object({
  id: z.string().optional(), // ID do endereço já existente (evita POST duplicado)
  cep: z
    .string()
    .min(8, "CEP deve ter no mínimo 8 caracteres")
    .regex(/^\d{5}-?\d{3}$/, "CEP inválido"),
  rua: z.string().min(3, "Rua é obrigatória"),
  numero: z.string().min(1, "Número é obrigatório"),
  complemento: z.string().optional(),
  bairro: z.string().min(2, "Bairro é obrigatório"),
  cidade: z.string().min(2, "Cidade é obrigatória"),
  estado: z.string().length(2, "Estado deve ter 2 caracteres"),
});

// Remover schema de pagamento interno
// const PagamentoSchema = z.object({ ... }); // REMOVER

export type EnderecoFormData = z.infer<typeof EnderecoSchema>;
export type PagamentoFormData = any; // REMOVER TIPAGEM ESPECÍFICA

// Atualizar os steps para o novo fluxo
export type Step = "endereco" | "revisão" | "confirmação";

interface UseCheckoutFormReturn {
  // Estados
  step: Step;
  loading: boolean;
  error: string;
  successMessage: string;
  dadosFrete: DadosFreteCheckout | null;
  pedidoData: any; // Adicionar dados do pedido

  // Métodos de controle de etapa
  proximaEtapa: (frete?: OpcaoFrete | null) => Promise<boolean>;
  etapaAnterior: () => void;
  irParaEtapa: (novaEtapa: Step) => void;

  // Forms - REMOVER pagamentoForm
  enderecoForm: ReturnType<typeof useForm<EnderecoFormData>>;
  pagamentoForm: any; // REMOVER

  // Dados do endereço
  buscandoCEP: boolean;
  buscarEnderecoPorCEP: (cep: string) => Promise<void>;

  // Funções de frete
  calcularFreteCheckout: (cep: string, valorTotal: number) => Promise<any>;
  setDadosFrete: React.Dispatch<
    React.SetStateAction<DadosFreteCheckout | null>
  >;
  setEnderecoOriginal: React.Dispatch<
    React.SetStateAction<EnderecoFormData | null>
  >; // 🆕 Para rastrear o endereço original carregado

  // Funções do pedido
  criarCheckout: (enderecoData: any) => Promise<any>;

  // Envio - ATUALIZAR
  finalizarCheckout: (
    endereco: EnderecoFormData,
    frete?: OpcaoFrete,
  ) => Promise<string | null>;
}

export const useCheckoutForm = (): UseCheckoutFormReturn => {
  const [step, setStep] = useState<Step>(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const stepParam = urlParams.get("step");
      if (stepParam === "confirmação") {
        return "confirmação";
      }
    }
    return "endereco";
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [buscandoCEP, setBuscandoCEP] = useState(false);
  const [dadosFrete, setDadosFrete] = useState<DadosFreteCheckout | null>(null);
  const [pedidoData, setPedidoData] = useState<any>(null); // Adicionar estado para dados do pedido
  const [enderecoOriginal, setEnderecoOriginal] =
    useState<EnderecoFormData | null>(null); // 🆕 Rastrear endereço original carregado

  // Form para endereço
  const enderecoForm = useForm<EnderecoFormData>({
    resolver: zodResolver(EnderecoSchema),
    mode: "onBlur",
    defaultValues: {
      id: "", // Vazio até que um endereço existente seja carregado
      cep: "",
      rua: "",
      numero: "",
      complemento: "",
      bairro: "",
      cidade: "",
      estado: "SP",
    },
  });

  // obter cart para montar items no payload de frete
  const { cart } = useCart();

  const calcularFreteCheckout = useCallback(
    async (cep: string, valorTotal: number): Promise<OpcaoFrete | null> => {
      setLoading(true);
      setError("");

      try {
        const cepLimpo = cep.replace(/\D/g, "");
        if (cepLimpo.length !== 8) {
          throw new Error("CEP inválido");
        }

        // Build items from cart
        const itemsPayload: Array<{
          quantity: number;
          insurance_value: number;
        }> = [];
        try {
          if (cart && cart.itens && Array.isArray(cart.itens)) {
            cart.itens.forEach((item: any) => {
              const quantity = item.quantidade || 1;
              const insurance_value =
                (item.produtoVariacao && item.produtoVariacao.preco) ||
                (item.produtoVariacao &&
                  item.produtoVariacao.produto &&
                  item.produtoVariacao.produto.preco) ||
                item.preco ||
                0;
              itemsPayload.push({ quantity, insurance_value });
            });
          }
        } catch (err) {
          console.warn("Erro ao construir items para cálculo de frete:", err);
        }

        // The shipping API now expects only the destination postal code
        const payload = {
          destination_postal_code: cepLimpo,
        };

        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("authToken") || localStorage.getItem("token")
            : null;
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
          Accept: "application/json",
        };
        if (token) headers.Authorization = `Bearer ${token}`;

        const response = await fetch("/api/shipping/calculate", {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error("Erro ao calcular frete");
        }

        const data = await response.json();

        // Try flexible extraction of services from response. The API may return a top-level array.
        const services = Array.isArray(data)
          ? data
          : data?.options ||
            data?.services ||
            data?.shipping_options ||
            data?.ShippingSevicesArray ||
            data?.result?.services ||
            [];

        if (!Array.isArray(services) || services.length === 0) {
          throw new Error("Nenhuma opção de frete disponível");
        }

        // Map services to OpcaoFrete
        const opcoes: OpcaoFrete[] = services.map((s: any) => {
          const servico =
            s?.code ||
            s?.service_code ||
            s?.ServiceCode ||
            (s?.id ? String(s.id) : "UNKNOWN");
          const nome =
            s?.name ||
            s?.service_name ||
            s?.ServiceDescription ||
            s?.company?.name ||
            "Frete";
          const preco =
            parseFloat(s?.price || s?.amount || s?.ShippingPrice || 0) || 0;
          const prazo =
            parseInt(
              s?.eta ||
                s?.delivery_time ||
                s?.DeliveryTime ||
                s?.custom_delivery_time ||
                0,
            ) || 0;
          const prazoTexto =
            s?.delivery_text ||
            (s?.delivery_time
              ? `${s.delivery_time} dias úteis`
              : s?.custom_delivery_time
                ? `${s.custom_delivery_time} dias úteis`
                : `${prazo} dias úteis`);
          return {
            servico,
            nome,
            preco,
            prazo,
            prazoTexto,
          };
        });

        const primeiraOpcao = opcoes[0];
        setDadosFrete({ cep: cepLimpo, opcaoSelecionada: primeiraOpcao });
        return primeiraOpcao;
      } catch (err) {
        console.error("Erro ao calcular frete:", err);

        // Fallback com valores mockados
        const freteMockado: OpcaoFrete = {
          servico: "04510",
          nome: "PAC",
          preco: 15.9,
          prazo: 10,
          prazoTexto: "10 dias úteis",
        };

        if (valorTotal >= 199) {
          const freteGratis: OpcaoFrete = {
            servico: "FRETE_GRATIS",
            nome: "Frete Grátis",
            preco: 0,
            prazo: 10,
            prazoTexto: "10 dias úteis",
          };

          setDadosFrete({
            cep: cep.replace(/\D/g, ""),
            opcaoSelecionada: freteGratis,
          });
          return freteGratis;
        }

        setDadosFrete({
          cep: cep.replace(/\D/g, ""),
          opcaoSelecionada: freteMockado,
        });
        return freteMockado;
      } finally {
        setLoading(false);
      }
    },
    [cart],
  );

  // REMOVER form de pagamento interno
  // const pagamentoForm = useForm<PagamentoFormData>({ ... });

  // Buscar endereço por CEP na API viaCEP
  const buscarEnderecoPorCEP = useCallback(
    async (cep: string) => {
      const cepLimpo = cep.replace(/\D/g, "");

      if (cepLimpo.length !== 8) {
        setError("CEP deve conter 8 dígitos");
        return;
      }

      setBuscandoCEP(true);
      setError("");

      try {
        const response = await fetch(
          `https://viacep.com.br/ws/${cepLimpo}/json/`,
        );

        if (!response.ok) {
          throw new Error("Erro ao buscar CEP");
        }

        const data = await response.json();

        if (data.erro) {
          setError("CEP não encontrado");
          setBuscandoCEP(false);
          return;
        }

        // Atualizar campos do formulário com os dados do viaCEP
        enderecoForm.setValue("rua", data.logradouro || "", {
          shouldValidate: true,
        });
        enderecoForm.setValue("bairro", data.bairro || "", {
          shouldValidate: true,
        });
        enderecoForm.setValue("cidade", data.localidade || "", {
          shouldValidate: true,
        });
        enderecoForm.setValue("estado", data.uf || "", {
          shouldValidate: true,
        });

        setSuccessMessage("Endereço encontrado com sucesso!");
        setTimeout(() => setSuccessMessage(""), 3000);
      } catch (err) {
        const mensagem =
          err instanceof Error ? err.message : "Erro ao buscar CEP";
        setError(mensagem);
      } finally {
        setBuscandoCEP(false);
      }
    },
    [enderecoForm], // ✅ Manter enderecoForm aqui é OK
  );

  // Função para criar checkout (chamará o Mercado Pago)
  const criarCheckout = async (enderecoData: any) => {
    try {
      setLoading(true);
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("authToken") || localStorage.getItem("token")
          : null;

      if (!token) {
        throw new Error("Token não encontrado. Faça login novamente.");
      }

      // Use the Mercado Pago webhook to create the checkout/payment session
      const response = await fetch("/api/webhook/mercadopago", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ endereco: enderecoData }),
      });

      if (!response.ok) throw new Error("Erro ao criar checkout (webhook)");

      const data = await response.json();
      return data;
    } catch (error: any) {
      setError(error.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Monitorar mudanças no CEP - ✅ CORRIGIDO para evitar loop infinito
  const cepWatch = enderecoForm.watch("cep");

  useEffect(() => {
    // ✅ Use useRef interno ou verificação de mudança real
    let isMounted = true;

    const timer = setTimeout(() => {
      if (isMounted && cepWatch && cepWatch.length >= 8) {
        buscarEnderecoPorCEP(cepWatch);
      }
    }, 500);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [cepWatch, buscarEnderecoPorCEP]); // ✅ CORRETO agora com guard isMounted

  // Ir para próxima etapa - ATUALIZADO
  const proximaEtapa = async (frete?: OpcaoFrete | null): Promise<boolean> => {
    setError("");

    if (step === "endereco") {
      const isValid = await enderecoForm.trigger();
      if (!isValid) {
        setError("Preencha todos os campos do endereço corretamente");
        return false;
      }

      const enderecoData = enderecoForm.getValues();
      try {
        setLoading(true);
        setError("");

        // 🆕 Função auxiliar para comparar endereços
        const enderecoMudou = (
          atual: EnderecoFormData,
          original: EnderecoFormData | null,
        ): boolean => {
          if (!original) return true; // Se não tem original, consideramos como "mudou"

          return (
            atual.cep.replace(/\D/g, "") !== original.cep.replace(/\D/g, "") ||
            atual.rua !== original.rua ||
            atual.numero !== original.numero ||
            atual.complemento !== original.complemento ||
            atual.bairro !== original.bairro ||
            atual.cidade !== original.cidade ||
            atual.estado !== original.estado
          );
        };

        const mudou = enderecoMudou(enderecoData, enderecoOriginal);

        // ✅ Se tem ID e dados mudaram → fazer PUT para atualizar
        if (enderecoData.id && mudou) {
          setSuccessMessage("⏳ Atualizando endereço...");

          const token =
            typeof window !== "undefined"
              ? localStorage.getItem("authToken") ||
                localStorage.getItem("token")
              : null;

          if (!token) {
            throw new Error("Token não encontrado. Faça login novamente.");
          }

          // Atualizar endereço na API
          const responsePUT = await fetch(`/api/enderecos/${enderecoData.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              cep: enderecoData.cep.replace(/\D/g, ""),
              rua: enderecoData.rua,
              numero: enderecoData.numero,
              complemento: enderecoData.complemento || "",
              bairro: enderecoData.bairro,
              cidade: enderecoData.cidade,
              estado: enderecoData.estado.toUpperCase(),
            }),
          });

          if (!responsePUT.ok) {
            const data = await responsePUT.json();
            throw new Error(data.message || "Erro ao atualizar endereço");
          }

          const enderecoAtualizado = await responsePUT.json();
          setSuccessMessage("✓ Endereço atualizado com sucesso!");
        }
        // ✅ Se tem ID mas dados não mudaram → apenas usar (sem requisição)
        else if (enderecoData.id && !mudou) {
          setSuccessMessage("✓ Endereço confirmado!");
        }
        // ✅ Se não tem ID → criar novo endereço (POST)
        else if (!enderecoData.id) {
          setSuccessMessage("⏳ Salvando novo endereço...");

          const token =
            typeof window !== "undefined"
              ? localStorage.getItem("authToken") ||
                localStorage.getItem("token")
              : null;

          if (!token) {
            throw new Error("Token não encontrado. Faça login novamente.");
          }

          // Salvar novo endereço na API
          const responsePOST = await fetch("/api/enderecos", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              cep: enderecoData.cep.replace(/\D/g, ""),
              rua: enderecoData.rua,
              numero: enderecoData.numero,
              complemento: enderecoData.complemento || "",
              bairro: enderecoData.bairro,
              cidade: enderecoData.cidade,
              estado: enderecoData.estado.toUpperCase(),
            }),
          });

          if (!responsePOST.ok) {
            const data = await responsePOST.json();
            throw new Error(data.message || "Erro ao salvar endereço");
          }

          const enderecoSalvo = await responsePOST.json();
          setSuccessMessage("✓ Endereço salvo com sucesso!");
        }

        // Se chegou até aqui, endereço foi confirmado/atualizado/criado com sucesso -> avançar para revisão
        setStep("revisão");
        return true;
      } catch (error: any) {
        setError(error.message || String(error));
        return false;
      } finally {
        setLoading(false);
      }
    }

    if (step === "revisão") {
      // Ir para confirmação (etapa antes do pagamento)
      setLoading(true);
      setSuccessMessage("✓ Revisão aprovada! Proceeding to payment...");
      setTimeout(() => {
        setStep("confirmação");
        setLoading(false);
      }, 500);
      return true;
    }

    // Não há mais etapa de pagamento interno
    return false;
  };

  // Ir para etapa anterior - ATUALIZADO
  const etapaAnterior = () => {
    setError("");
    if (step === "confirmação") {
      setStep("revisão");
    } else if (step === "revisão") {
      setStep("endereco");
    }
  };

  // Ir para etapa específica
  const irParaEtapa = (novaEtapa: Step) => {
    setError("");
    setStep(novaEtapa);
  };

  // Finalizar checkout - ATUALIZADO para Mercado Pago
  const finalizarCheckout = async (
    endereco: EnderecoFormData,
    frete?: OpcaoFrete,
  ): Promise<string | null> => {
    setLoading(true);
    setError("");

    try {
      // Obter token de autenticação
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") || localStorage.getItem("authToken")
          : null;

      if (!token) {
        throw new Error("Usuário não autenticado");
      }

      // Preparar payload conforme documentação (removido envio de frete)
      const payload: any = {
        endereco: {
          rua: endereco.rua,
          numero: endereco.numero,
          complemento: endereco.complemento,
          bairro: endereco.bairro,
          cidade: endereco.cidade,
          estado: endereco.estado,
          cep: endereco.cep.replace(/\D/g, ""),
        },
      };

      if (frete && (frete as any).melhorenvioServiceId) {
        payload.melhorenvio_service_id = (frete as any).melhorenvioServiceId;
      }

      // Fazer POST para /webhooks/mercadopago para iniciar pagamento
      const webhookResponse = await fetch("/api/webhook/mercadopago", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!webhookResponse.ok) {
        const data = await webhookResponse.json();
        throw new Error(data.error || "Erro ao processar pagamento");
      }

      const webhookData = await webhookResponse.json();
      // Abrir resposta em nova aba com o link
      if (webhookData.url) {
        window.open(webhookData.url, "_blank");
      } else if (webhookData.paymentUrl) {
        window.open(webhookData.paymentUrl, "_blank");
      } else {
        // Se nao houver URL, abrir blob com a resposta
        const jsonStr = JSON.stringify(webhookData, null, 2);
        const blob = new Blob([jsonStr], { type: "application/json" });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, "_blank");
      }

      setSuccessMessage("Redirecionando para pagamento...");
      return null;
    } catch (error: any) {
      console.error("Erro ao finalizar checkout:", error);
      setError(error.message || "Erro ao processar checkout");
      setLoading(false);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    step,
    loading,
    error,
    successMessage,
    dadosFrete,
    pedidoData, // Exportar dados do pedido
    proximaEtapa,
    etapaAnterior,
    irParaEtapa,
    enderecoForm,
    pagamentoForm: null, // REMOVER formulário de pagamento
    buscandoCEP,
    buscarEnderecoPorCEP,
    calcularFreteCheckout,
    setDadosFrete,
    setEnderecoOriginal, // 🆕 Função para o FormEndereco rastrear o endereço original carregado
    criarCheckout,
    finalizarCheckout,
  };
};
