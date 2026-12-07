/* eslint-disable @typescript-eslint/no-explicit-any */
// components/ProductCardUnified.tsx (com props para os cards)
"use client";

import { Button } from "@/components/ui/button";
import AlertModal from "@/components/Modals/AlertModal";
import { isPrimaryDark } from "@/lib/colors";
import { useAlert } from "@/hooks/useAlert";
import { useCart } from "@/hooks/useCart";
import { useFavorites } from "@/hooks/useFavorites";
import { useRouter } from "next/navigation";

import {
  Check,
  CheckCircle,
  Droplets,
  LucideIcon,
  Ruler,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Zap,
} from "lucide-react";
import SizeGuide from "@/components/SizeGuide/SizeGuide";
import Link from "next/link";
import Image from "next/image";
import type React from "react";
import { useEffect, useRef, useState, useMemo } from "react";

// Interface para os itens de especificação
interface EspecificacaoItem {
  label: string;
  value: string;
  icon?: LucideIcon;
}

// Interface para os itens de cuidado
interface CuidadoItem {
  text: string;
  icon?: LucideIcon;
}

// Interface para tecnologia
interface TecnologiaItem {
  name: string;
  color?: string;
}

// Interface para Variação do Produto (vem do backend)
interface ProdutoVariacao {
  produtoId: any;
  id: string;
  tipoTamanho: string;
  tamanho: string;
  estoque: number;
  sku: string;
  cores: string[];
  criadoEm: string;
}

// Interface para os dados dos cards
interface EspecificacoesCardProps {
  titulo?: string;
  especificacoes?: EspecificacaoItem[];
  tecnologias?: TecnologiaItem[];
  icon?: LucideIcon;
}

interface CuidadosCardProps {
  titulo?: string;
  cuidados?: CuidadoItem[];
  dicaAdicional?: string;
  icon?: LucideIcon;
}

interface ProductCardUnifiedProps {
  category?: "MASCULINO" | "FEMININO";
  name: string;
  brand: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  rating: number;
  reviewCount: number;
  colors: string[];
  sizes: string[];
  mainImage: string;
  thumbnailImages: string[];
  features: string[];
  freeShippingThreshold: number;
  maxStock: number;
  especificacoesCard?: EspecificacoesCardProps;
  cuidadosCard?: CuidadosCardProps;
  variacoes?: ProdutoVariacao[];
}

