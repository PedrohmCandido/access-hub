import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { appsDoUsuario } from "@/lib/permissoes";
import { comoUsuario } from "@/lib/db";

export async function ListaDeApps() {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
        return null;
    }

    const { email } = session.user;
    const apps = await comoUsuario(email, (db) => appsDoUsuario(email, db));


    return (
        <section className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                Seus aplicativos
            </h2>

            {apps.length === 0 ? (
                <p className="text-zinc-600 dark:text-zinc-400">
                    Nenhum aplicativo liberado para você ainda.
                </p>
            ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                    {apps.map((app) => (
                        <li key={app.id}>
                            <a
                                href={app.link}
                                target="_blank"
                                rel="noreferrer"
                                className="flex h-full flex-col gap-1 rounded-lg border border-zinc-200 p-4 transition hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
                            >
                                <span className="font-medium">{app.nome}</span>
                                <span className="text-sm text-zinc-600 dark:text-zinc-400">
                                    {app.descricao}
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
