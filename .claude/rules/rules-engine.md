---
paths:
  - 'packages/rules/**'
---

# packages/rules (motor de regras puro)

- Só TypeScript puro: nada de NestJS, AWS, banco, rede, sistema de arquivos ou relógio global. O ESLint bloqueia os imports; o resto é disciplina.
- Funções puras e determinísticas: mesma regra e mesma entrada dão a mesma decisão. Data de referência e dados externos entram por parâmetro.
- Regras de cliente são dados interpretados. Nunca `eval`, `new Function`, `vm` ou template de string executável.
- Cada operador tem testes próprios, incluindo os casos de borda e de tipo errado.
