// Stop hook: refuses to end the turn while typecheck or tests fail.
// Runs only when the working tree has relevant changes, and gives up after
// MAX_ATTEMPTS consecutive blocks so an unfixable error cannot loop forever.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { block, projectDir, readInput } from './lib.mjs';

const MAX_ATTEMPTS = 3;
const RELEVANT = /\.(c|m)?[jt]sx?$|\.json$|\.ya?ml$/;

const input = readInput();
const root = projectDir(input);
const counterFile = path.join(
  os.tmpdir(),
  `claude-stop-verify-${(input.session_id ?? 'default').replace(/[^\w-]/g, '')}.json`,
);

// A fresh stop (not a retry caused by this hook) starts the count over.
if (!input.stop_hook_active) rmSync(counterFile, { force: true });

const status = spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], {
  cwd: root,
  encoding: 'utf8',
});
const changed = (status.stdout ?? '')
  .split('\n')
  .map((line) => line.slice(3).trim().replace(/^"|"$/g, ''))
  .filter((file) => RELEVANT.test(file.split(' -> ').pop() ?? ''));
if (changed.length === 0) process.exit(0);

const run = spawnSync('pnpm typecheck && pnpm test', {
  cwd: root,
  shell: true,
  encoding: 'utf8',
  maxBuffer: 20 * 1024 * 1024,
});
if (run.status === 0) {
  rmSync(counterFile, { force: true });
  process.exit(0);
}

/**
 * @param {string} text
 * @returns {unknown}
 */
function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Attempts saved by previous blocks; a missing or corrupt counter counts as zero. */
function previousAttempts() {
  if (!existsSync(counterFile)) return 0;
  const saved = parseJson(readFileSync(counterFile, 'utf8'));
  return typeof saved === 'object' &&
    saved !== null &&
    'attempts' in saved &&
    typeof saved.attempts === 'number'
    ? saved.attempts
    : 0;
}

const attempts = previousAttempts() + 1;
writeFileSync(counterFile, JSON.stringify({ attempts }));

const tail = `${run.stdout ?? ''}${run.stderr ?? ''}`.trim().split('\n').slice(-60).join('\n');

if (attempts > MAX_ATTEMPTS) {
  rmSync(counterFile, { force: true });
  console.log(
    JSON.stringify({
      systemMessage: `Typecheck ou testes ainda falham após ${MAX_ATTEMPTS} tentativas de correção; encerrando mesmo assim. Rode \`pnpm typecheck && pnpm test\`.`,
    }),
  );
  process.exit(0);
}

block(
  `pnpm typecheck && pnpm test falhou (tentativa ${attempts} de ${MAX_ATTEMPTS}). Corrija antes de encerrar:\n\n${tail}`,
);
