import {mkdir,readFile,writeFile} from 'node:fs/promises';
const read = name => readFile(new URL(name,import.meta.url),'utf8');
const [html,css,game,art,app] = await Promise.all(['index.html','style.css','game.js','art.js','app.js'].map(read));
const bundle = [game,art,app].map(source=>source.replace(/^import .*;\n/gm,'').replace(/^export /gm,'')).join('\n');
const page = html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+css.replace(/^@import .+\n/m,'')+'\n</style>')
 .replace('<script type="module" src="app.js"></script>',()=>'<script type="module">\n'+bundle+'\n</script>');
const dir = new URL('./dist/',import.meta.url);
await mkdir(dir,{recursive:true});
await writeFile(new URL('index.html',dir),page);
