import fs from 'node:fs';
fs.mkdirSync('dist/admin',{recursive:true});
fs.copyFileSync('dist/index.html','dist/admin/index.html');
fs.copyFileSync('dist/index.html','dist/404.html');
fs.writeFileSync('dist/.nojekyll','');
