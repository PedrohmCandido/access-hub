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
- icone_url (texto)
- link (texto)

### cargo_app_acesso
- cargo_id (número, secundario(Cargo))
- aplicativo_id (número, secundario(Aplicativo))
- PK (cargo_id, aplicativo_id )

### usuario_app_acesso
- aplicativo_id (número, secundário(Aplicativo))
- usuario_id (número, secundário(Usuario))
- ativo (booleano)
- data_fim (data)
- PK (usuario_id, aplicativo_id)

## Relações
- Usuario N:1 Cargo. Por quê: Um usuário pode assumir somente um cargo, que pode ser assumido por vários usuários
- Aplicativo 1:N cargo_app_acesso Por quê: Um aplicativo pode ser acessado por mais de um cargo
- Cargo 1:N cargo_app_acesso Por quê: um cargo pode acessar mais de um aplicativo
- Aplicativo 1:N usuario_app_acesso Por quê: um aplicativo pode ter mais de uma exceção de acesso
- Usuario 1:N usuario_app_acesso Por quê: um usuario pode ter mais de uma exceção de acesso em aplicativos

## Exceções
- acesso_nivel fica no usuário, pois dois usuários de mesmo cargo as vezes podem ter acessos difentes devido a fatores externos