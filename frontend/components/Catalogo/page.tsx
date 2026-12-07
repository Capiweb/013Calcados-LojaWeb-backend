import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";

type CatalogoProps =
  | {
      nome: string;
      href: string;
      icon: ReactNode;
      image?: never;
      discount?: string;
      badgeIcon?: ReactNode;
    }
  | {
      nome: string;
      href: string;
      image: string;
      icon?: never;
      discount?: string;
      badgeIcon?: ReactNode;
    };

export function Catalogo(props: CatalogoProps) {
  return (
    <Link href={props.href} className="group">
      <div
        className="
          card card-compact
          bg-base-100
          shadow-sm
          hover:shadow-xl
          transition-all duration-300
          items-center
        "
      >
        <div className="relative pt-4">
          {/* Badge ESQUERDA */}
          {props.badgeIcon && (
            <span className="badge badge-primary gap-1 absolute -top-2 -left-2 z-10 text-xs">
              {props.badgeIcon}
            </span>
          )}

          {/* Badge DIREITA */}
          {props.discount && (
            <span className="badge badge-secondary absolute -top-2 -right-2 z-10 text-xs">
              {props.discount}
            </span>
          )}

          {/* Círculo do ícone / imagem */}
          <div
            className="
              flex items-center justify-center
              rounded-full
              border-4 border-amber-300
              bg-base-100
              w-16 h-16
              sm:w-20 sm:h-20
              md:w-24 md:h-24
              transition-all duration-300
              group-hover:scale-105
              group-hover:border-amber-400
            "
          >
            {"icon" in props ? (
              <span className="text-xl sm:text-2xl md:text-3xl text-amber-500">
                {props.icon}
              </span>
            ) : (
              <Image
                src={props.image}
                alt={props.nome}
                width={48}
                height={48}
                className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10"
              />
            )}
          </div>
        </div>

        {/* Nome */}
        <div className="card-body items-center p-3">
          <h3
            className="
              text-center font-semibold
              text-xs sm:text-sm md:text-base
              text-base-content
              group-hover:text-amber-600
            "
          >
            {props.nome}
          </h3>
        </div>
      </div>
    </Link>
  );
}
