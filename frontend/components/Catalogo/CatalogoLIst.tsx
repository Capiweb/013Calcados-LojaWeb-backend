import { ReactNode } from "react";
import { Catalogo } from "./page";

type CatalogoItem =
  | {
      id: string | number;
      nome: string;
      href: string;
      icon: ReactNode;
      image?: never;
    }
  | {
      id: string | number;
      nome: string;
      href: string;
      image: string;
      icon?: never;
    };

interface CatalogoListProps {
  items: CatalogoItem[];
}

export function CatalogoList({ items }: CatalogoListProps) {
  return (
    <section className="w-full py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div
          className="
            flex gap-3 justify-center flex-wrap
            sm:grid sm:grid-cols-4
            md:grid-cols-6
            lg:grid-cols-8
            w-full
          "
        >
          {items.map((item) =>
            "icon" in item ? (
              <Catalogo
                key={item.id}
                nome={item.nome}
                href={item.href}
                icon={item.icon}
              />
            ) : (
              <Catalogo
                key={item.id}
                nome={item.nome}
                href={item.href}
                image={item.image}
              />
            )
          )}
        </div>
      </div>
    </section>
  );
}
