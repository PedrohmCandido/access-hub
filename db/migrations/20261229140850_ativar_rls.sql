-- migrate:up
-- Row Level Security: o próprio Postgres decide quais linhas cada pessoa vê.

-- 1) Usuário do banco que o app usa. O dono das tabelas ignora o RLS, por isso
-- o app precisa entrar com outro usuário, com o mínimo de permissões.
-- Nasce sem login: a senha é definida à parte, porque segredo não vai para o Git.
CREATE ROLE app_hub NOLOGIN;

GRANT USAGE ON SCHEMA public TO app_hub;
GRANT SELECT ON cargo, aplicativo, cargo_app_acesso, usuario TO app_hub;
GRANT SELECT, INSERT, UPDATE ON usuario_app_acesso TO app_hub;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON auth_user, auth_session, auth_account, auth_verification TO app_hub;

-- 2) Quem está pedindo? O app informa o e-mail da sessão em cada transação.
-- Sem essa informação, a função devolve NULL e nenhuma linha aparece.
CREATE FUNCTION email_atual() RETURNS text
LANGUAGE sql STABLE
AS $$ SELECT lower(nullif(current_setting('app.email', true), '')) $$;

-- SECURITY DEFINER: roda com as permissões do dono da tabela. Sem isso, a regra
-- da tabela usuario consultaria a própria tabela usuario, sem fim.
CREATE FUNCTION atual_eh_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.usuario
    WHERE lower(email) = public.email_atual() AND acesso_nivel = 4
  )
$$;

-- 3) As regras. Com o RLS ligado, o que nenhuma regra permite é negado.
ALTER TABLE usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuario_app_acesso ENABLE ROW LEVEL SECURITY;

-- Cada um vê o próprio cadastro; o admin vê todos.
CREATE POLICY usuario_ler ON usuario FOR SELECT TO app_hub
  USING (lower(email) = email_atual() OR atual_eh_admin());

-- Cada um vê as próprias exceções; o admin vê todas.
CREATE POLICY acesso_ler ON usuario_app_acesso FOR SELECT TO app_hub
  USING (
    atual_eh_admin()
    OR usuario_id IN (SELECT id FROM usuario WHERE lower(email) = email_atual())
  );

-- Só o admin libera e revoga.
CREATE POLICY acesso_criar ON usuario_app_acesso FOR INSERT TO app_hub
  WITH CHECK (atual_eh_admin());

CREATE POLICY acesso_alterar ON usuario_app_acesso FOR UPDATE TO app_hub
  USING (atual_eh_admin()) WITH CHECK (atual_eh_admin());

-- migrate:down
DROP POLICY acesso_alterar ON usuario_app_acesso;
DROP POLICY acesso_criar ON usuario_app_acesso;
DROP POLICY acesso_ler ON usuario_app_acesso;
DROP POLICY usuario_ler ON usuario;
ALTER TABLE usuario_app_acesso DISABLE ROW LEVEL SECURITY;
ALTER TABLE usuario DISABLE ROW LEVEL SECURITY;
DROP FUNCTION atual_eh_admin();
DROP FUNCTION email_atual();
DROP OWNED BY app_hub;
DROP ROLE app_hub;
