-- migrate:up
-- Exceções: aplicativo liberado para um usuário específico, além do que o cargo dele já dá.
CREATE TABLE usuario_app_acesso (
  usuario_id     bigint NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
  aplicativo_id  bigint NOT NULL REFERENCES aplicativo (id) ON DELETE CASCADE,
  ativo          boolean NOT NULL DEFAULT true,
  data_fim       date,  -- vazio (NULL) = exceção sem prazo
  PRIMARY KEY (usuario_id, aplicativo_id)
);

CREATE INDEX usuario_app_acesso_aplicativo_id_idx ON usuario_app_acesso (aplicativo_id);

-- migrate:down
DROP TABLE usuario_app_acesso;
