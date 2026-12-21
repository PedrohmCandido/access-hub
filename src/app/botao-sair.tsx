"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";

export function BotaoSair() {
    const router = useRouter();
    const [saindo, setSaindo] = useState(false);

    async function sair() {
        setSaindo(true);
        await authClient.signOut();
        router.refresh();
    }

    return (
        <button
            type="button"
            onClick={sair}
            disabled={saindo}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900 disabled:cursor-wait disabled:opacity-60"
        >
            {saindo ? "Fazendo Logout..." : "Sair"}
        </button>
    );
}