-- migrate:up
-- Quais aplicativos cada cargo pode abrir (relação N:N entre cargo e aplicativo).
CREATE TABLE cargo_app_acesso (
  cargo_id       bigint NOT NULL REFERENCES cargo (id) ON DELETE CASCADE,
  aplicativo_id  bigint NOT NULL REFERENCES aplicativo (id) ON DELETE CASCADE,
  PRIMARY KEY (cargo_id, aplicativo_id)
);

-- A PK começa por cargo_id; este índice acelera a busca pelo outro lado
-- ("quais cargos abrem o app X?").
CREATE INDEX cargo_app_acesso_aplicativo_id_idx ON cargo_app_acesso (aplicativo_id);

-- migrate:down
DROP TABLE cargo_app_acesso;
