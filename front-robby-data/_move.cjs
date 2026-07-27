const fs = require('fs');
const path = require('path');

const dest = '_deprecated';
fs.mkdirSync(dest, { recursive: true });

// 把 src 下演示文件/目录移动到 _deprecated/（扁平命名，避免路径冲突）
const targets = [
  'src/pages/chatbot',
  'src/pages/list',
  'src/pages/table-list',
  'src/services/ant-design-pro',
  'src/components/RightContent/index.tsx',
  'src/components/RightContent/LangDropdown.tsx',
  'src/components/RightContent/VersionDropdown.tsx',
  'src/components/RightContent/style.ts',
  'src/components/ArticleListContent',
  'src/components/AvatarList',
  'src/components/StandardFormRow',
  'src/components/TagSelect',
  '_cleanup.cjs',
];

targets.forEach((t) => {
  if (!fs.existsSync(t)) {
    console.log('skip(not exist) ' + t);
    return;
  }
  const flatName = t.replace(/[\\/]/g, '__');
  const destPath = path.join(dest, flatName);
  try {
    fs.renameSync(t, destPath);
    console.log('moved ' + t + ' -> ' + destPath);
  } catch (e) {
    console.log('fail ' + t + ' ' + e.message);
  }
});
