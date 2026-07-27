const fs = require('fs');
const from = 'node_modules/.cache';
if (fs.existsSync(from)) {
  const to = '_deprecated/.cache_old_' + Date.now();
  fs.mkdirSync('_deprecated', { recursive: true });
  fs.renameSync(from, to);
  console.log('moved ' + from + ' -> ' + to);
} else {
  console.log('no .cache, skip');
}
