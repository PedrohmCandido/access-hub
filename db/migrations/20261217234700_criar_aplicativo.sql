-- migrate:up
CREATE TABLE aplicativo (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome       text NOT NULL UNIQUE,
  descricao  text,
  icone_url  text,
  link       text NOT NULL
);

-- migrate:down
DROP TABLE aplicativo;
