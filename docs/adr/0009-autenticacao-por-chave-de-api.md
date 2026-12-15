# 0009. Autenticação dos tenants por chave de API

- Status: Aceito
- Data: 2026-12-15
- Bolt: 1

## Contexto

O sistema é headless: quem chama a API é o sistema de cada tenant, não uma pessoa. Toda operação precisa de um `tenant_id` confiável, porque nenhuma consulta roda sem ele (RNF-05). A troca de credencial não pode parar a integração do tenant. Requisitos RF-01 a RF-04 em [`docs/aidlc/inception/requisitos.md`](../aidlc/inception/requisitos.md).

## Decisão

- Cada tenant se autentica com uma chave de API, e o `tenant_id` de toda operação vem da chave, nunca do corpo, da query nem dos parâmetros da requisição.
- Cada tenant tem até 2 chaves ativas, para criar a nova, trocá-la no sistema dele e revogar a antiga sem parar o serviço.
- As chaves são guardadas só como hash e aparecem uma única vez, na resposta da criação.
- O tenant cria e revoga as próprias chaves pela API. Uma API administrativa, separada da API dos tenants, cria tenants e cria uma chave nova para um tenant que perdeu todas.

## Alternativas consideradas

- **OAuth 2.0 com client credentials:** padrão de mercado, mas exige um servidor de autorização e emissão de tokens, que pesam mais do que o projeto precisa para integração entre sistemas.
- **`tenant_id` informado na requisição e validado contra a chave:** redundante, e abre espaço para um bug em que o valor da requisição é usado sem validar.
- **Uma única chave por tenant:** rotacionar exigiria trocar a chave e o sistema do tenant ao mesmo tempo, com indisponibilidade no meio.
- **Chave guardada em texto ou cifrada:** um vazamento do banco exporia credenciais utilizáveis.

## Consequências

- Uma chave perdida não pode ser recuperada, só substituída.
- Na API dos tenants, o guard de autenticação passa a ser o único lugar que define o `tenant_id`. Na API administrativa ele vem da rota, com credencial de administrador, e no worker e nos jobs vem do registro persistido. As regras `.claude/rules/api.md` e `database.md` registram isso.
- Ficam para o Bolt 2: o formato da chave, o algoritmo de hash e a autenticação da própria API administrativa.
