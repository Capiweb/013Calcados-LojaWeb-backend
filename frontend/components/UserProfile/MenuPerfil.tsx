import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import Link from "next/link";

export function MenuPerfil({ userId }: { userId?: string }) {
  if (!userId) {
    return null;
  }

  return (
    <Link
      href={`/usuario/${userId}`}
      className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-primary-50 transition"
      title="Meu Perfil"
    >
      <User size={20} className="text-primary-500" />
      <span className="hidden md:inline text-sm font-medium">Perfil</span>
    </Link>
  );
}

/**
 * Exemplo de dropdown menu com opções do usuário
 */
export function MenuUsuarioDropdown({
  user,
  onLogout,
}: {
  user?: { id: string; nome: string };
  onLogout?: () => void;
}) {
  if (!user) {
    return null;
  }

  return (
    <div className="dropdown dropdown-end">
      <Button variant="ghost" size="icon" className="rounded-full avatar">
        <div className="w-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold">
          {user.nome.charAt(0).toUpperCase()}
        </div>
      </Button>
      <ul className="dropdown-content z-1 menu p-2 shadow bg-base-100 rounded-box w-52">
        <li>
          <Link
            href={`/usuario/${user.id}`}
            className="flex items-center gap-2"
          >
            <User size={18} />
            Meu Perfil
          </Link>
        </li>
        <li>
          <Link
            href={`/usuario/${user.id}?tab=order`}
            className="flex items-center gap-2"
          >
            📦 Meus Pedidos
          </Link>
        </li>
        <li>
          <Link
            href={`/usuario/${user.id}?tab=favorite`}
            className="flex items-center gap-2"
          >
            ❤️ Favoritos
          </Link>
        </li>
        <li>
          <a onClick={onLogout}>🚪 Sair</a>
        </li>
      </ul>
    </div>
  );
}
