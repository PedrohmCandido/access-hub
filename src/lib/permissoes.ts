import type { Pool, PoolClient } from "pg";
import { pool } from "@/lib/db";

export type Aplicativo = {
    id: string;
    nome: string;
    descricao: string | null;
    icone_url: string | null;
    link: string;
};

export async function appsDoUsuario(
    email: string,
    db: Pool | PoolClient = pool,
): Promise<Aplicativo[]> {
    const { rows } = await db.query<Aplicativo>(
        `SELECT a.id, a.nome, a.descricao, a.icone_url, a.link
        FROM usuario u
        JOIN aplicativo a ON
            EXISTS (
                SELECT 1 FROM cargo_app_acesso c
                WHERE c.cargo_id = u.cargo_id AND c.aplicativo_id = a.id
            )
            OR EXISTS (
                SELECT 1 FROM usuario_app_acesso e
                WHERE e.usuario_id = u.id AND e.aplicativo_id = a.id
                    AND e.ativo
                    AND (e.data_fim IS NULL
                          OR e.data_fim >= (now() AT TIME ZONE
    'America/Sao_Paulo')::date)
            )
        WHERE lower(u.email) = lower($1)
        ORDER BY a.nome`,
        [email],
    );

    return rows;
};

const NIVEL_ADMIN = 4;

export async function ehAdmin(
    email: string,
    db: Pool | PoolClient = pool,
): Promise<boolean> {
    const { rowCount } = await db.query(
        `SELECT 1 FROM usuario
        WHERE lower(email) = lower($1) AND acesso_nivel = $2`,
        [email, NIVEL_ADMIN],
    );

    return rowCount === 1;
};