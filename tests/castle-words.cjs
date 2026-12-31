// castle-words.cjs file…: reads scripts with the parser inside Node and prints, as JSON,
//   words: [file, line, [every wording]] for each piece of Japanese a script can put together; \u0001 stands where something is filled in
//   stray: "${" inside plain quotes (it would be shown as it is), and "//" notes that swallow the code after them on the same line
const { Parser } = require('internal/deps/acorn/acorn/dist/acorn'), fs = require('fs'), JA = /[\u3040-\u30ff\u3400-\u9fff]/, HOLE = '\u0001', words = [], stray = [];
const cross = (A, B) => { const L = []; for (const a of A) for (const b of B) { if (L.length > 95) return L; L.push(a + b); } return L; };
const wordings = n => { switch (n && n.type) {
  case 'Literal': return [typeof n.value === 'string' ? n.value : typeof n.value === 'number' ? String(n.value) : HOLE];
  case 'TemplateLiteral': { let L = [n.quasis[0].value.cooked]; n.expressions.forEach((e, i) => { L = cross(cross(L, wordings(e)), [n.quasis[i + 1].value.cooked]); }); return L; }
  case 'BinaryExpression': return n.operator === '+' ? cross(wordings(n.left), wordings(n.right)) : [HOLE];
  case 'ConditionalExpression': return [...wordings(n.consequent), ...wordings(n.alternate)].slice(0, 24);
  case 'LogicalExpression': return [...wordings(n.left), ...wordings(n.right)].slice(0, 24);
  case 'ParenthesizedExpression': return wordings(n.expression);
  default: return [HOLE]; } };
const code = t => { try { Parser.parse(t, { ecmaVersion: 'latest', sourceType: 'module', allowReturnOutsideFunction: true }); return /[;{}()=]/.test(t); } catch { return false; } };
for (const f of process.argv.slice(2)) {
  const src = fs.readFileSync(f, 'utf8'), name = f.split('/').pop(), module = /^\s*(import|export) /m.test(src);
  const tree = Parser.parse(src, { ecmaVersion: 'latest', sourceType: module ? 'module' : 'script', locations: true, onComment(block, text, start, end, at) { const before = src.slice(src.lastIndexOf('\n', start - 1) + 1, start); if (!block && before.trim() && code(text)) stray.push(`${name}:${at.line} // ${text.trim().slice(0, 60)}`); } });
  const walk = (n, inside) => {
    if (Array.isArray(n)) return n.forEach(q => walk(q, false)); if (!n || typeof n !== 'object' || !n.type) return;
    if (n.type === 'Literal' && typeof n.value === 'string' && n.value.includes('${')) stray.push(`${name}:${n.loc.start.line} ${n.raw.slice(0, 60)}`);
    const text = n.type === 'Literal' && typeof n.value === 'string' || n.type === 'TemplateLiteral' || n.type === 'BinaryExpression' && n.operator === '+';
    if (text && !inside) { const L = [...new Set(wordings(n))].filter(t => JA.test(t)); if (L.length) words.push([name, n.loc.start.line, L]); }
    for (const k in n) { const v = n[k]; if (k === 'loc' || !v || typeof v !== 'object') continue; const part = (text || inside) && (n.type === 'TemplateLiteral' && k === 'expressions' || n.type === 'BinaryExpression' && n.operator === '+' || inside && /^(Conditional|Logical)Expression$/.test(n.type) && k !== 'test'); if (Array.isArray(v)) v.forEach(q => walk(q, part)); else walk(v, part); }
  };
  walk(tree, false);
}
fs.writeFileSync(1, JSON.stringify({ words, stray }));
