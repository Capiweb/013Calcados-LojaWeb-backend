import CategoriaCard from "./CardCategoria";

const categorias = [
  {
    id: 1,
    titulo: "Corrida",
    slug: "corrida",
    quantidade: "120 produtos",
    imageSrc: "/teste1.png",
  },
  {
    id: 2,
    titulo: "Futebol",
    slug: "futebol",
    quantidade: "95 produtos",
    imageSrc: "/teste2.jpg",
  },
  {
    id: 3,
    titulo: "Academia",
    slug: "academia",
    quantidade: "80 produtos",
    imageSrc: "/teste3.png",
  },
  {
    id: 4,
    titulo: "Casual",
    slug: "casual",
    quantidade: "150 produtos",
    imageSrc: "/teste4.jpg",
  },
  {
    id: 5,
    titulo: "Skate",
    slug: "skate",
    quantidade: "60 produtos",
    imageSrc: "/teste5.png",
  },
  {
    id: 6,
    titulo: "Trilha",
    slug: "trilha",
    quantidade: "45 produtos",
    imageSrc: "/teste6.png",
  },
];

export default function CategoriaList() {
  return (
    <section className="w-full flex justify-center py-6">
      <div
        className="
          grid
          grid-cols-1
          md:grid-cols-2
          xl:grid-cols-3
          gap-4
          w-full
          max-w-[1600px]
          px-4
        "
      >
        {categorias.map((categoria) => (
          <CategoriaCard key={categoria.id} {...categoria} />
        ))}
      </div>
    </section>
  );
}
