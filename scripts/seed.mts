// Carrega os dados de exemplo (db/seeds/seed.sql) no banco do DATABASE_URL.
// Uso: npm run db:seed
import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL não definida. Confira o arquivo .env.local.");
  process.exit(1);
}

// Trava de segurança: dados fictícios só no banco local, nunca no de produção.
const host = new URL(url).hostname;
const hostsLocais = ["localhost", "127.0.0.1", "::1", "[::1]"];
if (!hostsLocais.includes(host)) {
  console.error(`Recusado: o seed só roda no banco local, e o DATABASE_URL aponta para "${host}".`);
  process.exit(1);
}

const arquivoSql = path.join(import.meta.dirname, "..", "db", "seeds", "seed.sql");
const sql = await readFile(arquivoSql, "utf8");

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  // Tudo ou nada: se um comando falhar, nada do seed fica gravado.
  await client.query("BEGIN");
  await client.query(sql);
  await client.query("COMMIT");

  const { rows } = await client.query(`
    SELECT
      (SELECT count(*) FROM cargo)              AS cargos,
      (SELECT count(*) FROM aplicativo)         AS aplicativos,
      (SELECT count(*) FROM usuario)            AS usuarios,
      (SELECT count(*) FROM cargo_app_acesso)   AS permissoes_por_cargo,
      (SELECT count(*) FROM usuario_app_acesso) AS excecoes
  `);
  console.log("Seed aplicado. Total no banco:");
  console.table(rows[0]);
} catch (erro) {
  await client.query("ROLLBACK");
  console.error("Erro ao aplicar o seed; nada foi gravado.");
  throw erro;
} finally {
  await client.end();
}
