# 0011. Versionamento da configuração do tenant

- Status: Aceito
- Data: 2026-12-15
- Bolt: 1

## Contexto

O tenant altera pela API o esquema, as regras, a cadeia de aprovação e o webhook. Uma análise manual pode durar dias, e a decisão de um contrato precisa ser explicável depois, com as regras que valiam quando ele foi analisado. Requisitos RF-09 e RF-12 em [`docs/aidlc/inception/requisitos.md`](../aidlc/inception/requisitos.md).

## Decisão

Cada alteração da configuração cria uma versão nova e imutável. O contrato guarda as versões com que foi analisado e continua usando-as até a decisão final, inclusive a cadeia de aprovação durante a análise manual.

## Alternativas consideradas

- **Configuração editada no lugar:** mais simples, mas um contrato em análise manual mudaria de cadeia no meio do caminho, e uma decisão antiga não poderia mais ser explicada.
- **Histórico de alterações só para auditoria:** guarda o que mudou, mas o contrato ainda leria a configuração atual; reconstruir a versão de uma data exige reaplicar o histórico.

## Consequências

- A decisão de um contrato pode ser refeita e explicada a qualquer momento com a mesma versão das regras.
- Versões antigas nunca são apagadas enquanto houver contrato que aponte para elas, e o volume da configuração cresce com cada alteração.
- Fica para o Bolt 5: se o webhook (URL e segredo) também fica fixado no contrato ou usa sempre a configuração vigente. Fixado, uma troca de URL ou de um segredo vazado não alcança os contratos em análise manual.
- Fica para o Bolt 2: se o versionamento é por parte da configuração (esquema, regras, cadeia, webhook) ou da configuração inteira, e como isso fica no schema do banco.
