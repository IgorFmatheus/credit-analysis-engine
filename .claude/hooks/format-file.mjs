// PostToolUse (Edit|Write|MultiEdit): formats the edited file with the project's Prettier,
// respecting .prettierrc.json and .prettierignore. Unknown file types are skipped.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import * as prettier from 'prettier';
import { projectDir, readInput, relativePath } from './lib.mjs';

const input = readInput();
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = projectDir(input);
const abs = path.isAbsolute(filePath) ? filePath : path.join(root, filePath);
// Only files inside the repository: never reformat scratch files or other projects.
if (relativePath(root, abs).startsWith('..')) process.exit(0);

try {
  const info = await prettier.getFileInfo(abs, { ignorePath: path.join(root, '.prettierignore') });
  if (info.ignored || !info.inferredParser) process.exit(0);

  const source = readFileSync(abs, 'utf8');
  const options = (await prettier.resolveConfig(abs)) ?? {};
  const formatted = await prettier.format(source, { ...options, filepath: abs });
  if (formatted !== source) writeFileSync(abs, formatted);
} catch (error) {
  // A syntax error is not this hook's job to report; typecheck and lint will.
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`format-file: ${message}\n`);
}
