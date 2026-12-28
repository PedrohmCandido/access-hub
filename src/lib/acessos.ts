import type { Pool, PoolClient } from "pg";
import { pool } from "@/lib/db";

export type Acesso = {
    id: string;
    nome: string;
    pelo_cargo: boolean;
    pela_excecao: boolean;
    prazo: string | null;
}

export async function listarAcessos(
    usuarioId: string,
    db: Pool | PoolClient = pool,
): Promise<Acesso[]> {
    const { rows } = await db.query<Acesso>(
        `SELECT a.id, a.nome,
            EXISTS (
                SELECT 1 FROM cargo_app_acesso c
                WHERE c.cargo_id = u.cargo_id AND c.aplicativo_id = a.id
            ) AS pelo_cargo,
            (e.ativo IS TRUE
                AND (e.data_fim IS NULL
                     OR e.data_fim >= (now() AT TIME ZONE 'America/Sao_Paulo')::date)
            ) AS pela_excecao,
            to_char(e.data_fim, 'DD/MM/YYYY') AS prazo
        FROM usuario u
        CROSS JOIN aplicativo a
        LEFT JOIN usuario_app_acesso e
            ON e.usuario_id = u.id AND e.aplicativo_id = a.id
        WHERE u.id = $1
        ORDER BY a.nome`,
        [usuarioId],
    );

    return rows;
}

export async function liberarAcesso(
    usuarioId: string,
    aplicativoId: string,
    dataFim: string | null,
    db: Pool | PoolClient = pool,
): Promise<void> {
    await db.query(
        `INSERT INTO usuario_app_acesso (usuario_id, aplicativo_id, ativo, data_fim)
        VALUES ($1, $2, true, $3)
        ON CONFLICT (usuario_id, aplicativo_id)
        DO UPDATE SET ativo = true, data_fim = EXCLUDED.data_fim`,
        [usuarioId, aplicativoId, dataFim],
    );
}

export async function revogarAcesso(
    usuarioId: string,
    aplicativoId: string,
    db: Pool | PoolClient = pool,
): Promise<void> {
    await db.query(
        `UPDATE usuario_app_acesso SET ativo = false
        WHERE usuario_id = $1 AND aplicativo_id = $2`,
        [usuarioId, aplicativoId],
    );
}