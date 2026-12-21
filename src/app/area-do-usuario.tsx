import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { BotaoSair } from "./botao-sair";

// Lê o cookie de sessão, então só existe na hora do pedido. Por isso fica
// dentro de um <Suspense> na página: o resto dela é montado no build.
export async function AreaDoUsuario() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return (
      <Link
        href="/login"
        className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Entrar
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span>Olá, {session.user.name.split(" ")[0]}</span>
      <BotaoSair />
    </div>
  );
}
