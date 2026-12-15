import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/dist/**', '**/coverage/**', '**/cdk.out/**', '**/node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: globals.node,
      parserOptions: {
        // Every linted file belongs to a tsconfig: the packages' own or the root one.
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
    },
  },
  {
    // packages/rules is a pure engine: no framework, cloud SDK or database dependencies.
    files: ['packages/rules/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@nestjs/*', 'aws-cdk-lib', 'aws-cdk-lib/*', '@aws-sdk/*', 'aws-lambda'],
              message: 'packages/rules must not depend on NestJS or AWS.',
            },
            {
              group: [
                'pg',
                'pg-*',
                'postgres',
                'kysely',
                'knex',
                'typeorm',
                '@prisma/*',
                'drizzle-orm',
                'drizzle-orm/*',
              ],
              message: 'packages/rules must not depend on a database.',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
