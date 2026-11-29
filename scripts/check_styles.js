/* Parse every stylesheet and check essential component rules stay outside keyframes. */
const fs = require('node:fs');
const path = require('node:path');
const css = require('css-tree');
const root = path.resolve(__dirname, '..');
const essential = ['.hero-dot-fill', '.visual-cat-rail', '.detail-image-viewport', '.coating-icon'];
const seen = new Set();
for (const name of fs.readdirSync(path.join(root, 'styles')).filter(n => n.endsWith('.css'))) {
  const source = fs.readFileSync(path.join(root, 'styles', name), 'utf8');
  const ast = css.parse(source, {positions:true, onParseError(error) { throw error; }});
  css.walk(ast, {
    visit:'Rule',
    enter(node) {
      if (this.atrule && /keyframes$/i.test(this.atrule.name)) return;
      const selector = css.generate(node.prelude);
      for (const key of essential) if (selector.includes(key)) seen.add(key);
    }
  });
}
for (const key of essential) if (!seen.has(key)) throw new Error('Missing parsed component rule: ' + key);
process.stdout.write('PASS: CSS grammar and essential component rules.\n');
