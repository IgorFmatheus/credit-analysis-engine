// Shared helpers for Claude Code hooks. Hooks get a JSON payload on stdin;
// exit code 2 blocks the action and feeds stderr back to Claude.
import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * The fields of the hook payload these hooks read.
 * @typedef {object} HookInput
 * @property {string} [cwd]
 * @property {string} [session_id]
 * @property {boolean} [stop_hook_active]
 * @property {string} [agent_type]
 * @property {{ file_path?: string, command?: string }} [tool_input]
 */

/** @returns {HookInput} */
export function readInput() {
  const raw = readFileSync(0, 'utf8');
  return raw.trim() ? /** @type {HookInput} */ (JSON.parse(raw)) : {};
}

/** @param {HookInput} input */
export function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
}

/**
 * Path relative to the project, with forward slashes.
 * @param {string} root
 * @param {string} filePath
 */
export function relativePath(root, filePath) {
  const abs = path.isAbsolute(filePath) ? filePath : path.join(root, filePath);
  return path.relative(root, abs).split(path.sep).join('/');
}

/** @param {string} message */
export function block(message) {
  process.stderr.write(message.endsWith('\n') ? message : `${message}\n`);
  process.exit(2);
}
