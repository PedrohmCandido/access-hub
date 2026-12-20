-- migrate:up
-- Tabelas da Better Auth (login e sessão). SQL gerado pelo CLI oficial
-- (npx auth@latest generate) a partir de src/lib/auth.ts. Os nomes das colunas
-- seguem o padrão da biblioteca (camelCase), por isso ficam entre aspas.

-- Pessoa autenticada pelo Google. Ligada à nossa tabela usuario pelo e-mail.
CREATE TABLE "auth_user" (
  "id"            text NOT NULL PRIMARY KEY,
  "name"          text NOT NULL,
  "email"         text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL,
  "image"         text,
  "createdAt"     timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updatedAt"     timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Cada login ativo. O "token" fica no cookie do navegador.
CREATE TABLE "auth_session" (
  "id"        text NOT NULL PRIMARY KEY,
  "expiresAt" timestamptz NOT NULL,
  "token"     text NOT NULL UNIQUE,
  "createdAt" timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updatedAt" timestamptz NOT NULL,
  "ipAddress" text,
  "userAgent" text,
  "userId"    text NOT NULL REFERENCES "auth_user" ("id") ON DELETE CASCADE
);

-- Vínculo da pessoa com o provedor de login (no nosso caso, só o Google).
CREATE TABLE "auth_account" (
  "id"                    text NOT NULL PRIMARY KEY,
  "accountId"             text NOT NULL,
  "providerId"            text NOT NULL,
  "userId"                text NOT NULL REFERENCES "auth_user" ("id") ON DELETE CASCADE,
  "accessToken"           text,
  "refreshToken"          text,
  "idToken"               text,
  "accessTokenExpiresAt"  timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope"                 text,
  "password"              text,
  "createdAt"             timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updatedAt"             timestamptz NOT NULL
);

-- Códigos temporários do fluxo de login (ex.: o "state" do OAuth).
CREATE TABLE "auth_verification" (
  "id"         text NOT NULL PRIMARY KEY,
  "identifier" text NOT NULL,
  "value"      text NOT NULL,
  "expiresAt"  timestamptz NOT NULL,
  "createdAt"  timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updatedAt"  timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX "auth_session_userId_idx" ON "auth_session" ("userId");
CREATE INDEX "auth_account_userId_idx" ON "auth_account" ("userId");
CREATE INDEX "auth_verification_identifier_idx" ON "auth_verification" ("identifier");

-- migrate:down
DROP TABLE "auth_verification";
DROP TABLE "auth_account";
DROP TABLE "auth_session";
DROP TABLE "auth_user";
