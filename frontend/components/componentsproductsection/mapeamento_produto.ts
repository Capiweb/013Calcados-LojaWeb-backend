/* eslint-disable @typescript-eslint/no-explicit-any */
export function mapBackendProductToUnified(apiProduct: any) {
  // Garantir que preco é um número válido
  const preco = apiProduct.preco
    ? Math.max(0, parseFloat(apiProduct.preco) || 0)
    : 0;

  // Garantir que rating é um número válido
  const rating = apiProduct.estrelas
    ? Math.max(0, parseFloat(apiProduct.estrelas) || 0)
    : 0;

  // Extrair tamanhos únicos das variações
  const sizes = Array.isArray(apiProduct.variacoes)
    ? Array.from(new Set(apiProduct.variacoes.map((v: any) => v.tamanho)))
    : [];

  // Extrair cores únicas das variações
  const colors = Array.isArray(apiProduct.variacoes)
    ? Array.from(
        new Set(apiProduct.variacoes.flatMap((v: any) => v.cores || [])),
      )
    : [];

  // Calcular estoque total
  const totalStock = Array.isArray(apiProduct.variacoes)
    ? apiProduct.variacoes.reduce((acc: number, v: any) => acc + (v.estoque || 0), 0)
    : 0;

  // Mapeamento de campos
  return {
    id: apiProduct.id,
    name: apiProduct.nome || "Produto sem nome",
  brand: apiProduct.categoria?.nome || "013 Calçados",
    description: apiProduct.descricao || "Descrição não disponível",
    // If product is on promotion, use the promotional price as the displayed
    // price and keep the original price in `originalPrice` so the UI can
    // show the promo price and strike through the original one.
    price: apiProduct.emPromocao && apiProduct.precoPromocional
      ? Math.max(0, parseFloat(apiProduct.precoPromocional) || 0)
      : preco,
    originalPrice:
      apiProduct.emPromocao && apiProduct.precoPromocional ? preco : undefined,
    discount:
      apiProduct.emPromocao && apiProduct.precoPromocional && preco > 0
        ? Math.round(((preco - (parseFloat(apiProduct.precoPromocional) || 0)) / preco) * 100)
        : undefined,
    rating: rating,
  reviewCount: Array.isArray(apiProduct.feedbacks) ? apiProduct.feedbacks.length : 0,
    category: apiProduct.categoria?.nome?.toUpperCase() || "MASCULINO",
  colors: colors.length > 0 ? colors : ["padrão"],
  sizes: sizes.length > 0 ? sizes : ["U"],
    // Prefer the array of images returned by the backend (imagemUrls).
    // Use imagemUrls as thumbnails and first item as main image; fall back to imagemUrl.
    mainImage:
      (Array.isArray(apiProduct.imagemUrls) && apiProduct.imagemUrls[0]) ||
      apiProduct.imagemUrl ||
      "/placeholder.svg",
    thumbnailImages:
      Array.isArray(apiProduct.imagemUrls) && apiProduct.imagemUrls.length > 0
        ? apiProduct.imagemUrls
        : [apiProduct.imagemUrl || "/placeholder.svg"],
    features: [],
    freeShippingThreshold: 299,
    maxStock: totalStock || 0,
    variacoes: Array.isArray(apiProduct.variacoes)
      ? apiProduct.variacoes.map((v: any) => ({
          ...v,
          produtoId: apiProduct.id,
        }))
      : [],
  };
}
