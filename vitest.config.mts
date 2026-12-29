import { existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vitest/config";

// No PC, o DATABASE_URL vem do .env.local. No CI, vem das variáveis do workflow.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

// Trava de segurança: os testes gravam no banco, então só rodam no banco local.
const host = process.env.DATABASE_URL && new URL(process.env.DATABASE_URL).hostname;
if (!host || !["localhost", "127.0.0.1", "[::1]"].includes(host)) {
  throw new Error("Testes recusados: o DATABASE_URL precisa apontar para o banco local.");
}

// Os testes preparam dados, então entram com o dono do banco. O rls.test.ts troca
// para o usuário restrito (app_hub) dentro da própria transação.
process.env.APP_DATABASE_URL = process.env.DATABASE_URL;

export default defineConfig({
  resolve: {
    alias: { "@": path.join(import.meta.dirname, "src") },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
