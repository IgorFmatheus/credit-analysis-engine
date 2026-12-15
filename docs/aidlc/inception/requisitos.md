# Requisitos

Bolt 1 · Inception · 2026-12-15. Spec em [`../bolt-1/spec.md`](../bolt-1/spec.md), perguntas e respostas em [`perguntas-e-respostas.md`](perguntas-e-respostas.md) e unidades em [`unidades.md`](unidades.md).

## Intenção

Analisar contratos de crédito automaticamente, com regras configuráveis por cliente e decisões explicadas.

O cliente (tenant) é qualquer empresa que quer analisar o crédito de uma pessoa antes de fechar um contrato. O primeiro caso foram operadoras de planos de saúde, mas nenhum requisito depende de um setor: os campos do contrato vêm de um esquema de cada tenant. O sistema é headless. O sistema do tenant envia contratos, configura as regras e registra as decisões manuais pela API.

Os resultados possíveis de um contrato são aprovação automática, reprovação automática ou envio para análise manual, que termina em aprovação ou reprovação por uma cadeia de aprovadores do tenant.

## Requisitos funcionais

### Acesso

- **RF-01.** Um administrador do sistema cria tenants por uma API administrativa, separada da API dos tenants. (U1)
- **RF-02.** Cada tenant se autentica na API com uma chave de API. O `tenant_id` de toda operação vem dessa chave, nunca do corpo, da query nem dos parâmetros da requisição. (U1)
- **RF-03.** Cada tenant tem até 2 chaves ativas ao mesmo tempo, para rotacionar sem parar o serviço. As chaves são guardadas só como hash e aparecem uma única vez, na resposta da criação. (U1)
- **RF-04.** O tenant cria e revoga as próprias chaves pela API. Se perder todas, o administrador cria uma nova pela API administrativa. (U1)

### Configuração do tenant

- **RF-05.** O tenant cadastra pela API o esquema dos campos do contrato: nome, tipo e se o campo é obrigatório. O CPF não faz parte do esquema, porque todo contrato o tem. (U1)
- **RF-06.** O tenant cadastra pela API as regras de análise. Cada regra tem uma condição sobre campos do esquema e campos do bureau e um efeito: "reprovar" ou "enviar para análise manual". (U1 guarda; U3 interpreta)
- **RF-07.** O tenant cadastra pela API a cadeia de aprovação manual: uma lista fixa e ordenada de um ou mais níveis (por exemplo, analista financeiro → gerente financeiro → diretor financeiro). A cadeia não varia por contrato. (U1)
- **RF-08.** O tenant cadastra pela API o webhook (URL e segredo de assinatura) e o prazo da análise manual em dias úteis, com padrão de 5. (U1)
- **RF-09.** Cada alteração do esquema, das regras, da cadeia ou do webhook cria uma versão nova. Versões anteriores não mudam. (U1)

### Contrato

- **RF-10.** O tenant envia um contrato de pessoa física pela API, com o CPF e os campos do seu esquema. A API rejeita na entrada o contrato que não segue o esquema (campo obrigatório ausente ou tipo errado). (U2)
- **RF-11.** Cada contrato tem um identificador externo do tenant. Reenviar com o mesmo identificador devolve o contrato existente, sem nova análise. O mesmo CPF com outro identificador é um contrato novo. (U2)
- **RF-12.** O contrato guarda as versões da configuração com que foi analisado e continua usando-as até a decisão final, mesmo que a configuração mude durante a análise manual. (U2)
- **RF-13.** O tenant consulta pela API o estado de um contrato, as decisões tomadas e as explicações. (U2)

### Decisão automática

- **RF-14.** A análise busca os dados financeiros do CPF num bureau de crédito simulado: score, quantidade de negativações, valor total das negativações e renda presumida. (U4)
- **RF-15.** A decisão automática aplica as regras com esta precedência: qualquer regra com efeito "reprovar" que dispare reprova o contrato; sem reprovação, qualquer regra com efeito "análise manual" que dispare envia o contrato para análise manual; sem nenhuma das duas, o contrato é aprovado automaticamente. (U3, U4)
- **RF-16.** A decisão automática é explicada pela lista das regras que dispararam, cada uma com o valor esperado e o valor encontrado. A explicação fica guardada com a decisão. (U3, U4)
- **RF-17.** Se o bureau falhar depois dos retries, o contrato é reprovado com o motivo "dados do bureau indisponíveis". (U4)

### Análise manual

