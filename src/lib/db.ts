import { Pool } from "pg";

// Um único "pool" de conexões para o app inteiro: em vez de abrir uma conexão
// nova a cada consulta, o pool mantém algumas abertas e as reaproveita.
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
