import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BotaoGoogle } from "./botao-google";

// A página inteira depende da pessoa (redireciona quem está logado e lê o
// ?error=), então não há nada para pré-montar: ela espera o servidor.
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
    const session = await auth.api.getSession({ headers: await headers() });

    if (session) {
        redirect("/");
    }

    const { error } = await searchParams;


    return (
        <main className="flex flex-1 items-center justify-center px-6 py-24">
            <div className="flex w-full max-w-sm flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex flex-col gap-2 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight">Access Hub</h1>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        Entre com a conta Google cadastrada pela sua empresa.
                    </p>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200"
                    >
                        {error === "email_nao_cadastrado"
                            ? "Seu e-mail não está cadastrado no Access Hub. Fale com o administrador."
                            : "Não foi possível entrar. Tente novamente."}
                    </p>
                )}

                <BotaoGoogle />
            </div>
        </main>
    );
}