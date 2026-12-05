#!/usr/bin/env node
/**
 * 断言 npm 发布产物（tarball）清单符合预期。
 *
 * 这道守卫补的是「`files` 字段改了但没验证」这一盲区：`npm run verify` 只看源码
 * 与测试，不会发现发布包里少了 `client.js`、或多带了 `src/` 源码。发布前跑一次，
 * CI 也跑一次。
 *
 * 用法：`node scripts/assert-package.mjs`（等价于 `npm run verify:pack`）。
 */
import { execFileSync } from 'node:child_process'

/** tarball 里必须出现的路径，相对包根。缺任意一个 → 安装后立即无法使用。 */
const REQUIRED = [
  'package.json',
  'index.js',
  'client.js',
  'cordis.patch.yml',
  'locale/en.json',
  'locale/zh.json',
  'icon.svg',
  'README.md',
  'README.zh.md',
  'LICENSE',
]

/** tarball 里绝不能出现的路径前缀：源码、测试、工具链、发布工作痕迹。 */
const FORBIDDEN_PREFIXES = [
  'src/',
  'tests/',
  'scripts/',
  'distribution/',
  'node_modules/',
  '.github/',
  'node_modules',
]

// `--ignore-scripts`：pack 默认会触发 prepare（esbuild 构建），构建日志会混进
// stdout 让 JSON 解析失败。产物在调用本脚本前已经构建好（CI 的 `npm ci` / 本地
// `npm run verify`），这里只需要清单，不需要再构建一次。
const raw = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
  encoding: 'utf8',
})
// 容错：万一 stdout 前面仍有噪声，取最后一个 JSON 数组起点。
const jsonStart = raw.lastIndexOf('\n[')
const [pack] = JSON.parse(jsonStart >= 0 ? raw.slice(jsonStart + 1) : raw)
const paths = pack.files.map((file) => file.path)

const missing = REQUIRED.filter((required) => !paths.includes(required))
const leaked = paths.filter((path) => FORBIDDEN_PREFIXES.some((prefix) => path.startsWith(prefix)))

if (missing.length > 0 || leaked.length > 0) {
  console.error('❌ 发布产物不符合预期')
  if (missing.length > 0) console.error(`  缺少必需文件：${missing.join(', ')}`)
  if (leaked.length > 0) console.error(`  泄漏了不应发布的文件：${leaked.join(', ')}`)
  process.exit(1)
}

console.log(`✅ 发布产物符合预期：${paths.length} 个文件，体积 ${pack.size} 字节`)
