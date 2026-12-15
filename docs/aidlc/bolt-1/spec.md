# Bolt 1 · Inception

Spec da Inception: transformar a intenção "analisar contratos de crédito automaticamente, com regras configuráveis por cliente e decisões explicadas" em requisitos e unidades de trabalho. As decisões abaixo saíram da entrevista de 2026-12-15. Este bolt não tem código: os passos 4 e 5 do ciclo viram a escrita dos documentos de `docs/aidlc/inception/`, e a revisão independente confere esses documentos contra este spec.

## Objetivo

Deixar em `docs/aidlc/inception/` requisitos, perguntas e respostas e unidades de trabalho suficientes para os bolts 2 a 6 começarem a entrevista sem precisar redescobrir o produto.

## Decisões da entrevista

**Cliente e integração**

- O tenant é qualquer empresa que quer analisar o crédito de uma pessoa antes de fechar um contrato. O primeiro caso foram operadoras de planos de saúde, mas o modelo é genérico.
- O sistema é headless: só API, sem telas. O sistema do tenant envia contratos e registra decisões manuais pela API.
- Cada tenant se autentica com uma chave de API, e o `tenant_id` de toda operação vem dessa chave.
- Um administrador do sistema cria tenants por uma API administrativa separada da API dos tenants.

**Contrato e dados**

- Por enquanto só pessoa física, identificada pelo CPF.
- Os demais campos do contrato variam por tenant. Cada tenant cadastra um esquema de campos (nome, tipo, se é obrigatório), e a API rejeita na entrada o contrato que não o segue.
- Cada contrato tem um identificador externo do tenant. Reenviar com o mesmo identificador devolve o contrato existente, sem nova análise; o mesmo CPF com outro identificador vira um contrato novo.
- Os dados financeiros vêm de um bureau de crédito (como a Serasa), simulado neste projeto: score, quantidade e valor de negativações e renda presumida.

**Regras e decisão automática**

- O tenant configura pela API o esquema, as regras, a cadeia de aprovação e o webhook. Cada alteração cria uma versão nova, e o contrato guarda as versões com que foi analisado, mesmo que a configuração mude durante a análise manual.
- Cada regra tem uma condição sobre campos do esquema e do bureau e um efeito: "reprovar" ou "enviar para análise manual". Uma reprovação vence qualquer outro efeito; sem reprovação, um envio para análise manual vence; sem nenhum dos dois, o contrato é aprovado automaticamente.
- A decisão automática é explicada pela lista das regras que dispararam, cada uma com o valor esperado e o valor encontrado.
- Se o bureau falhar depois dos retries, o contrato é reprovado com o motivo "dados do bureau indisponíveis".

**Análise manual**

- A cadeia de aprovação é fixa por tenant (por exemplo, analista financeiro → gerente financeiro → diretor financeiro), com um ou mais níveis.
- Em cada nível, quem decide aprova, reprova ou escala para o nível seguinte. Ninguém pula níveis, e o último nível só aprova ou reprova.
- Cada decisão manual leva uma observação opcional com o motivo. Essa observação é a explicação da decisão manual.
- O sistema do tenant informa o identificador do usuário que decidiu e o nível. O sistema valida que o nível é o atual do contrato e guarda o identificador como texto, sem cadastrar aprovadores.

- Um contrato parado no mesmo nível por mais de N dias úteis (configurável por tenant, padrão 5) gera um webhook de pendência, sem decisão automática. Dia útil é de segunda a sexta, sem considerar feriados.

**Revisão e dados pessoais (LGPD)**

- O tenant pode pedir pela API a revisão humana de uma reprovação automática. O contrato vai para o primeiro nível da cadeia manual com a origem "revisão" (LGPD, art. 20).
- Contrato, dados do bureau e decisão ficam guardados por 5 anos depois da decisão final e então são anonimizados: o CPF sai, e a decisão fica para estatística.
- O tenant pode pedir a exclusão dos dados pessoais de um contrato pela API. A anonimização é imediata, exceto para contrato em análise manual.

**Notificação**

