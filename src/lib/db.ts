import { Pool, type PoolClient } from "pg";

// Um único "pool" de conexões para o app inteiro: em vez de abrir uma conexão
// nova a cada consulta, o pool mantém algumas abertas e as reaproveita.
export const pool = new Pool({ connectionString: process.env.APP_DATABASE_URL });

export async function comoUsuario<T>(
    email: string,
    consulta: (db: PoolClient) => Promise<T>,
): Promise<T> {
    const db = await pool.connect();

    try {
        await db.query("BEGIN");
        await db.query("SELECT set_config('app.email', $1, true)", [email]);
        const resultado = await consulta(db);
        await db.query("COMMIT");
        return resultado;
    } catch (erro) {
        await db.query("ROLLBACK");
        throw erro;
    } finally {
        db.release();
    }
}
