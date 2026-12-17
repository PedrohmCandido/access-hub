-- migrate:up
CREATE TABLE usuario (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cargo_id  bigint NOT NULL REFERENCES cargo (id),
  nome      text NOT NULL,
  email     text NOT NULL UNIQUE,
  acesso_nivel  integer NOT NULL DEFAULT 1 CHECK (acesso_nivel BETWEEN 1 AND 4)
);

-- migrate:down
DROP TABLE usuario;