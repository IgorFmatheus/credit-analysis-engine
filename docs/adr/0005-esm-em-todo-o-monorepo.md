# 0005. ESM em todo o monorepo

- Status: Aceito
- Data: 2026-12-14
- Bolt: 0 (correções da revisão)

## Contexto

No Bolt 0, `apps/api` ficou em CommonJS, que é a convenção do NestJS, e os demais pacotes em ESM. Isso deu duas regras de import no mesmo repositório (relativo sem extensão na API e com `.js` no resto) e duas formas de consumir `packages/rules`.

## Decisão

Todo pacote é `"type": "module"`, compilado com `module` e `moduleResolution` `NodeNext`, e imports relativos terminam em `.js`. A API NestJS também, porque o Node importa os pacotes CommonJS do Nest a partir de ESM sem adaptação.

## Alternativas consideradas

- **Manter a API em CommonJS:** segue o padrão do Nest e o Jest sem ESM experimental, mas mantém dois padrões de módulo.
- **CommonJS em todo o monorepo:** vai contra a direção do ecossistema, e o CDK e o Vitest já estão em ESM.

## Consequências

- Uma única regra de import, tanto para o código quanto para quem lê e revisa.
- O Jest da API depende de `--experimental-vm-modules` ([0004](0004-jest-na-api.md)).
- Com `emitDecoratorMetadata` em ESM, classes usadas na injeção por construtor precisam de `import` comum, não `import type`, e importações circulares entre providers aparecem como `undefined` em tempo de carga. Use `forwardRef` quando houver ciclo.