- **RF-18.** Um contrato em análise manual está sempre num nível da cadeia, começando pelo primeiro. Em cada nível, quem decide aprova, reprova ou escala para o nível seguinte. Ninguém pula níveis, e o último nível só aprova ou reprova. (U5)
- **RF-19.** O sistema do tenant registra cada decisão manual pela API, com o identificador do usuário que decidiu e o nível. A API rejeita a decisão se o nível não for o atual do contrato. O identificador do usuário é guardado como texto, sem cadastro de aprovadores. (U5)
- **RF-20.** Cada decisão manual leva uma observação opcional com o motivo, que é a explicação dessa decisão. (U5)
- **RF-21.** Um contrato parado no mesmo nível por mais de N dias úteis, com N da configuração do tenant, gera um evento de pendência, sem decisão automática. Dia útil é de segunda a sexta, sem considerar feriados. (U5)

### Dados pessoais (LGPD)

- **RF-22.** O tenant pede pela API a revisão humana de uma reprovação automática (LGPD, art. 20). O contrato vai para o primeiro nível da cadeia manual com a origem "revisão". (U5)
- **RF-23.** Contrato, dados do bureau e decisões ficam guardados por 5 anos depois da decisão final e então são anonimizados: o CPF sai, e a decisão fica para estatística. (U2 anonimiza; U5 agenda o job)
- **RF-24.** O tenant pede pela API a exclusão dos dados pessoais de um contrato. A anonimização é imediata, exceto para contrato em análise manual. (U2 recebe o pedido e anonimiza; U5 aplica a exceção da análise manual)

### Notificação

- **RF-25.** Um webhook assinado, com a configuração do tenant, é disparado quando a análise automática termina (aprovado, reprovado ou enviado para análise manual), a cada decisão da cadeia (aprovou, reprovou, escalou) e em cada pendência. (U5)
- **RF-26.** Cada evento tem um identificador único e um número de sequência dentro do contrato. A ordem de entrega não é garantida, e o tenant ordena pelo número de sequência. (U2 gera; U4 e U5 publicam; U5 entrega)
- **RF-27.** Uma entrega que falha é repetida com backoff exponencial por até 24 horas: 1 min, 5 min, 30 min, 2 h, 6 h e 12 h. Depois disso, o evento fica como "não entregue", consultável e reenviável pelo tenant pela API. (U5)

### Operação

- **RF-28.** Cada erro, inclusive cada retry que falha (do bureau ou do webhook) e cada evento "não entregue", gera um alerta para quem opera o sistema, para o problema ser resolvido antes de o tenant reclamar. Vale também para os erros da API dos tenants e da API administrativa. (U1, U2, U4, U5)

## Requisitos não funcionais

- **RNF-01.** A análise automática termina em até 15 minutos no p95, do recebimento do contrato à decisão. (U2, U4)
- **RNF-02.** O CPF nunca aparece em log sem máscara. (U2, U4, U5)
- **RNF-03.** A infraestrutura roda na AWS dentro do free tier. (U1, U2, U4, U5; provisionada no Bolt 6)
- **RNF-04.** Logs estruturados e métricas vão para o CloudWatch, e um alarme publica num tópico SNS que manda e-mail ao administrador. Não há outros canais de alerta. (U1, U2, U4, U5; provisionados no Bolt 6)
- **RNF-05.** Multi-tenant: toda tabela tem `tenant_id`, e nenhuma consulta roda sem ele. Um tenant nunca lê nem altera dados de outro. (U1, U2, U4, U5)
- **RNF-06.** As regras do tenant são dados interpretados por `packages/rules`, um motor puro que não importa NestJS, AWS nem banco e nunca usa `eval` nem `new Function`. (U3)
- **RNF-07.** O sistema é headless: só API, sem telas, login de usuários finais nem cadastro de aprovadores. (U1, U2, U5)

## Conformidade com o CLAUDE.md

| Regra de domínio                                                | Onde aparece                         | Conflito                                                                                                                |
| --------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Toda tabela tem `tenant_id` e nenhuma consulta roda sem ele     | RNF-05; RF-02 define de onde ele vem | Nenhum. A API administrativa (RF-01, RF-04) opera sobre um tenant informado pelo administrador e também filtra por ele. |
| `packages/rules` não importa NestJS, AWS nem banco              | RNF-06; RF-15 e RF-16 ficam no motor | Nenhum. A API só guarda a configuração (RF-06), e o worker busca o bureau e chama o motor (RF-14).                      |
| Regras de cliente nunca avaliadas com `eval` nem `new Function` | RNF-06                               | Nenhum. As regras são dados (RF-06), e o formato fica para o Bolt 3.                                                    |

## Rastreabilidade das decisões

Cada decisão do spec, na ordem em que aparece, e os requisitos que a cobrem.

