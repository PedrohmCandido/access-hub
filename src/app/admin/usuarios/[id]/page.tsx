import Link from "next/link";
import { notFound } from "next/navigation";
import { listarAcessos } from "@/lib/acessos";
import { exigirAdmin } from "@/lib/sessao";
import { buscarUsuario } from "@/lib/usuarios";
import { liberar, revogar } from "./acoes";
import { comoUsuario } from "@/lib/db";

export const instant = false;

export default async function AcessosPage({ params }:
    PageProps<"/admin/usuarios/[id]">) {
    const email = await exigirAdmin();

    const { id } = await params;
    const usuario = await comoUsuario(email, (db) => buscarUsuario(id, db));

    if (!usuario) {
        notFound();
    }

    const acessos = await comoUsuario(email, (db) => listarAcessos(usuario.id, db));
    const hoje = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

    return (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
            <Link
                href="/admin/usuarios"
                className="w-fit text-sm underline underline-offset-4 hover:text-zinc-600 dark:hover:text-zinc-300"
            >
                Voltar aos usuários
            </Link>

            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-semibold tracking-tight">{usuario.nome}</h1>
                <p className="text-zinc-600 dark:text-zinc-400">
                    {usuario.cargo} · {usuario.email}
                </p>
            </div>
            <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                {acessos.map((acesso) => (
                    <li key={acesso.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <div>
                            <p className="font-medium">{acesso.nome}</p>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                {acesso.pelo_cargo && "Liberado pelo cargo"}
                                {!acesso.pelo_cargo && acesso.pela_excecao && `Liberado ${acesso.prazo ? `até ${acesso.prazo}` : "sem prazo"}`}
                                {!acesso.pelo_cargo && !acesso.pela_excecao && "Sem acesso"}
                            </p>
                        </div>

                        {!acesso.pelo_cargo && (
                            <form
                                action={acesso.pela_excecao ? revogar : liberar}
                                className="flex items-center gap-2"
                            >
                                <input type="hidden" name="usuarioId" value={usuario.id} />
                                <input type="hidden" name="aplicativoId" value={acesso.id} />

                                {!acesso.pela_excecao && (
                                    <input
                                        type="date"
                                        name="dataFim"
                                        min={hoje}
                                        aria-label={`Prazo para ${acesso.nome} (opcional)`}
                                        className="rounded-lg border border-zinc-300 bg-transparent px-3 py-1.5 text-sm dark:border-zinc-700 dark:scheme-dark"
                                    />
                                )}

                                <button
                                    type="submit"
                                    className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
                                >
                                    {acesso.pela_excecao ? "Revogar" : "Liberar"}
                                </button>
                            </form>
                        )}
                    </li>
                ))}
            </ul>
        </main>
    );
}