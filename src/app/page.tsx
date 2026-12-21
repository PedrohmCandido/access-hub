import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { BotaoSair } from "./botao-sair";


const recursos = [
  "Login com conta Google",
  "Cargos e níveis de acesso (1 a 4)",
  "Permissões por aplicativo",
  "Segurança no banco com Row Level Security (RLS)",
];

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-8 px-6 py-24">
      <div className="flex items-center justify-between gap-4">
        <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">
          Em construção
        </span>

        {session ? (
          <div className="flex items-center gap-3 text-sm">
            <span>Olá, {session.user.name.split(" ")[0]}</span>
            <BotaoSair />
          </div>
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Entrar
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h1 className="text-4xl font-semibold tracking-tight">Access Hub</h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Um hub que reúne os aplicativos de uma empresa num só lugar e controla
          quem pode acessar cada um, de acordo com o cargo.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          O que vem por aí
        </h2>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {recursos.map((recurso) => (
            <li key={recurso}>{recurso}</li>
          ))}
        </ul>
      </section>

      <a
        href="https://github.com/PedrohmCandido/access-hub"
        className="w-fit font-medium underline underline-offset-4 hover:text-zinc-600 dark:hover:text-zinc-300"
      >
        Ver o código no GitHub
      </a>
    </main>
  );
}
