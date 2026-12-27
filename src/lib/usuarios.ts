import type { Pool, PoolClient } from "pg";
import { pool } from "@/lib/db";

export type UsuarioComCargo = {
    id: string;
    nome: string;
    email: string;
    cargo: string;
    acesso_nivel: number;
};

export async function listarUsuarios(
    db: Pool | PoolClient = pool,
): Promise<UsuarioComCargo[]> {
    const { rows } = await db.query<UsuarioComCargo>(
        `SELECT u.id, u.nome, u.email, c.nome AS cargo, u.acesso_nivel
        FROM usuario u
        JOIN cargo c ON c.id = u.cargo_id
        ORDER BY u.nome`,
    );

    return rows;
}