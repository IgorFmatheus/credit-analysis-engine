// PreToolUse (Bash), scoped to the reviewer subagent in its frontmatter: the reviewer
// may read the diff and history, nothing else. One plain git command per call.
import { block, readInput } from './lib.mjs';

const command = (readInput().tool_input?.command ?? '').trim();

const READ_ONLY = /^git (diff|log|show|status)(\s|$)/;
// Chaining, pipes, redirects and substitution could run anything after the git part.
const SHELL_SYNTAX = /[;&|<>`$\n\\]/;
// --output writes a file; external diff and textconv run configured programs.
const UNSAFE_OPTIONS = /(^|\s)(--output\b|--ext-diff\b|--textconv\b)/;

if (!READ_ONLY.test(command) || SHELL_SYNTAX.test(command) || UNSAFE_OPTIONS.test(command)) {
  block(
    'O reviewer só roda git diff, git log, git show ou git status, um comando por vez, sem pipes, redirecionamentos, --output, --ext-diff ou --textconv. Use Read, Grep e Glob para o resto.',
  );
}
