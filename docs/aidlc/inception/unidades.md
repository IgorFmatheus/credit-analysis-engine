# Unidades de trabalho

Bolt 1 · Inception · 2026-12-15. Os requisitos citados estão em [`requisitos.md`](requisitos.md).

Cinco unidades, entregues nos bolts 2 a 5. Em relação ao plano original, a decisão automática passou de U5 para U4, porque é o worker que chama o motor, e U5 ganhou a análise manual, a revisão da LGPD e o retry do webhook, que não estavam no plano. O Bolt 6 (Operations) não é uma unidade: ele provisiona a infraestrutura que as unidades usam.

```mermaid
graph LR
  U1[U1 · Tenants e configuração] --> U2[U2 · API de contratos]
  U2 --> U4[U4 · Worker e decisão automática]
  U3[U3 · Motor de regras] --> U4
  U4 --> U5[U5 · Análise manual e webhook]
  U1 --> U5
  U2 --> U5
```

## U1 · Tenants, chaves de API e configuração versionada

- **Bolt:** 2
- **Objetivo:** criar tenants e suas chaves, autenticar cada requisição pela chave e guardar a configuração do tenant (esquema, regras, cadeia, webhook e prazo da análise manual) em versões imutáveis.
- **Requisitos:** RF-01 a RF-09, RF-28, RNF-03 a RNF-05, RNF-07.
- **Depende de:** nenhuma unidade.
- **Para a entrevista do bolt:** autenticação da API administrativa, formato e hash da chave, tipos de campo do esquema e o modelo das versões no banco. As regras são guardadas como dados, sem validação semântica até U3.

## U2 · API de contratos, outbox e dados pessoais

- **Bolt:** 2
- **Objetivo:** receber o contrato, validá-lo contra o esquema do tenant, garantir a idempotência pelo identificador externo, fixar as versões da configuração, publicar o trabalho para o worker pelo outbox e expor a consulta de estado. Cuida também da anonimização e do pedido de exclusão dos dados pessoais.
- **Requisitos:** RF-10 a RF-13, RF-23, RF-24, RF-26, RF-28, RNF-01 a RNF-05, RNF-07.
- **Depende de:** U1 (autenticação e esquema).
- **Notas:** o outbox gera o identificador e o número de sequência de cada evento (RF-26), que U4 e U5 também usam. A entrada rápida na fila é a parte de U2 no prazo de RNF-01. De RF-23 e RF-24, o Bolt 2 entrega a anonimização de um contrato e o endpoint de exclusão; o agendamento do job de retenção e a exceção da análise manual entram em U5, quando existir a máquina de estados.
- **Para a entrevista do bolt:** schema PostgreSQL, driver, ORM e migrações; o outbox; campos fora do esquema; exclusão pedida durante a análise manual.

## U3 · Motor de regras puro e explicação

- **Bolt:** 3
- **Objetivo:** interpretar as regras do tenant sobre os campos do contrato e do bureau, aplicar a precedência dos efeitos e devolver a decisão com a explicação.
- **Requisitos:** RF-06, RF-15, RF-16, RNF-06.
- **Depende de:** nenhuma unidade. Depois do Bolt 3, U1 usa o motor para rejeitar regras inválidas ao salvar a configuração.
- **Para a entrevista do bolt:** formato do JSON de regras, operadores, regras inválidas e o formato exato da explicação.

## U4 · Worker, bureau simulado e decisão automática

- **Bolt:** 4
- **Objetivo:** consumir a fila, buscar os dados do CPF no bureau simulado com retries, chamar o motor com a versão das regras do contrato, gravar a decisão automática com a explicação e publicar o evento no outbox.
- **Requisitos:** RF-14 a RF-17, RF-26, RF-28, RNF-01 a RNF-05.
- **Depende de:** U2 (fila, contrato e outbox) e U3 (motor).
- **Para a entrevista do bolt:** idempotência do consumo, número de retries e timeout do bureau, DLQ, contrato do bureau simulado e o alerta de cada retry que falha. Pede um ADR: a decisão automática roda no worker, não na API.

## U5 · Análise manual, revisão e webhook

- **Bolt:** 5
- **Objetivo:** conduzir o contrato pela cadeia de aprovação do tenant, receber as decisões manuais, abrir a revisão de uma reprovação automática, avisar sobre contratos parados e entregar os eventos ao tenant por webhook assinado, com retry e reenvio.
- **Requisitos:** RF-18 a RF-28, RNF-02 a RNF-05, RNF-07.
- **Depende de:** U1 (cadeia, webhook e prazo), U2 (outbox e consulta) e U4 (contrato decidido ou enviado para análise manual).
- **Notas:** a cadeia de análise manual, que não estava no plano original, fica inteira nesta unidade: estado do nível atual, validação do nível informado, escalada e a regra de que o último nível só aprova ou reprova.
- **Para a entrevista do bolt:** máquina de estados do contrato, algoritmo da assinatura, rotação do segredo do webhook, prazo da revisão, repetição da pendência e agendamento dos jobs de pendência e de retenção. Pede um ADR: a entrega do webhook é pelo menos uma vez, sem ordem garantida.

## Bolt 6 · Operations

Não é unidade. Provisiona no AWS CDK, dentro do free tier, o que RNF-03 e RNF-04 pedem às unidades: a fila, as Lambdas, o banco, os agendamentos dos jobs de pendência e de retenção, os logs e as métricas no CloudWatch e o alarme com o tópico SNS que manda e-mail.

## Matriz de requisitos por unidade

| Requisito | U1  | U2  | U3  | U4  | U5  |
| --------- | --- | --- | --- | --- | --- |
| RF-01     | x   |     |     |     |     |
| RF-02     | x   |     |     |     |     |
| RF-03     | x   |     |     |     |     |
| RF-04     | x   |     |     |     |     |
| RF-05     | x   |     |     |     |     |
| RF-06     | x   |     | x   |     |     |
| RF-07     | x   |     |     |     |     |
| RF-08     | x   |     |     |     |     |
| RF-09     | x   |     |     |     |     |
| RF-10     |     | x   |     |     |     |
| RF-11     |     | x   |     |     |     |
| RF-12     |     | x   |     |     |     |
| RF-13     |     | x   |     |     |     |
| RF-14     |     |     |     | x   |     |
| RF-15     |     |     | x   | x   |     |
| RF-16     |     |     | x   | x   |     |
| RF-17     |     |     |     | x   |     |
| RF-18     |     |     |     |     | x   |
| RF-19     |     |     |     |     | x   |
| RF-20     |     |     |     |     | x   |
| RF-21     |     |     |     |     | x   |
| RF-22     |     |     |     |     | x   |
| RF-23     |     | x   |     |     | x   |
| RF-24     |     | x   |     |     | x   |
| RF-25     |     |     |     |     | x   |
| RF-26     |     | x   |     | x   | x   |
| RF-27     |     |     |     |     | x   |
| RF-28     | x   | x   |     | x   | x   |
| RNF-01    |     | x   |     | x   |     |
| RNF-02    |     | x   |     | x   | x   |
| RNF-03    | x   | x   |     | x   | x   |
| RNF-04    | x   | x   |     | x   | x   |
| RNF-05    | x   | x   |     | x   | x   |
| RNF-06    |     |     | x   |     |     |
| RNF-07    | x   | x   |     |     | x   |