| Decisão do spec                                                                                             | Requisitos                         |
| ----------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| O tenant é qualquer empresa; o primeiro caso foram planos de saúde                                          | RF-05, RNF-07 (e a seção Intenção) |
| Headless: o sistema do tenant envia contratos e decisões pela API                                           | RNF-07, RF-10, RF-19               |
| Chave de API por tenant; o `tenant_id` vem da chave                                                         | RF-02                              |
| O administrador cria tenants por uma API administrativa separada                                            | RF-01                              |
| Só pessoa física, identificada pelo CPF                                                                     | RF-10                              |
| Esquema de campos por tenant, validado na entrada                                                           | RF-05, RF-10                       |
| Identificador externo: reenvio devolve o existente; outro identificador é contrato novo                     | RF-11                              |
| Bureau simulado: score, negativações e renda presumida                                                      | RF-14                              |
| O tenant configura esquema, regras, cadeia e webhook; cada alteração versiona; o contrato guarda as versões | RF-05 a RF-09, RF-12               |
| Regra com condição e efeito; precedência reprovar > manual > aprovar                                        | RF-06, RF-15                       |
| Explicação automática: regras disparadas com esperado e encontrado                                          | RF-16                              |
| Bureau falha depois dos retries: reprova com "dados do bureau indisponíveis"                                | RF-17                              |
| Cadeia fixa por tenant, com um ou mais níveis                                                               | RF-07                              |
| Aprova, reprova ou escala; sem pular níveis; o último só aprova ou reprova                                  | RF-18                              |
| Observação opcional é a explicação da decisão manual                                                        | RF-20                              |
| O tenant informa usuário e nível; o sistema valida o nível e guarda o usuário como texto                    | RF-19                              |
| Pendência depois de N dias úteis (padrão 5), sem feriados                                                   | RF-08, RF-21                       |
| Revisão humana de reprovação automática, com origem "revisão"                                               | RF-22                              |
| Retenção de 5 anos e anonimização                                                                           | RF-23                              |
| Exclusão a pedido, imediata, exceto em análise manual                                                       | RF-24                              |
| Webhook assinado nos três tipos de evento; consulta de estado pela API                                      | RF-25, RF-13                       |
| Evento com identificador e número de sequência; ordem não garantida                                         | RF-26                              |
| Retry com backoff por 24 horas; depois "não entregue", reenviável e com alerta                              | RF-27, RF-28                       |
| Até 2 chaves ativas, guardadas como hash e mostradas uma vez                                                | RF-03                              |
| O tenant cria e revoga as chaves; o administrador cria uma nova se ele perder todas                         | RF-04                              |
| Cada erro, inclusive cada retry, gera alerta ao operador                                                    | RF-28                              |
| CloudWatch e alarme por SNS com e-mail                                                                      | RNF-04                             |
| Análise automática em até 15 minutos no p95                                                                 | RNF-01                             |
| CPF nunca em log sem máscara                                                                                | RNF-02                             |
| AWS dentro do free tier                                                                                     | RNF-03                             |

## Perguntas em aberto

Detalhes que a entrevista do Bolt 1 deixou de propósito para o bolt que vai implementá-los.

| Pergunta                                                                                                                                                                                                                | Bolt       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Como o administrador se autentica na API administrativa?                                                                                                                                                                | 2          |
| Qual o formato da chave de API e o algoritmo de hash?                                                                                                                                                                   | 2          |
| Quais tipos de campo o esquema aceita (texto, número, data, booleano, lista)?                                                                                                                                           | 2, com o 3 |
| Um campo que não está no esquema é rejeitado ou ignorado (RF-10)?                                                                                                                                                       | 2          |
| Um pedido de exclusão durante a análise manual é recusado ou adiado até a decisão final (RF-24)?                                                                                                                        | 2          |
| Qual o formato do JSON de regras, quais os operadores e como a configuração rejeita uma regra inválida? No Bolt 2 as regras são guardadas sem validação semântica, que entra no Bolt 3.                                 | 3          |
| Quantos retries, com que timeout, e qual o contrato do bureau simulado?                                                                                                                                                 | 4          |
| Qual o algoritmo da assinatura do webhook, e o segredo também é rotacionado?                                                                                                                                            | 5          |
| A revisão (RF-22) vale também para a reprovação por "dados do bureau indisponíveis", e tem prazo para ser pedida?                                                                                                       | 5          |
| A API valida o dígito verificador do CPF na entrada (RF-10)?                                                                                                                                                            | 2          |
| O worker e os jobs, que não têm chave de API, leem o `tenant_id` do registro persistido; o job de retenção (RF-23) percorre tenant por tenant ou é uma exceção documentada à regra de nenhuma consulta sem `tenant_id`? | 2, com o 5 |
| O webhook segue a regra de RF-12 (fixado na versão do contrato) ou usa sempre a configuração vigente? Fixado, uma troca de URL ou de segredo vazado não alcança os contratos em análise manual.                         | 5          |
| O prazo N de um contrato é o vigente ou o da versão fixada nele, e a pendência se repete a cada N dias úteis parados (RF-21)?                                                                                           | 5          |
| Como são agendados os jobs de pendência (RF-21) e de retenção (RF-23)?                                                                                                                                                  | 5, com o 6 |
