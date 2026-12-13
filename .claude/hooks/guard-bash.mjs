// PreToolUse (Bash): blocks CDK commands that touch AWS and shell access to secret files.
// A hook catches every form (npx, pnpm, --filter) that prefix-based permission rules would miss.
import { block, readInput } from './lib.mjs';

const command = readInput().tool_input?.command ?? '';

if (/\bcdk\b[\s\S]*?\b(deploy|destroy|bootstrap)\b/.test(command)) {
  block(
    'Comandos cdk deploy/destroy/bootstrap exigem aprovação explícita do usuário. Mostre o plano e o custo estimado e peça para ele rodar o comando.',
  );
}

// .env, .env.local, .env.production... but not .env.example
const SECRET_ENV = /(^|[\s'"/\\=<>:])\.env(\.(?!example\b)[\w.-]+)?(?=$|[\s'";|&)<>])/;
const SECRET_FILES = /\.(pem|key)\b|\.aws\/(credentials|config)\b/;
if (SECRET_ENV.test(command) || SECRET_FILES.test(command)) {
  block(
    'O comando referencia um arquivo de credenciais (.env, .pem, .key ou ~/.aws). Use .env.example ou peça ao usuário.',
  );
}
