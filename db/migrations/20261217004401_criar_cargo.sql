-- migrate:up
CREATE TABLE Cargo (
  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL UNIQUE
);

-- migrate:down
DROP TABLE Cargo;