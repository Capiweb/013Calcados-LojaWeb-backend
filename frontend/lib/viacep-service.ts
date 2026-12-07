/**
 * Serviço para integração com a API ViaCEP
 * Realiza busca de endereços pelo CEP
 */

export interface EnderecoViaCEP {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
}

/**
 * Busca endereço pelo CEP na API ViaCEP
 * @param cep - CEP sem formatação (apenas números)
 * @returns Dados do endereço ou null se não encontrado
 */
export async function buscarEnderecoPorCEP(
  cep: string
): Promise<EnderecoViaCEP | null> {
  try {
    // Remove caracteres especiais do CEP
    const cepLimpo = cep.replace(/\D/g, "");

    if (cepLimpo.length !== 8) {
      throw new Error("CEP deve conter 8 dígitos");
    }

    const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);

    if (!response.ok) {
      throw new Error("Erro ao buscar CEP");
    }

    const data = await response.json();

    // ViaCEP retorna {"erro": true} quando não encontra o CEP
    if (data.erro) {
      return null;
    }

    return data as EnderecoViaCEP;
  } catch (error) {
    console.error("Erro ao buscar CEP:", error);
    return null;
  }
}

/**
 * Formata CEP para o padrão brasileiro (XXXXX-XXX)
 */
export function formatarCEP(cep: string): string {
  const cepLimpo = cep.replace(/\D/g, "");
  if (cepLimpo.length !== 8) return cepLimpo;
  return `${cepLimpo.slice(0, 5)}-${cepLimpo.slice(5)}`;
}

/**
 * Remove formatação do CEP
 */
export function desformatarCEP(cep: string): string {
  return cep.replace(/\D/g, "");
}
