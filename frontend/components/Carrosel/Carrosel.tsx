"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useColors } from "../useColors";

export interface CarroselSlide {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  description: string;
  buttonLabel?: string;
  buttonHref?: string;
}

const carroselSlides: CarroselSlide[] = [
  {
    id: "1",
    image: "/Banner1.png",
    title: "Performance que Move Você",
    subtitle: "Tênis para Alta Performance",
    description:
      "Desenvolvidos com tecnologia de ponta, nossos calçados esportivos oferecem conforto, leveza e estabilidade para você ir mais longe em cada treino. Seja para correr, treinar ou competir, aqui você encontra o par ideal para elevar seu desempenho.",
    buttonLabel: "CONHEÇA",
    buttonHref: "#corrida",
  },
  {
    id: "2",
    image: "/Banner1.png",
    title: "Conforto em Cada Passo",
    subtitle: "Tecnologia e Estilo",
    description:
      "Amortecimento avançado, respirabilidade e design moderno se unem para garantir conforto absoluto durante todo o dia. Ideal para quem busca desempenho esportivo sem abrir mão de estilo no dia a dia.",
    buttonLabel: "SAIBA MAIS",
    buttonHref: "#tecnologia",
  },
  {
    id: "3",
    image: "/Banner1.png",
    title: "Para Todos os Esportes",
    subtitle: "Versatilidade e Qualidade",
    description:
      "Tênis para corrida, academia, futebol, skate e lifestyle. Trabalhamos com modelos versáteis que acompanham sua rotina dentro e fora do esporte, oferecendo resistência, segurança e visual marcante.",
    buttonLabel: "COMECE AGORA",
    buttonHref: "#produtos",
  },
];

interface CarroselProps {
  autoPlayInterval?: number;
}

export const Carrosel = ({ autoPlayInterval = 5000 }: CarroselProps) => {
  const { colors } = useColors();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setFadeOut(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % carroselSlides.length);
        setFadeOut(false);
      }, 350);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [autoPlayInterval]);

  const goToSlide = (index: number) => {
    setFadeOut(true);
    setTimeout(() => {
      setCurrentIndex(index);
      setFadeOut(false);
    }, 350);
  };

  const currentSlide = carroselSlides[currentIndex];

  return (
    // Use a regular container-width section to avoid creating horizontal overflow
    <section className="w-full min-h-[70vh] relative">
      <div className="relative w-full min-h-[70dvh] md:h-112 lg:h-128 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src={currentSlide.image}
            alt={currentSlide.title}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/40" />
        </div>

        {/* Fade Overlay */}
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity duration-350 ease-in-out ${
            fadeOut ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Content */}
        <div
          className={`absolute inset-0 flex flex-col justify-center items-start p-4 sm:p-6 md:p-12 lg:p-16 transition-opacity duration-350 ease-in-out ${
            fadeOut ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="max-w-full sm:max-w-[70%] md:max-w-[50%] z-10 ">
            {currentSlide.subtitle && (
              <p className="text-xs sm:text-sm md:text-base font-semibold text-white/80 mb-1 sm:mb-2 md:mb-4 xl:mb-1">
                {currentSlide.subtitle}
              </p>
            )}
            <h3 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-4 md:mb-6 leading-tight xl:mb-1 xl:text-[4rem]">
              {currentSlide.title}
            </h3>
            {currentSlide.description && (
              <p className="text-xs sm:text-sm md:text-lg text-white/90 mb-3 sm:mb-6 md:mb-8 line-clamp-2 sm:line-clamp-3 xl:text-[1.2rem] xl:w-[80%]">
                {currentSlide.description}
              </p>
            )}
            {currentSlide.buttonLabel && (
              <a
                href={currentSlide.buttonHref || "#"}
                className="inline-block px-4 sm:px-6 md:px-8 py-2 md:py-3 text-xs sm:text-sm md:text-base text-white font-bold rounded-full hover:shadow-lg transition-all xl:mb-1"
                style={{
                  backgroundColor: colors?.primary["600"] || "#8e4600",
                }}
              >
                {currentSlide.buttonLabel}
              </a>
            )}
          </div>
        </div>

        {/* Pagination Dots */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
          {carroselSlides.map((_: CarroselSlide, index: number) => (
            <Button
              key={index}
              onClick={() => goToSlide(index)}
              variant="ghost"
              className={`h-2 rounded-full p-0 transition-all duration-300 ${
                index === currentIndex
                  ? "bg-white w-8"
                  : "bg-white/50 w-2 hover:bg-white/75"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
