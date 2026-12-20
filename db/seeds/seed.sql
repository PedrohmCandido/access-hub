-- Dados de exemplo para desenvolvimento (empresa fictícia).
-- Pode rodar quantas vezes quiser: o ON CONFLICT ignora o que já existe.
-- Os registros são ligados pelo nome/e-mail, nunca por id fixo, porque os ids
-- são gerados pelo banco e mudam de uma máquina para outra.

-- Cargos -----------------------------------------------------------------
INSERT INTO cargo (nome) VALUES
  ('Diretor'),
  ('Coordenador'),
  ('Analista de Marketing'),
  ('Designer'),
  ('Vendedor'),
  ('Financeiro')
ON CONFLICT (nome) DO NOTHING;

-- Aplicativos --------------------------------------------------------------
-- Os links apontam para example.com, domínio reservado para exemplos.
INSERT INTO aplicativo (nome, descricao, link) VALUES
  ('CRM',                'Clientes, negociações e funil de vendas',  'https://crm.example.com'),
  ('Painel de Campanhas','Resultados das campanhas de marketing',    'https://campanhas.example.com'),
  ('Banco de Artes',     'Peças, logos e materiais de marca',         'https://artes.example.com'),
  ('Financeiro',         'Contas a pagar, a receber e fluxo de caixa','https://financeiro.example.com'),
  ('Relatórios',         'Indicadores consolidados da empresa',       'https://relatorios.example.com'),
  ('Base de Conhecimento','Processos, tutoriais e documentos',        'https://wiki.example.com'),
  ('Agenda de Reuniões', 'Salas e horários do time',                  'https://agenda.example.com')
ON CONFLICT (nome) DO NOTHING;

-- Usuários -------------------------------------------------------------------
INSERT INTO usuario (cargo_id, nome, email, acesso_nivel)
SELECT c.id, u.nome, u.email, u.acesso_nivel
FROM (VALUES
  ('Diretor',               'Helena Souza',   'helena@example.com',   4),
  ('Coordenador',           'Rafael Lima',    'rafael@example.com',   3),
  ('Analista de Marketing', 'Ana Costa',      'ana@example.com',      1),
  ('Analista de Marketing', 'Bruno Alves',    'bruno@example.com',    2),
  ('Designer',              'Carla Mendes',   'carla@example.com',    1),
  ('Vendedor',              'Diego Rocha',    'diego@example.com',    1),
  ('Vendedor',              'Elisa Martins',  'elisa@example.com',    1),
  ('Financeiro',            'Fábio Nunes',    'fabio@example.com',    2)
) AS u (cargo, nome, email, acesso_nivel)
JOIN cargo c ON c.nome = u.cargo
ON CONFLICT (email) DO NOTHING;

-- Permissões por cargo ---------------------------------------------------------
INSERT INTO cargo_app_acesso (cargo_id, aplicativo_id)
SELECT c.id, a.id
FROM (VALUES
  -- Todos os cargos
  ('Diretor', 'Base de Conhecimento'), ('Coordenador', 'Base de Conhecimento'),
  ('Analista de Marketing', 'Base de Conhecimento'), ('Designer', 'Base de Conhecimento'),
  ('Vendedor', 'Base de Conhecimento'), ('Financeiro', 'Base de Conhecimento'),
  ('Diretor', 'Agenda de Reuniões'), ('Coordenador', 'Agenda de Reuniões'),
  ('Analista de Marketing', 'Agenda de Reuniões'), ('Designer', 'Agenda de Reuniões'),
  ('Vendedor', 'Agenda de Reuniões'), ('Financeiro', 'Agenda de Reuniões'),
  -- Específicas de cada cargo
  ('Diretor', 'CRM'), ('Diretor', 'Painel de Campanhas'), ('Diretor', 'Financeiro'), ('Diretor', 'Relatórios'),
  ('Coordenador', 'CRM'), ('Coordenador', 'Painel de Campanhas'), ('Coordenador', 'Relatórios'),
  ('Analista de Marketing', 'Painel de Campanhas'), ('Analista de Marketing', 'Banco de Artes'),
  ('Designer', 'Banco de Artes'),
  ('Vendedor', 'CRM'),
  ('Financeiro', 'Financeiro'), ('Financeiro', 'Relatórios')
) AS p (cargo, app)
JOIN cargo c ON c.nome = p.cargo
JOIN aplicativo a ON a.nome = p.app
ON CONFLICT DO NOTHING;

-- Exceções por usuário (cobrem os três casos possíveis) -----------------------
INSERT INTO usuario_app_acesso (usuario_id, aplicativo_id, ativo, data_fim)
SELECT u.id, a.id, e.ativo, e.data_fim
FROM (VALUES
  -- Com prazo, ainda válida: Carla vê o Painel de Campanhas por 30 dias
  ('carla@example.com', 'Painel de Campanhas', true,  current_date + 30),
  -- Sem prazo: Diego vê o Banco de Artes até alguém revogar
  ('diego@example.com', 'Banco de Artes',      true,  NULL::date),
  -- Já expirada: Ana NÃO deve ver o CRM
  ('ana@example.com',   'CRM',                 true,  current_date - 1),
  -- Revogada antes do prazo: Elisa NÃO deve ver os Relatórios
  ('elisa@example.com', 'Relatórios',          false, current_date + 60)
) AS e (email, app, ativo, data_fim)
JOIN usuario u ON u.email = e.email
JOIN aplicativo a ON a.nome = e.app
ON CONFLICT DO NOTHING;
