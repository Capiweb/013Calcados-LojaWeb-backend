"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import siteConfig from "@/lib/config.json";

export interface ClientCompany {
  id: string;
  nome: string;
  logo: string;
}

const clientCompanies: ClientCompany[] = siteConfig.marcas;

export const CardCarousel = ({
  hideTitle = false,
  noPadding = false,
}: {
  hideTitle?: boolean;
  noPadding?: boolean;
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  const handleBrandClick = (nomeMarca: string) => {
    // Navega para a página de produtos filtrando pelo nome da marca
    const q = encodeURIComponent(nomeMarca.toLowerCase());
    router.push(`/produtos?q=${q}&limit=10000000`);
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let raf = 0;

    const compute = () => {
      // track contains two copies; unique width is half the scrollWidth
      const total = el.scrollWidth || el.getBoundingClientRect().width || 0;
      const unique = total / 2 || 0;

      // Choose px-per-second depending on viewport width (faster on mobile)
      const isMobile = window.matchMedia("(max-width: 640px)").matches;
      const pxPerSec = isMobile ? 80 : 20;

      // compute duration (seconds) and clamp to reasonable range
      const duration = Math.max(4, Math.min(60, unique / pxPerSec));

      el.style.setProperty("--unique-width", `${unique}px`);
      el.style.setProperty("--anim-duration", `${duration}s`);
    };

    // run after images/layout settle
    const delayed = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        compute();
      });
    };

    // initial compute and listeners
    delayed();
    window.addEventListener("resize", delayed);
    window.addEventListener("load", delayed);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", delayed);
      window.removeEventListener("load", delayed);
    };
  }, []);
  return (
    <section className={`w-full ${noPadding ? "py-2" : "py-3 md:py-4"} bg-white dark:bg-white`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Optional Title */}
        {!hideTitle && (
          <div className="mb-6 md:mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 dark:text-white text-center">
              TRABALHAMOS COM OS MELHORES
            </h2>
          </div>
        )}

        {/* Carousel Container */}
        <div className="relative overflow-hidden">
          <div ref={trackRef} className="flex gap-4 sm:gap-8 animate-scroll" style={{ "--unique-width": "0px", "--anim-duration": "25s" } as React.CSSProperties}>
            {/* First set of companies */}
            {clientCompanies.map((company) => (
              <Button
                key={`${company.id}-1`}
                type="button"
                variant="ghost"
                onClick={() => handleBrandClick(company.nome)}
                aria-label={`Ver produtos da marca ${company.nome}`}
                className="shrink-0 w-24 h-24 sm:w-40 sm:h-40 rounded-lg group focus-visible:ring-2 focus-visible:ring-offset-2"
              >
                <Image
                  src={company.logo}
                  alt={company.nome}
                  width={96}
                  height={96}
                  className="object-contain group-hover:scale-110 transition-transform"
                />
              </Button>
            ))}

            {/* Second set (for seamless loop) */}
            {clientCompanies.map((company) => (
              <Button
                key={`${company.id}-2`}
                type="button"
                variant="ghost"
                onClick={() => handleBrandClick(company.nome)}
                aria-label={`Ver produtos da marca ${company.nome}`}
                className="shrink-0 w-24 h-24 sm:w-40 sm:h-40 rounded-lg group focus-visible:ring-2 focus-visible:ring-offset-2"
              >
                <Image
                  src={company.logo}
                  alt={company.nome}
                  width={96}
                  height={96}
                  className="object-contain group-hover:scale-110 transition-transform"
                />
              </Button>
            ))}
          </div>
        </div>

        {/* CSS for animation */}
        <style jsx>{`
          @keyframes scroll {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(-50%);
            }
          }

          .animate-scroll {
            /* translate by the measured unique width */
            --w: var(--unique-width, 600px);
            animation: scroll var(--anim-duration, 25s) linear infinite;
          }

          @keyframes scroll {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(calc(-1 * var(--w)));
            }
          }
        `}</style>
      </div>
    </section>
  );
};
