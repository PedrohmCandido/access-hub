"use server";

import { refresh } from "next/cache";
import { liberarAcesso, revogarAcesso } from "@/lib/acessos";
import { exigirAdmin } from "@/lib/sessao";

export async function liberar(formData: FormData) {
    await exigirAdmin();

    const usuarioId = String(formData.get("usuarioId"));
    const aplicativoId = String(formData.get("aplicativoId"));
    const dataFim = String(formData.get("dataFim") ?? "");

    await liberarAcesso(usuarioId, aplicativoId, dataFim || null);
    refresh();
}

export async function revogar(formData: FormData) {
    await exigirAdmin();

    const usuarioId = String(formData.get("usuarioId"));
    const aplicativoId = String(formData.get("aplicativoId"));

    await revogarAcesso(usuarioId, aplicativoId);
    refresh();
}