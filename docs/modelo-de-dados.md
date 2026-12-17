# Modelo de dados do Access Hub

## Entidades

### Usuario
- id (número)
- cargo_id (número)
- nome (texto)
- email (texto, único)
- acesso_nivel (numero)

### Cargo
- id (número, unico)
- nome (texto)

### Aplicativo
- id (número, unico)
- nome (texto)
- descricao (texto)
- icone (texto)
- link (texto)

### Cargo_app_acesso
- cargo_id (número, secundario(Cargo))
- aplicativo_id (número, secundario(Aplicativo))
- PK (cargo_id, aplicativo_id )

### Unico_acesso
- aplicativo_id (número, secundário(Aplicativo))
- usuario_id (número, secundário(Usuario))
- ativo (booleano)
- data_fim (data)
- PK (usuario_id, aplicativo_id)

## Relações
- Usuario N:1 Cargo. Por quê: Um usuário pode assumir somente um cargo, que pode ser assumido por vários usuários
- Aplicativo 1:N Cargo_app_acesso Por quê: Um aplicativo pode ser acessado por mais de um cargo
- Cargo 1:N Cargo_app_acesso Por quê: um cargo pode acessar mais de um aplicativo
- Aplicativo 1:N Unico_acesso Por quê: um aplicativo pode ter mais de um único acesso
- Usuario 1:N Unico_acesso Por quê: um usuario pode ter mais de um único acesso em aplicativos

## Exceções
- nivel_acesso fica no usuário, pois dois usuários de mesmo cargo as vezes podem ter acessos difentes devido a fatores externos