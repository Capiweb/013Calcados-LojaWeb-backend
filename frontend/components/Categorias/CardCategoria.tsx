import Image from "next/image";
import Link from "next/link";

interface CategoriaCardProps {
  titulo: string;
  quantidade: string;
  imageSrc: string;
  slug: string;
  imageAlt?: string;
}

export default function CategoriaCard({
  titulo,
  quantidade,
  imageSrc,
  slug,
  imageAlt = "",
}: CategoriaCardProps) {
  // Gerar o href usando slug da categoria
  const href = `/produtos?categoria=${slug}&limit=30&page=1`;

  return (
    <Link href={href} className="flex justify-center block">
      <div
        className="
          relative
          w-full
          max-w-[520px]
          h-[300px]
          bg-gray-100
          rounded-xl
          shadow-lg
          hover:shadow-2xl
          hover:scale-[1.03]
          transition-all
          duration-300
          overflow-hidden
          cursor-pointer
        "
      >
        {/* Imagem full-bleed */}
        <div className="absolute inset-0">
          <Image
            src={imageSrc}
            alt={imageAlt || titulo}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 520px"
            loading="lazy"
          />
          {/* Darker black overlay to give more contrast */}
          <div className="absolute inset-0 bg-black/50 pointer-events-none" />
        </div>

        {/* Texto no canto inferior esquerdo */}
        <div className="absolute bottom-6 left-6">
          <h2 className="text-2xl font-bold text-white">{titulo}</h2>
          <p className="text-base text-primary-500 font-medium">+{quantidade}</p>
        </div>
      </div>
    </Link>
  );
}