- Um webhook assinado, configurado por tenant, é disparado quando a análise automática termina (aprovado, reprovado ou enviado para análise manual), a cada decisão da cadeia e em cada pendência. O tenant também consulta o estado do contrato pela API.
- Cada evento tem um identificador e um número de sequência dentro do contrato. A ordem de entrega não é garantida, e o tenant ordena pelo número de sequência.
- Uma entrega que falha é repetida com backoff exponencial por até 24 horas (1 min, 5 min, 30 min, 2 h, 6 h, 12 h). Depois disso, o evento fica como "não entregue", consultável e reenviável pelo tenant pela API, e gera um alerta ao operador.

**Chaves de API**

- Cada tenant tem até 2 chaves ativas, para rotacionar sem parar o serviço. As chaves são guardadas só como hash e aparecem uma única vez, na criação.
- O tenant cria e revoga as próprias chaves pela API. Se perder todas, o administrador cria uma nova pela API administrativa.

**Operação**

- Cada erro, inclusive cada retry que falha, gera um alerta para quem opera o sistema, para o problema ser resolvido antes de o tenant reclamar.
- Logs estruturados e métricas vão para o CloudWatch, e um alarme publica num tópico SNS que manda e-mail ao administrador.

**Requisitos não funcionais**

- A análise automática termina em até 15 minutos no p95, do recebimento do contrato à decisão.
- O CPF nunca aparece em log sem máscara.
- Infraestrutura na AWS dentro do free tier.

## Escopo

- Requisitos funcionais e não funcionais numerados, rastreáveis às decisões acima.
- Registro de perguntas e respostas da entrevista.
- Unidades de trabalho U1 a U5, com dependências entre elas e o bolt de cada uma.
- Atualização de `.claude/rules/` com o que o Bolt 0 deixou para cá (critério 7 das correções do Bolt 0): origem do `tenant_id` e formato da explicação.

## Fora de escopo

- Pessoa jurídica.
- Telas, login e cadastro de aprovadores.
- Alçadas por valor e cadeias que variam por contrato.
- Formato exato do JSON de regras e lista de operadores (Bolt 3).
- Schema do banco, escolha de driver e ORM (Bolt 2).
- Integração com um bureau real.
- Calendário de feriados no prazo da análise manual.
- Alertas fora do e-mail (Slack, PagerDuty).

## Critérios de aceitação

1. `docs/aidlc/inception/requisitos.md` lista requisitos funcionais (RF-n) e não funcionais (RNF-n) numerados, e cada decisão desta entrevista aparece em pelo menos um deles.
2. `docs/aidlc/inception/perguntas-e-respostas.md` registra cada pergunta da entrevista com a resposta dada e a data, incluindo as propostas aceitas.
3. `docs/aidlc/inception/unidades.md` define U1 a U5, cada uma com objetivo, requisitos cobertos, dependências e bolt. Todo requisito pertence a pelo menos uma unidade. A cadeia de análise manual tem lugar explícito numa unidade, já que não estava no plano original.
4. A tabela "Os seis bolts" de `docs/plano-de-desenvolvimento.md` reflete as unidades, se a divisão mudar.
5. `.claude/rules/api.md` e `.claude/rules/database.md` passam a dizer que o `tenant_id` vem da chave de API e nunca do corpo da requisição.
6. Nenhum requisito contradiz as regras de domínio do CLAUDE.md (multi-tenant, motor puro, sem `eval`).
7. `requisitos.md` tem uma seção de perguntas em aberto com o bolt que deve responder cada uma, mesmo que esteja vazia.

## Perguntas em aberto

Nenhuma. As seis levantadas no rascunho (retenção, direito de revisão, prazo da análise manual, canal de alerta, retry do webhook e chave de API) foram respondidas em 2026-12-15 e estão nas decisões acima.

## Pronto quando

- [x] Critérios 1 a 7 atendidos
- [x] Revisão independente feita e apontamentos resolvidos
- [x] ADR escrito para cada decisão de arquitetura (candidatas: autenticação por chave de API, esquema de contrato por tenant, versionamento da configuração)
- [x] Entrada do Bolt 1 no diário
