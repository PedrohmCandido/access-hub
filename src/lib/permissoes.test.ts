import { afterAll, afterEach, beforeEach, expect, test } from "vitest";
import type { PoolClient } from "pg";
import { pool } from "@/lib/db";
import { appsDoUsuario, ehAdmin } from "./permissoes";

let db: PoolClient;

beforeEach(async () => {
    db = await pool.connect();
    await db.query("BEGIN");
    await db.query(`
        INSERT INTO cargo (nome) VALUES ('Cargo Teste');
        
        INSERT INTO usuario (cargo_id, nome, email)
        SELECT id, 'Pessoa Teste', 'pessoa@teste.example'
        FROM cargo WHERE nome = 'Cargo Teste';
        
        INSERT INTO aplicativo (nome, link) VALUES
            ('App do Cargo', 'https://a.example.com'),
            ('App Extra', 'https://b.example.com');
        
        INSERT INTO cargo_app_acesso (cargo_id, aplicativo_id)
        SELECT c.id, a.id FROM cargo c, aplicativo a
        WHERE c.nome = 'Cargo Teste' AND a.nome = 'App do Cargo';
        `);
});

afterEach(async () => {
    await db.query("ROLLBACK");
    db.release();
});

afterAll(async () => {
    await pool.end();
});


async function criarExcecao(ativo: boolean, dias: number | null) {
    await db.query(
        `INSERT INTO usuario_app_acesso (usuario_id, aplicativo_id, ativo, data_fim)
     SELECT u.id, a.id, $1, (now() AT TIME ZONE 'America/Sao_Paulo')::date + $2::int
     FROM usuario u, aplicativo a
     WHERE u.email = 'pessoa@teste.example' AND a.nome = 'App Extra'`,
        [ativo, dias],
    );
}

async function nomesDosApps(email = "pessoa@teste.example") {
    const apps = await appsDoUsuario(email, db);
    return apps.map((app) => app.nome);
}

test("mostra os apps do cargo", async () => {
    expect(await nomesDosApps()).toEqual(["App do Cargo"]);
});

test("exceção sem prazo libera o app", async () => {
    await criarExcecao(true, null);
    expect(await nomesDosApps()).toEqual(["App do Cargo", "App Extra"]);
});

test("exceção ainda vale no último dia", async () => {
    await criarExcecao(true, 0);
    expect(await nomesDosApps()).toEqual(["App do Cargo", "App Extra"]);
});

test("exceção vencida ontem não libera o app", async () => {
    await criarExcecao(true, -1);
    expect(await nomesDosApps()).toEqual(["App do Cargo"]);
});

test("exceção revogada não libera, mesmo dentro do prazo", async () => {
    await criarExcecao(false, 10);
    expect(await nomesDosApps()).toEqual(["App do Cargo"]);
});

test("e-mail não cadastrado não vê nenhum app", async () => {
    expect(await nomesDosApps("emailfalso@email.com")).toEqual([]);
});

async function definirNivel(nivel: number) {
    await db.query(
        "UPDATE usuario SET acesso_nivel = $1 WHERE email = 'pessoa@teste.example'",
        [nivel],
    );
}

test("nível 4 é admin", async () => {
    await definirNivel(4);
    expect(await ehAdmin("pessoa@teste.example", db)).toBe(true);
});

test("nível 3 não é admin", async () => {
    await definirNivel(3);
    expect(await ehAdmin("pessoa@teste.example", db)).toBe(false);
});

test("e-mail não cadastrado não é admin", async () => {
    expect(await ehAdmin("naocadastrado@teste.example", db)).toBe(false);
});

test("maiúsculas no e-mail não mudam o resultado", async () => {
    await definirNivel(4);
    expect(await ehAdmin("Pessoa@teste.example", db)).toBe(true);
});