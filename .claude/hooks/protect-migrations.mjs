// PreToolUse (Edit|Write|MultiEdit): blocks edits to migrations already committed.
// "Committed" stands in for "applied" until Bolt 2 picks the migration tool.
import { spawnSync } from 'node:child_process';
import { block, projectDir, readInput, relativePath } from './lib.mjs';

const input = readInput();
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = projectDir(input);
const rel = relativePath(root, filePath);
if (rel.startsWith('..') || !/(^|\/)migrations\//.test(rel)) process.exit(0);

const tracked = spawnSync('git', ['ls-files', '--error-unmatch', '--', rel], { cwd: root });
if (tracked.status === 0) {
  block(
    `${rel} é uma migração já commitada (tratada como aplicada) e não pode ser editada. Crie uma migração nova com a correção.`,
  );
}
