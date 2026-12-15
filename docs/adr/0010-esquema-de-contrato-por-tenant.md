# 0010. Esquema de contrato por tenant

- Status: Aceito
- Data: 2026-12-15
- Bolt: 1

## Contexto

O tenant pode ser qualquer empresa que analisa crédito antes de fechar um contrato; o primeiro caso foram operadoras de planos de saúde. Além do CPF, cada tenant usa dados diferentes nas regras. As regras precisam de campos com nome e tipo conhecidos para serem avaliadas com segurança. Requisitos RF-05, RF-06 e RF-10 em [`docs/aidlc/inception/requisitos.md`](../aidlc/inception/requisitos.md).

## Decisão

Cada tenant cadastra pela API um esquema com os campos do contrato: nome, tipo e se o campo é obrigatório. O CPF fica fora do esquema, porque todo contrato o tem. A API rejeita na entrada o contrato que não segue o esquema, e as regras só referenciam campos do esquema e campos do bureau. O esquema é parte da configuração versionada do tenant ([ADR 0011](0011-versionamento-da-configuracao-do-tenant.md)).

## Alternativas consideradas

- **Campos fixos no contrato (valor, prazo, produto):** amarra o modelo a um setor e obriga a mudar o sistema a cada tenant novo.
- **JSON livre, sem esquema:** aceita qualquer coisa na entrada, e os erros de dados aparecem só na avaliação das regras, já dentro do worker, em vez de voltarem ao tenant na hora.

## Consequências

- O erro de dados volta para o tenant na resposta do envio, e o worker só recebe contratos válidos.
- O motor de regras pode checar, ao salvar uma regra, se os campos que ela usa existem e têm o tipo certo.
- Ficam para os bolts 2 e 3: os tipos de campo aceitos e o que fazer com um campo fora do esquema.
