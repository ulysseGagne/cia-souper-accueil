/* Met tout dans une seule page : node tools/jouer/build.mjs
   page.html + ses scripts + la police → jouer/index.html, qui ne demande rien à aucun autre site. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url)), sortie = join(ici, '../../jouer');
const lire = f => readFileSync(join(ici, f), 'utf8');

const scripts = [];
let page = lire('page.html')
  .replace(/<script src="([^"]+)"><\/script>\n?/g, (_, f) => (scripts.push(`/* ${f} */\n${lire(f).trim()}`), ''))
  .replace(/url\((font\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(join(ici, f)).toString('base64')})`)
  .replace('<head>', '<head>\n<!-- Fait par tools/jouer/build.mjs, à partir de tools/jouer/page.html : changer là-bas, pas ici. -->');
if (scripts.some(s => s.includes('</script'))) throw new Error('un script contient </script');
page = page.replace('</body>', () => `<script>\n${scripts.join('\n\n')}\n</script>\n</body>`);

const dehors = page.match(/(src|href)="(?!data:|\.\.\/)[^"]*"|url\((?!data:)[^)]*\)|https?:\/\/[^\s"')]+|@import|fetch\(|XMLHttpRequest|sendBeacon/g);
if (dehors) throw new Error('la page demanderait autre chose : ' + dehors.join(', '));

mkdirSync(sortie, { recursive: true });
writeFileSync(join(sortie, 'index.html'), page);
console.log(`jouer/index.html : ${Math.round(page.length / 1024)} Ko, ${scripts.length} scripts`);
