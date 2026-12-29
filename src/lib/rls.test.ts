import { afterAll, afterEach, beforeEach, expect, test } from "vitest";
import type { PoolClient } from "pg";
import { pool } from "@/lib/db";

let db: PoolClient;

beforeEach(async () => {
    db = await pool.connect();
    await db.query("BEGIN");
    await db.query(`
        INSERT INTO cargo (nome) VALUES ('Cargo RLS');

        INSERT INTO usuario (cargo_id, nome, email, acesso_nivel)
        SELECT id, 'Admin RLS', 'admin@rls.example', 4 FROM cargo WHERE nome = 'Cargo RLS';

        INSERT INTO usuario (cargo_id, nome, email, acesso_nivel)
        SELECT id, 'Comum RLS', 'comum@rls.example', 1 FROM cargo WHERE nome = 'Cargo RLS';

        INSERT INTO aplicativo (nome, link) VALUES ('App RLS', 'https://rls.example.com');
    `);
});

afterEach(async () => {
    await db.query("ROLLBACK");
    db.release();
});

afterAll(async () => {
    await pool.end();
});

async function entrarComo(email: string) {
    await db.query("SET LOCAL ROLE app_hub");
    await db.query("SELECT set_config('app.email', $1, true)", [email]);
}

async function emailsVisiveis() {
    const { rows } = await db.query<{ email: string }>(
        "SELECT email FROM usuario WHERE email LIKE '%@rls.example' ORDER BY email",
    );
    return rows.map((linha) => linha.email);
}

function liberarAppParaComum() {
    return db.query(`
        INSERT INTO usuario_app_acesso (usuario_id, aplicativo_id)
        SELECT u.id, a.id FROM usuario u, aplicativo a
        WHERE u.email = 'comum@rls.example' AND a.nome = 'App RLS'
    `);
}

test("sem identificação, o banco não mostra ninguém", async () => {
    await entrarComo("");
    expect(await emailsVisiveis()).toEqual([]);
});

test("usuário comum só vê a si mesmo", async () => {
    await entrarComo("comum@rls.example");
    expect(await emailsVisiveis()).toEqual(["comum@rls.example"]);
});

test("usuário comum não consegue liberar um app para si", async () => {
    await entrarComo("comum@rls.example");
    await expect(liberarAppParaComum()).rejects.toThrow("row-level security");
});

test("usuário comum não consegue virar admin", async () => {
    await entrarComo("comum@rls.example");
    await expect(
        db.query("UPDATE usuario SET acesso_nivel = 4"),
    ).rejects.toThrow("permission denied");
});

test("admin vê todos", async () => {
    await entrarComo("admin@rls.example");
    expect(await emailsVisiveis()).toEqual(["admin@rls.example", "comum@rls.example"]);
});

test("admin consegue liberar um app", async () => {
    await entrarComo("admin@rls.example");
    const { rowCount } = await liberarAppParaComum();
    expect(rowCount).toBe(1);
});