import fs from 'fs';
import { execSync } from 'child_process';
import path from 'path';

// 1. Temporarily clear appsScriptIndexHtml.ts to prevent recursive bundle ballooning
const targetTsPath = path.resolve('src/data/appsScriptIndexHtml.ts');
fs.writeFileSync(targetTsPath, 'export const APPS_SCRIPT_INDEX_HTML: string = "";\n', 'utf8');

// 2. Build the production single-file bundle with Vite
console.log('Building standalone application bundle...');
execSync('npx vite build', { stdio: 'inherit' });

// 3. Read generated dist/index.html
const distHtmlPath = path.resolve('dist/index.html');
if (!fs.existsSync(distHtmlPath)) {
  console.error('Build error: dist/index.html was not generated.');
  process.exit(1);
}

const html = fs.readFileSync(distHtmlPath, 'utf8');
const sizeKb = (html.length / 1024).toFixed(1);
console.log(`Generated clean standalone HTML: ${sizeKb} KB`);

// 4. Update appsScriptIndexHtml.ts with the production bundle
const tsContent = `// Production standalone Google Apps Script Web App bundle
// Generated: ${new Date().toISOString()} (${sizeKb} KB)
export const APPS_SCRIPT_INDEX_HTML: string = ${JSON.stringify(html)};
`;

fs.writeFileSync(targetTsPath, tsContent, 'utf8');
console.log(`Synced bundle into ${targetTsPath}`);

// 5. Ensure public directory has a copy of Index.html for direct downloads
const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}
fs.writeFileSync(path.resolve(publicDir, 'Index.html'), html, 'utf8');
console.log('Build completed successfully!');
