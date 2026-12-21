"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function BotaoGoogle() {
    const [carregando, setCarregando] = useState(false);

    async function entrar() {
        setCarregando(true);

        await authClient.signIn.social({
            provider: "google",
            callbackURL: "/",
            errorCallbackURL: "/login",
        });
    }

    return (
        <button
            type="button"
            onClick={entrar}
            disabled={carregando}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-zinc-300 bg-white px-4 py-3 font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 disabled:cursor-wait disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
            {carregando ? "Abrindo o Google..." : "Entrar com Google"}
        </button>
    );
}