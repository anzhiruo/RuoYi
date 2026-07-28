/* eslint-disable */
// 临时脚本：将前端项目中硬编码的 RuoYi/ruoyi/若依 替换为 RobbyData/robbydata
// - RuoYi (PascalCase: 类型名/注释/品牌) -> RobbyData
// - ruoyi (lowercase: import 路径/目录名) -> robbydata
// - 若依 (中文品牌) -> RobbyData
const fs = require('fs');
const path = require('path');

const root = 'F:/AICodeStore/RuoYi/front-robby-data';
const targets = ['config', 'mock', 'src'];
const skipDirs = new Set([
  '.umi',
  '.umi-production',
  'node_modules',
  'dist',
  '.git',
  '.workbuddy',
  '__snapshots__' === 'KEEP' ? '' : '__snapshots__', // 占位：快照需要替换，不跳过
]);
// 实际不跳过 __snapshots__，清空该集合里该项
skipDirs.delete('__snapshots__');

const exts = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.json',
  '.css',
  '.less',
  '.snap',
  '.md',
  '.html',
  '.mjs',
  '.cjs',
]);

let changed = 0;
let scanned = 0;
const changedFiles = [];

function walk(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (e) {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue;
      walk(full);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name);
      if (!exts.has(ext)) continue;
      let orig;
      try {
        orig = fs.readFileSync(full, 'utf8');
      } catch (e) {
        continue;
      }
      // 保留 BOM
      const hasBom = orig.charCodeAt(0) === 0xfeff;
      const work = hasBom ? orig.slice(1) : orig;
      let next = work
        .replace(/RuoYi/g, 'RobbyData')
        .replace(/ruoyi/g, 'robbydata')
        .replace(/若依/g, 'RobbyData');
      if (next !== work) {
        fs.writeFileSync(full, (hasBom ? '\uFEFF' : '') + next, 'utf8');
        changed++;
        changedFiles.push(path.relative(root, full));
      }
      scanned++;
    }
  }
}

for (const t of targets) {
  walk(path.join(root, t));
}

// 重命名目录 src/services/ruoyi -> src/services/robbydata
const oldDir = path.join(root, 'src', 'services', 'ruoyi');
const newDir = path.join(root, 'src', 'services', 'robbydata');
let renamed = false;
if (fs.existsSync(oldDir) && !fs.existsSync(newDir)) {
  fs.renameSync(oldDir, newDir);
  renamed = true;
} else if (fs.existsSync(newDir)) {
  renamed = false; // 已存在，跳过
}

console.log('Scanned files:', scanned);
console.log('Changed files:', changed);
changedFiles.forEach((f) => console.log('  -', f));
console.log('Renamed dir src/services/ruoyi -> robbydata:', renamed);
