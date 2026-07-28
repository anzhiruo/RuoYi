const fs = require('fs');
const targets = [
  'src/pages/chatbot',
  'src/pages/list',
  'src/pages/table-list',
  'src/services/ant-design-pro',
  'src/components/RightContent/index.tsx',
  'src/components/RightContent/LangDropdown.tsx',
  'src/components/RightContent/VersionDropdown.tsx',
  'src/components/ArticleListContent',
  'src/components/AvatarList',
  'src/components/StandardFormRow',
  'src/components/TagSelect',
];
targets.forEach((p) => {
  try {
    fs.rmSync(p, { recursive: true, force: true });
    console.log('ok ' + p);
  } catch (e) {
    console.log('fail ' + p + ' ' + e.message);
  }
});
// 自删
try {
  fs.unlinkSync(__filename);
  console.log('self deleted');
} catch (e) {
  console.log('self delete fail ' + e.message);
}
