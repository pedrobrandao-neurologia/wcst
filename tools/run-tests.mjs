// Extrai o bloco PURE-CORE do index.html e roda runUnitTests() no Node.
// Uso: node tools/run-tests.mjs [caminho/para/index.html]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const defaultPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
const html = readFileSync(process.argv[2] || defaultPath, 'utf8');
const iStart = html.indexOf('PURE-CORE START');
const iEnd = html.indexOf('PURE-CORE END');
if (iStart < 0 || iEnd < 0) { console.error('Bloco PURE-CORE não encontrado'); process.exit(2); }
// pega do primeiro fechamento de comentário após START até o início do banner END.
const afterStart = html.indexOf('*/', iStart) + 2;
const beforeEnd = html.lastIndexOf('/*', iEnd);
let core = html.slice(afterStart, beforeEnd);
// Remove o placeholder restante, se houver.
core = core.replace(/\/\/ __APP_PLACEHOLDER__/g, '');
const factory = new Function(core + '\n; return { runUnitTests, buildDeck, scoreSession, buildTrials };');
const api = factory();
const res = api.runUnitTests();
let fails = 0;
for (const r of res) { console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.pass ? '' : '  -> ' + r.detail}`); if (!r.pass) fails++; }
console.log(`\n${res.length - fails}/${res.length} testes passaram`);
process.exit(fails ? 1 : 0);
