"use server";

import { refresh } from "next/cache";
import { liberarAcesso, revogarAcesso } from "@/lib/acessos";
import { exigirAdmin } from "@/lib/sessao";
import { comoUsuario } from "@/lib/db";

export async function liberar(formData: FormData) {
    const email = await exigirAdmin();

    const usuarioId = String(formData.get("usuarioId"));
    const aplicativoId = String(formData.get("aplicativoId"));
    const dataFim = String(formData.get("dataFim") ?? "");

    await comoUsuario(email, (db) => liberarAcesso(usuarioId, aplicativoId, dataFim || null, db));
    refresh();
}

export async function revogar(formData: FormData) {
    const email = await exigirAdmin();

    const usuarioId = String(formData.get("usuarioId"));
    const aplicativoId = String(formData.get("aplicativoId"));

    await comoUsuario(email, (db) => revogarAcesso(usuarioId, aplicativoId, db));
    refresh();
}