import { CreditCard, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import { CardCarousel } from "../components/CardCarousel/CardCarousel";
import { Carrosel } from "../components/Carrosel/Carrosel";
import CategoriaList from "../components/Categorias/CatetogoriaList";
import FeedbackList from "../components/Feedback/ListFeedback";
import { ListaProdutos } from "../components/ProdutoLista/page";
import {
  convertProdutoAPIToProduto,
  fetchProdutosServer,
} from "@/lib/produtos-service";
import { headers } from 'next/headers'

export default async function Home() {
  // Detect user-agent on server to decide initial items per page:
  // - desktop: 15 items (3 rows of 5)
  // - mobile: keep previous behavior (16 items)
  const h = await headers()
  const ua = h.get('user-agent') || ''
  const isMobile = /Mobi|Android|iPhone|iPad|Opera Mini/i.test(ua)
  const limit = isMobile ? 16 : 15

  const initialData = await fetchProdutosServer({ limit });
  const initialProdutos = initialData.produtos.map(convertProdutoAPIToProduto);
  return (
    <>
      {/* {isAuthenticated && user && (
        <div className="bg-linear-to-r from-primary-500 to-primary-600 text-white py-4 sm:py-6">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-400 flex items-center justify-center mr-3 sm:mr-4 font-bold text-lg">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <p className="text-sm sm:text-base font-semibold">
                    Bem-vindo, {user.name}! ✓
                  </p>
                  <p className="text-xs sm:text-sm text-primary-100">
                    Você está logado
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )} */}
          <section className="py-12 md:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-bold text-center text-3xl lg:text-5xl mb-4 dark:text-white">
            PRODUTOS EM DESTAQUE
          </h1>
          <p className="text-center text-lg lg:text-xl mb-0 dark:mb-2 dark:text-gray-300">
            Nossos calçados mais vendidos
          </p>
              <ListaProdutos initialProdutos={initialProdutos} />
        </div>
      </section>
      <section className=" py-8 md:py-12 lg:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 xl:gap-8">
            {/* Primeiro card */}
            <div className="p-4 sm:p-5 lg:p-6 transition-shadow duration-300">
              <div className="flex items-start">
                <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 mr-3 sm:mr-4">
                  <Truck className="text-gray-600 dark:text-gray-400 w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2">
                    Comprou, chegou!
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm lg:text-base leading-relaxed">
                    Seu tênis no conforto da sua casa com frete grátis para todo
                    o Brasil.
                  </p>
                </div>
              </div>
            </div>

            {/* Segundo card */}
            <div className="p-4 sm:p-5 lg:p-6 transition-shadow duration-300">
              <div className="flex items-start">
                <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 mr-3 sm:mr-4">
                  <CreditCard className="text-gray-600 dark:text-gray-400 w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2">
                    Pague como quiser!
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm lg:text-base leading-relaxed">
                    Pix, boleto ou cartões de crédito! Aceitamos a forma de
                    pagamento que seja melhor para você.
                  </p>
                </div>
              </div>
            </div>

            {/* Terceiro card */}
            <div className="p-4 sm:p-5 lg:p-6 transition-shadow duration-300">
              <div className="flex items-start">
                <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 mr-3 sm:mr-4">
                  <RefreshCw className="text-gray-600 dark:text-gray-400 w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2">
                    Trocas facilitadas
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm lg:text-base leading-relaxed">
                    O tamanho não ficou bom? Fique tranquilo, trocamos para você em até 30 dias — frete por conta do cliente.
                  </p>
                </div>
              </div>
            </div>

            {/* Quarto card */}
            <div className="p-4 sm:p-5 lg:p-6 transition-shadow duration-300">
              <div className="flex items-start">
                <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 mr-3 sm:mr-4">
                  <ShieldCheck className="text-gray-600 dark:text-gray-400 w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2">
                    Compra segura
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm lg:text-base leading-relaxed">
                    Seus dados protegidos com criptografia e garantia de
                    satisfação em todas as compras.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 md:mb-12 lg:mb-16">
            <h1 className="font-bold text-3xl lg:text-5xl text-gray-900 dark:text-white mb-4">
              EXPLORE NOSSAS CATEGORIAS
            </h1>
            <p className="text-lg lg:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Encontre o calçado perfeito para cada ocasião
            </p>
          </div>
          <CategoriaList />
        </div>
      </section>
      {/* Removed duplicate carousel; the brand carousel is rendered above without title */}

      <section className="py-12 md:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <FeedbackList />
        </div>
      </section>
    </>
  );
}
