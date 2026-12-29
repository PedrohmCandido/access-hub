import { afterAll, afterEach, beforeEach, expect, test } from "vitest";
import type { PoolClient } from "pg";
import { pool } from "@/lib/db";
import { liberarAcesso, listarAcessos, revogarAcesso } from "./acessos";

let db: PoolClient;
let usuarioId: string;
let appId: string;

beforeEach(async () => {
    db = await pool.connect();
    await db.query("BEGIN");

    const cargo = await db.query(
        "INSERT INTO cargo (nome) VALUES ('Cargo Acessos') RETURNING id",
    );
    const usuario = await db.query(
        `INSERT INTO usuario (cargo_id, nome, email)
        VALUES ($1, 'Pessoa Acessos', 'acessos@teste.example') RETURNING id`,
        [cargo.rows[0].id],
    );
    const app = await db.query(
        `INSERT INTO aplicativo (nome, link)
        VALUES ('App Acessos', 'https://acessos.example.com') RETURNING id`,
    );

    usuarioId = usuario.rows[0].id;
    appId = app.rows[0].id;
});

afterEach(async () => {
    await db.query("ROLLBACK");
    db.release();
});

afterAll(async () => {
    await pool.end();
});

async function acessoAoApp() {
    const acessos = await listarAcessos(usuarioId, db);
    return acessos.find((acesso) => acesso.id === appId);
}

test("app sem exceção aparece na lista como sem acesso", async () => {
    expect(await acessoAoApp()).toMatchObject({ pelo_cargo: false, pela_excecao: false });
});

test("liberar sem prazo dá acesso", async () => {
    await liberarAcesso(usuarioId, appId, null, db);
    expect(await acessoAoApp()).toMatchObject({ pela_excecao: true, prazo: null });
});

test("liberar com prazo mostra a data", async () => {
    await liberarAcesso(usuarioId, appId, "2099-01-31", db);
    expect(await acessoAoApp()).toMatchObject({ pela_excecao: true, prazo: "31/01/2099" });
});

test("revogar tira o acesso", async () => {
    await liberarAcesso(usuarioId, appId, null, db);
    expect(await acessoAoApp()).toMatchObject({ pela_excecao: true, prazo: null });
    await revogarAcesso(usuarioId, appId, db);
    expect(await acessoAoApp()).toMatchObject({ pela_excecao: false, prazo: null });
});

test("liberar de novo depois de revogar devolve o acesso", async () => {
    await liberarAcesso(usuarioId, appId, null, db);
    expect(await acessoAoApp()).toMatchObject({ pela_excecao: true, prazo: null });
    await revogarAcesso(usuarioId, appId, db);
    expect(await acessoAoApp()).toMatchObject({ pela_excecao: false, prazo: null });
    await liberarAcesso(usuarioId, appId, null, db);
    expect(await acessoAoApp()).toMatchObject({ pela_excecao: true, prazo: null });
});