// Componente para Especificações Técnicas
const EspecificacoesCard: React.FC<EspecificacoesCardProps> = ({
  titulo = "Especificações Técnicas",
  especificacoes = [],
  tecnologias = [],
  icon: Icon = ShieldCheck,
}) => {
  return (
    <div className="bg-gray-50 dark:bg-neutral-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden h-full">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-900 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="bg-primary-500 p-2 rounded-lg">
            <Icon className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-xl font-bold text-black dark:text-white">{titulo}</h3>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="p-5">
        <div className="space-y-4">
          {especificacoes.map((item, index) => {
            const ItemIcon = item.icon || Droplets;
            return (
              <div
                key={index}
                className="flex items-center gap-4 py-3 border-b border-gray-200 dark:border-gray-700 last:border-b-0"
              >
                <div className="text-primary-500 shrink-0">
                  <ItemIcon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {item.label}
                    </span>
                    <span className="text-gray-900 dark:text-gray-100 font-semibold">
                      {item.value}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tecnologias */}
        {tecnologias.length > 0 && (
          <div className="mt-6 pt-5 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="h-5 w-5 text-primary-500" />
              <h4 className="font-semibold text-gray-800 dark:text-gray-200">
                Tecnologias Incluídas:
              </h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {tecnologias.map((tecnologia, index) => {
                const colorClasses =
                  tecnologia.color === "blue"
                    ? "bg-blue-100 text-blue-800 border-blue-200"
                    : tecnologia.color === "gray"
                      ? "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-600"
                      : "bg-primary-100 text-primary-800 border-primary-200";

                return (
                  <span
                    key={index}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${colorClasses}`}
                  >
                    {tecnologia.name}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Componente para Cuidados e Manutenção
const CuidadosCard: React.FC<CuidadosCardProps> = ({
  titulo = "Cuidados e Manutenção",
  cuidados = [],
  dicaAdicional,
  icon: Icon = Settings,
}) => {
  return (
    <div className="bg-gray-50 dark:bg-neutral-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden h-full">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-900 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="bg-primary-500 p-2 rounded-lg">
            <Icon className="h-6 w-6 text-white" />
          </div>
          <h3 className="text-xl font-bold text-black dark:text-white">{titulo}</h3>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="p-5">
        <div className="space-y-3">
          {cuidados.map((item, index) => {
            const ItemIcon = item.icon || Droplets;
            return (
              <div key={index} className="flex items-start gap-3 py-2">
                <div className="mt-0.5 text-primary-500 shrink-0">
                  <ItemIcon className="h-4 w-4" />
                </div>
                <span className="text-gray-700 dark:text-gray-300">{item.text}</span>
              </div>
            );
          })}
        </div>

        {/* Dicas adicionais */}
        {dicaAdicional && (
          <div className="mt-6 pt-5 border-t border-gray-200 dark:border-gray-700">
            <div className="bg-primary-50 dark:bg-primary-950/30 border border-primary-200 dark:border-primary-800 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <div className="mt-0.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-primary-500"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-primary-800 mb-1">
                    Dica Importante
                  </p>
                  <p className="text-sm text-primary-700">{dicaAdicional}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ProductCardUnified: React.FC<ProductCardUnifiedProps> = ({
  category,
  name,
  brand,
  description,
  price,
  originalPrice,
  discount,
  rating: initialRating,
  reviewCount,
  // colors,
  sizes,
  mainImage,
  thumbnailImages,
  freeShippingThreshold,
  maxStock = 10,
  especificacoesCard,
  cuidadosCard,
  variacoes = [],
}) => {
  // Valores padrão para os cards
  const defaultEspecificacoes: EspecificacoesCardProps = {
    titulo: "Especificações Técnicas",
    especificacoes: [
      { label: "Material Superior:", value: "Mesh respirável" },
      { label: "Solado:", value: "Borracha com ranhuras" },
      { label: "Tecnologia:", value: "Air Zoom + ReactX" },
      { label: "Peso:", value: "280g (tamanho 42)" },
      { label: "Drop:", value: "10mm" },
    ],
    tecnologias: [
      { name: "Air Zoom", color: "blue" },
      { name: "ReactX", color: "gray" },
      { name: "Mesh 3D" },
    ],
  };

  const defaultCuidados: CuidadosCardProps = {
    titulo: "Cuidados e Manutenção",
    cuidados: [
      { text: "Limpe com um pano úmido e sabão neutro" },
      { text: "Não use máquina de lavar ou secadora" },
      { text: "Seque à sombra em local ventilado" },
      { text: "Evite exposição prolongada ao sol" },
      { text: "Armazene em local seco e arejado" },
      { text: "Substitua as palmilhas regularmente para maior conforto" },
    ],
    dicaAdicional:
      "Para manter a durabilidade do produto, recomenda-se o uso para atividades específicas de acordo com sua finalidade.",
  };

  const finalEspecificacoes: EspecificacoesCardProps = {
    titulo: especificacoesCard?.titulo || defaultEspecificacoes.titulo,
    especificacoes:
      especificacoesCard?.especificacoes ||
      defaultEspecificacoes.especificacoes,
    tecnologias:
      especificacoesCard?.tecnologias || defaultEspecificacoes.tecnologias,
    icon: especificacoesCard?.icon || defaultEspecificacoes.icon,
  };

  const finalCuidados: CuidadosCardProps = {
    titulo: cuidadosCard?.titulo || defaultCuidados.titulo,
    cuidados: cuidadosCard?.cuidados || defaultCuidados.cuidados,
    dicaAdicional: cuidadosCard?.dicaAdicional || defaultCuidados.dicaAdicional,
    icon: cuidadosCard?.icon || defaultCuidados.icon,
  };

  // Estados para seleção
  const router = useRouter();
  //const [selectedColor, setSelectedColor] = useState<string>(colors[0]);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedImage, setSelectedImage] = useState<string>(mainImage);
  const [selectedVariacaoId, setSelectedVariacaoId] = useState<string | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const imageGalleryRef = useRef<HTMLDivElement>(null);
  const [isRedirecting, setIsRedirecting] = useState(false); // Novo estado para o segundo botão
  //

  // Scroll para a galeria de imagens quando a página carrega
  useEffect(() => {
    if (!imageGalleryRef.current) return;
    // Safer scroll: account for header height and only scroll when the
    // gallery is not fully visible. Avoid scrollIntoView({block: 'center'})
    // which can position content oddly on some mobile devices (iPhone 15).
    setTimeout(() => {
      try {
        const el = imageGalleryRef.current as HTMLElement;
        const rect = el.getBoundingClientRect();
        const headerEl = document.querySelector("header");
        const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 72;

        // If element is already visible within viewport (respecting header), skip scrolling
        const topVisible = rect.top >= headerHeight && rect.top < window.innerHeight;
        const bottomVisible = rect.bottom > headerHeight && rect.bottom <= window.innerHeight;
        if (topVisible || bottomVisible) return;

        // Compute target position so the element's top sits just below the header
        const target = window.scrollY + rect.top - headerHeight - 8;
        window.scrollTo({ top: target, behavior: "smooth" });
      } catch (err) {
        // Fallback to a basic scroll if anything fails
        try {
          imageGalleryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (e) {
          /* ignore */
        }
      }
    }, 120);
  }, []);

  // Integração com hooks de carrinho e favoritos
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { addToCart, error: cartError } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  // O id do produto agora deve vir diretamente das variações ou ser passado via props se necessário
  // Como estamos no ProductCardUnified que recebe variacoes, o id do produto está nelas
  const safeVariacoes = Array.isArray(variacoes) ? variacoes : [];
  const [variacoesState, setVariacoesState] = useState<ProdutoVariacao[]>(safeVariacoes);
  useEffect(() => setVariacoesState(Array.isArray(variacoes) ? variacoes : []), [variacoes]);
  const realProductId = safeVariacoes.length > 0 ? safeVariacoes[0].produtoId : "";
  const isWishlist = isFavorite(realProductId);

  // Estado para modal de notificação
  const { isOpen, alertConfig, handleConfirm, closeAlert, success } =
    useAlert();

  // Garantir arrays seguros para evitar erros em runtime
  const safeThumbnailImages = Array.isArray(thumbnailImages)
    ? thumbnailImages
    : [mainImage || "/placeholder.svg"];
  const safeSizes = Array.isArray(sizes) ? sizes : [];

  // Filtrar apenas tamanhos adultos (>= 34) e ordenar numericamente
  const adultSizes = useMemo(() => {
    const cleaned = safeSizes.map((s) => String(s).trim());

    const hasNonNumeric = cleaned.some((s) => {
      const n = Number(String(s).replace(',', '.'));
      return Number.isNaN(n);
    });

    if (hasNonNumeric) {
      const order = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG'];
      const uniq = Array.from(new Set(cleaned));
      uniq.sort((a, b) => {
        const ia = order.indexOf(a as any);
        const ib = order.indexOf(b as any);
        if (ia !== -1 || ib !== -1) return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
        return String(a).localeCompare(String(b));
      });
      return uniq;
    }

    return cleaned
      .filter((s) => {
        const n = Number(String(s).replace(',', '.'));
        return !Number.isNaN(n) && n >= 34;
      })
      .sort((a, b) => Number(a.replace(',', '.')) - Number(b.replace(',', '.')));
  }, [safeSizes]);

  // selected variation object (used to show stock to admins)
  const selectedVariacao = variacoesState.find((v) => v.id === selectedVariacaoId) || null;

  // Função para verificar se há estoque disponível
  const canIncreaseQuantity = quantity < maxStock;
  const isOutOfStock = maxStock === 0;

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    const variacao = variacoesState.find((v) => v.tamanho === size);
    if (variacao) {
      setSelectedVariacaoId(variacao.id);
    }
  };

  // Admin check
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [adminActionLoading, setAdminActionLoading] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    // Only run on client
    try {
      const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;
      if (!token) return;
      const check = async () => {
        setAdminChecking(true);
        try {
          const resp = await fetch('/api/auth/isAdmin', {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'application/json',
            },
          });
          if (!resp.ok) {
            setIsAdmin(false);
            return;
          }
          const json = await resp.json();
          setIsAdmin(!!json?.isAdmin);
        } catch (err) {
          setIsAdmin(false);
        } finally {
          setAdminChecking(false);
        }
      };
      check();
    } catch (e) {
      /* ignore */
    }
  }, []);

  const handleAdminDecrement = async (variacaoId: string) => {
    const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;
    if (!token) {
      success('Erro', 'Você precisa estar logado como admin para executar essa ação.', { autoClose: 3000 });
      return;
    }

    if (!realProductId) {
      success('Erro', 'ID do produto inválido.', { autoClose: 3000 });
      return;
    }

    setAdminActionLoading(true);
    try {
      const url = `/api/products/admin/${realProductId}/variacoes/${variacaoId}/decrement-stock`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });

      if (!resp.ok) {
        const txt = await resp.text();
        success('Erro', `Falha ao decrementar estoque: ${resp.status} ${txt}`, { autoClose: 4000 });
        return;
      }

      // Optimistic update: decrement local variacao estoque
      setVariacoesState((prev) =>
        prev.map((v) => (v.id === variacaoId ? { ...v, estoque: Math.max(0, (v.estoque || 0) - 1) } : v)),
      );

      success('Sucesso', 'Estoque decrementado com sucesso.', { autoClose: 3000 });
      try {
        // Open WhatsApp blank chat with a clearer, inventory-focused message
        if (typeof window !== 'undefined') {
          const phone = '5513981160933'; // +55 13 98116-0933
          const variacao = variacoesState.find((v) => v.id === variacaoId);
          const sku = variacao?.sku || 'N/A';
          const produtoId = realProductId || 'N/A';
          const when = new Date().toLocaleString('pt-BR');
          const message = `Olá, estoque atualizado em ${when}.\nProduto: ${name} (ID: ${produtoId})\nVariação: ${variacaoId} (SKU: ${sku})\nTamanho: ${selectedSize}\nQuantidade: ${quantity}\nTipo de operação: Retirada na loja (venda)\nPor favor, registre no controle de estoque.`;
          const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
          // open in a new tab (most browsers allow popups from direct user clicks)
          window.open(url, '_blank');
        }
      } catch (e) {
        // ignore popup blockers or window open errors
      }
    } catch (err: any) {
      success('Erro', `Erro ao executar ação: ${err?.message || err}`, { autoClose: 4000 });
    } finally {
      setAdminActionLoading(false);
    }
  };

  const handleAdminIncrement = async (variacaoId: string) => {
    const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;
    if (!token) {
      success('Erro', 'Você precisa estar logado como admin para executar essa ação.', { autoClose: 3000 });
      return;
    }

    if (!realProductId) {
      success('Erro', 'ID do produto inválido.', { autoClose: 3000 });
      return;
    }

    setAdminActionLoading(true);
    try {
      const url = `/api/products/admin/${realProductId}/variacoes/${variacaoId}/increment-stock`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });

      if (!resp.ok) {
        const txt = await resp.text();
        success('Erro', `Falha ao incrementar estoque: ${resp.status} ${txt}`, { autoClose: 4000 });
        return;
      }

      // Optimistic update: increment local variacao estoque
      setVariacoesState((prev) =>
        prev.map((v) => (v.id === variacaoId ? { ...v, estoque: (v.estoque || 0) + 1 } : v)),
      );

      success('Sucesso', 'Estoque incrementado com sucesso.', { autoClose: 3000 });
    } catch (err: any) {
      success('Erro', `Erro ao executar ação: ${err?.message || err}`, { autoClose: 4000 });
    } finally {
      setAdminActionLoading(false);
    }
  };

  // FUNÇÃO PARA ADICIONAR AO CARRINHO USANDO O HOOK
  const addToCartLogic = async () => {
    if (!selectedVariacaoId) {
      success("Atenção", "Por favor, selecione um tamanho antes de comprar.", {
        autoClose: 3000,
      });
      return false;
    }

    try {
      const result = await addToCart(null, quantity, selectedVariacaoId);
      if (result) {
        return true;
      } else {
        success(
          "Erro",
          "Não foi possível adicionar ao carrinho. Verifique se você está logado.",
          { autoClose: 3000 },
        );
        return false;
      }
    } catch (error: any) {
      console.error("Erro ao adicionar ao carrinho:", error.message);
      success("Erro", "Ocorreu um erro inesperado. Tente novamente.", {
        autoClose: 3000,
      });
      return false;
    }
  };

  // 1. Função do botão original (Apenas adiciona)
  const handleAddToCart = async () => {
    setIsSubmitting(true);
    const successAdd = await addToCartLogic();
    if (successAdd) {
      success("Sucesso!", `${quantity} unidade(s) adicionada(s) ao carrinho.`, {
        autoClose: 3000,
      });
    }
    setIsSubmitting(false);
  };

  // 2. Nova função (Adiciona e Redireciona)
  const handleBuyNowAndRedirect = async () => {
    setIsRedirecting(true);
    const successAdd = await addToCartLogic();
    if (successAdd) {
      // Redireciona para o carrinho
      router.push("/carrinho");
    }
    setIsRedirecting(false);
  };

  const renderStars = () => {
    const fullStars = Math.floor(initialRating);

    // FUNÇÃO PARA ADICIONAR AO CARRINHO USANDO O HOOK

    return (
      <div className="flex items-center gap-2">
        <div className="rating rating-sm">
          {[1, 2, 3, 4, 5].map((star) => (
            <input
              key={star}
              type="radio"
              name="rating-display"
              className="mask mask-star-2 bg-primary-400"
              checked={star <= fullStars}
              readOnly
              disabled
            />
          ))}
        </div>
        <div className="ml-2">
          <span className="font-bold">
            {typeof initialRating === "number"
              ? initialRating.toFixed(1)
              : "0.0"}
          </span>
          <span className="text-gray-500 dark:text-gray-400 text-sm ml-2">
            ({reviewCount} {reviewCount === 1 ? "avaliação" : "avaliações"})
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-4 lg:p-8">
      {/* Breadcrumb (semantic nav) */}
      <nav aria-label="Breadcrumb" className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="text-gray-500 dark:text-gray-400 hover:text-primary-500">
              Início
            </Link>
          </li>
          <li className="text-gray-400 dark:text-gray-600">/</li>
          <li>
            {/* map category to query slug; fallback to generic produtos */}
            {(() => {
              const slug =
                category === "FEMININO" ? "feminino" : category === "MASCULINO" ? "masculino" : "";
              // Always link to the generic produtos page (no default category filter)
              return (
                <Link href="/produtos" className="text-gray-500 dark:text-gray-400 hover:text-primary-500">
                  Calçados
                </Link>
              );
            })()}
          </li>
          <li className="text-gray-400 dark:text-gray-600">/</li>
          <li className="text-gray-700 dark:text-gray-300">{name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
        {/* Coluna da esquerda - Galeria de imagens */}
        <div className="space-y-6" ref={imageGalleryRef}>
          {/* Imagem principal */}
          <div className="relative">
            {/* Main image: no border, occupies 100% of the container */}
            <div className="relative aspect-square w-full rounded-xl overflow-hidden">
              <Image
                src={selectedImage || "/placeholder.svg"}
                alt={name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 700px"
                // main product image is above the fold so keep priority
                priority
              />
            </div>
          </div>

          {/* Miniaturas */}
          <div className="flex gap-3 overflow-x-auto pb-2">
            {safeThumbnailImages.map((image, index) => (
              <Button
                key={index}
                variant={selectedImage === image ? "default" : "outline"}
                className={`relative w-20 h-20 shrink-0 rounded-lg border-2 p-0 overflow-hidden ${
                  selectedImage === image
                    ? "border-primary-500"
                    : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
                }`}
                onClick={() => setSelectedImage(image)}
                aria-label={`Ver imagem ${index + 1} do produto ${name}`}
              >
                <Image
                  src={image || "/placeholder.svg"}
                  alt={`${name} - miniatura ${index + 1}`}
                  fill
                  className="object-cover rounded"
                  sizes="80px"
                  loading="lazy"
                />
              </Button>
            ))}
          </div>
        </div>

        {/* Coluna da direita - Informações do produto */}
        <div className="space-y-6">
          {/* Marca e nome */}
          <div>
            <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">{brand}</span>
            <h1 className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">{name}</h1>
          </div>

          {/* Avaliação com estrelas */}
          <div>{renderStars()}</div>

          {/* Preço */}
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                R$ {typeof price === "number" ? price.toFixed(2) : "0.00"}
              </span>
              {originalPrice && (
                <>
                  <span className="text-lg text-gray-500 dark:text-gray-400 line-through">
                    R${" "}
                    {typeof originalPrice === "number"
                      ? originalPrice.toFixed(2)
                      : "0.00"}
                  </span>
                  {discount && (
                    <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded text-sm font-bold">
                      -{discount}%
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Descrição */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{description}</p>
            {/* garantia removida conforme solicitado */}
          </div>

          {/* Tamanhos */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-gray-700 dark:text-gray-300">
                Tamanho <span className="text-red-500">*</span>
              </h3>
              <Button
                onClick={() => setSizeGuideOpen(true)}
                variant="ghost"
                size="sm"
                className="text-gray-600 dark:text-gray-400 hover:text-primary-500"
                aria-haspopup="dialog"
              >
                <Ruler size={12} />
                <span>Guia de Tamanho</span>
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
                {adultSizes.map((size) => {
                const variacao = safeVariacoes.find((v) => v.tamanho === size);
                const hasStock = variacao ? (Number(variacao.estoque) || 0) > 0 : false;

                // Admins can select sizes even when stock is 0
                const disabledForUser = !hasStock && !isAdmin;

                return (
                  <Button
                    key={size}
                    onClick={() => handleSizeSelect(size)}
                    disabled={disabledForUser}
                    variant={selectedSize === size ? "default" : "outline"}
                    className={`w-12 h-12 font-medium ${
                      !hasStock && !isAdmin
                        ? "bg-gray-100 dark:bg-neutral-800 text-gray-400 dark:text-gray-600 border-gray-200 dark:border-gray-700 cursor-not-allowed opacity-50"
                        : selectedSize === size
                          ? "shadow-lg"
                          : "bg-white dark:bg-neutral-800 text-black dark:text-white hover:border-primary-500 hover:shadow-md hover:bg-primary-50 dark:hover:bg-neutral-700"
                    }`}
                  >
                    {size}
                  </Button>
                );
              })}
            </div>

            {!selectedSize && (
              <p className="text-red-500 text-sm mt-2">
                ⚠ Tamanho é obrigatório para adicionar ao carrinho
              </p>
            )}
            {isAdmin && selectedVariacao && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">(Estoque desta variação: {selectedVariacao.estoque ?? 0})</p>
            )}
          </div>

          {/* Quantidade */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-3">Quantidade</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center border-2 border-primary-500 rounded-lg overflow-hidden bg-white dark:bg-neutral-800">
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="bg-white dark:bg-neutral-800 text-black dark:text-white hover:bg-primary-50 dark:hover:bg-neutral-700 font-bold text-lg rounded-none"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  title="Diminuir quantidade"
                >
                  -
                </Button>
                <div className="w-10 h-10 flex items-center justify-center bg-white dark:bg-neutral-800 border-x border-gray-300 dark:border-gray-600">
                  <span className="font-bold text-black dark:text-white">{quantity}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="bg-white dark:bg-neutral-800 text-black dark:text-white hover:bg-primary-50 dark:hover:bg-neutral-700 font-bold text-lg rounded-none"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={!canIncreaseQuantity || isOutOfStock}
                  title="Aumentar quantidade"
                >
                  +
                </Button>
              </div>
            </div>
          </div>
          {/* Admin action removed here; single admin button appears above Add to Cart */}

          {/* Botão de compra */}

          <div className="flex flex-col gap-4 pt-4">
            {isAdmin && selectedVariacao && Number(selectedVariacao.estoque || 0) === 0 ? (
              // Admin & selected variation out of stock: show only increment button
              <Button
                onClick={() => handleAdminIncrement(selectedVariacaoId!)}
                disabled={adminActionLoading}
                variant="outline"
                size="lg"
                className={`w-full border-2 border-primary-500 font-bold shadow-md font-petra ${isPrimaryDark ? "text-primary-500 dark:text-white" : "text-primary-500"}`}
                title="Adicionar 1 ao estoque (admin)"
              >
                {adminActionLoading ? 'Processando...' : (<><Check /> ADICIONAR 1 AO ESTOQUE</>)}
              </Button>
            ) : (
              // Normal flow: show admin decrement (if admin) + add to cart + buy now
              <>
                {isAdmin && selectedVariacaoId && (
                  <>
                    <Button
                      onClick={() => handleAdminIncrement(selectedVariacaoId)}
                      disabled={adminActionLoading}
                      variant="outline"
                      size="lg"
                      className={`w-full border-2 border-primary-500 font-bold shadow-md font-petra ${isPrimaryDark ? "text-primary-500 dark:text-white" : "text-primary-500"}`}
                      title="Adicionar 1 ao estoque (admin)"
                    >
                      {adminActionLoading ? 'Processando...' : (<><Check /> ADICIONAR 1 AO ESTOQUE</>)}
                    </Button>

                    <Button
                      onClick={() => handleAdminDecrement(selectedVariacaoId)}
                      disabled={adminActionLoading}
                      variant="default"
                      size="lg"
                      className="w-full shadow-md"
                      title="Abater retirada (admin)"
                    >
                      {adminActionLoading ? 'Processando...' : (<><CheckCircle /> Abater retirada</>)}
                    </Button>
                  </>
                )}

                {/* Botão 1: Adicionar ao Carrinho (Original) */}
                <Button
                  onClick={handleAddToCart}
                  disabled={isSubmitting || isRedirecting}
                  variant="outline"
                  size="lg"
                  className={`w-full border-2 border-primary-500 font-bold shadow-md font-petra ${isPrimaryDark ? "text-primary-500 dark:text-white" : "text-primary-500"}`}
                >
                  {isSubmitting ? (
                    "ADICIONANDO..."
                  ) : (
                    <>
                      <ShoppingCart /> ADICIONAR AO CARRINHO
                    </>
                  )}
                </Button>

                {/* Botão 2: Comprar Agora (Novo - Redireciona) */}
                <Button
                  onClick={handleBuyNowAndRedirect}
                  disabled={isSubmitting || isRedirecting}
                  variant="default"
                  size="lg"
                  className="w-full shadow-md font-petra"
                >
                  {isRedirecting ? (
                    "PROCESSANDO..."
                  ) : (
                    <>
                      <CheckCircle /> COMPRAR AGORA
                    </>
                  )}
                </Button>
              </>
            )}
          </div>

          {/* Modal DaisyUI */}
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

          {/* Informações de estoque */}
          <div className="pt-2">
            {isOutOfStock ? (
              <p className="text-red-500 text-sm">Produto esgotado</p>
            ) : (
              <p className="text-green-600 text-sm flex items-center gap-2">
                <Check size={16} />
                Em estoque - Pronto para envio
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Separador */}
      <div className="border-b-2 my-10 border-gray-300 dark:border-gray-700"></div>

  {/* Size Guide modal */}
  <SizeGuide isOpen={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      {/* Seção de Cuidados (Especificações Técnicas removidas) */}
      <div className="mt-8 lg:mt-12">
        <CuidadosCard {...finalCuidados} />
      </div>
    </div>
  );
};

// Função auxiliar para cores
const getColorValue = (colorName: string): string => {
  const colorMap: Record<string, string> = {
    Preto: "#000000",
    Branco: "#FFFFFF",
    Cinza: "#808080",
    Azul: "#2563eb",
    Vermelho: "#dc2626",
    Verde: "#16a34a",
    Amarelo: "#fbbf24",
    Laranja: "#ea580c",
    Rosa: "#f472b6",
    Roxo: "#9333ea",
    Marrom: "#92400e",
    Bege: "#d6d3d1",
  };
  return colorMap[colorName] || "#d1d5db";
};

export default ProductCardUnified;
