---
name: adr
description: Registra uma decisão de arquitetura como ADR em docs/adr/. Use sempre que escolher biblioteca, padrão, formato de dados, infraestrutura ou trocar uma decisão anterior.
argument-hint: '<título da decisão>'
---

# Registrar um ADR

1. Liste `docs/adr/` e use o próximo número com quatro dígitos: `NNNN-titulo-em-kebab-case.md`.
2. Escreva em português, curto, com o modelo abaixo. Alternativas reais, com o motivo de terem sido descartadas.
3. Se a decisão substitui outra, marque a antiga como `Substituído por [NNNN](NNNN-titulo.md)` e cite a antiga na nova. Nunca apague um ADR.
4. Atualize o índice em `docs/adr/README.md`.

```markdown
# NNNN. Título da decisão

- Status: Aceito
- Data: AAAA-MM-DD
- Bolt: N

## Contexto

O problema e as restrições que forçaram a decisão.

## Decisão

O que foi decidido, na voz ativa.

## Alternativas consideradas

- **Alternativa:** por que não.

## Consequências

O que fica mais fácil, o que fica mais difícil e o que precisa ser revisto e quando.
```
