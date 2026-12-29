import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { comoUsuario, pool } from "./db";

// Só entra quem já está cadastrado (e com o mesmo e-mail) na tabela usuario.
async function emailCadastrado(email: string): Promise<boolean> {
  const { rowCount } = await comoUsuario(email, (db) =>
    db.query("SELECT 1 FROM usuario WHERE lower(email) = lower($1)", [email]),
  );
  return rowCount === 1;
}

// Recusa o login. O "code" é obrigatório: é ele que faz a Better Auth
// redirecionar para a página de login (/login?error=email_nao_cadastrado)
// em vez de devolver um JSON cru para o navegador.
function recusarLogin(): never {
  throw new APIError("FORBIDDEN", {
    code: "email_nao_cadastrado",
    message: "E-mail não cadastrado no Access Hub",
  });
}

export const auth = betterAuth({
  database: pool,

  // As tabelas da Better Auth ganham o prefixo auth_ para não se misturarem
  // com as nossas (usuario, cargo...). Elas guardam login e sessão; as nossas,
  // cargos e permissões.
  user: { modelName: "auth_user" },
  session: { modelName: "auth_session" },
  account: { modelName: "auth_account" },
  verification: { modelName: "auth_verification" },

  // Login só pelo Google: não existe cadastro com e-mail e senha.
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      prompt: "select_account", // sempre pergunta qual conta Google usar
    },
  },

  databaseHooks: {
    // Primeiro login: o Google confirmou o e-mail, mas ele precisa estar na
    // tabela usuario. Se não estiver, a conta nem é criada.
    user: {
      create: {
        before: async (user) => {
          if (!(await emailCadastrado(user.email))) {
            recusarLogin();
          }
        },
      },
    },
    // Todo login (inclusive os seguintes): se a pessoa foi removida da tabela
    // usuario depois do primeiro acesso, a nova sessão é recusada.
    session: {
      create: {
        before: async (session) => {
          const { rows } = await pool.query<{ email: string }>(
            "SELECT email FROM auth_user WHERE id = $1",
            [session.userId],
          );
          if (!rows[0] || !(await emailCadastrado(rows[0].email))) {
            recusarLogin();
          }
        },
      },
    },
  },

  plugins: [nextCookies()], // deve ser o último plugin da lista
});
