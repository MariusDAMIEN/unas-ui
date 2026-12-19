// Consumer smoke test: packs the built library, installs the tarball into a blank project based on
// examples/vite-vue, type-checks it and builds it. Proves the package is usable outside this repository.
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
if (!existsSync(join(root, 'dist/index.js')) || !existsSync(join(root, 'dist/style.css'))) {
  console.error('dist/ is missing: run `npm run build` before the consumer smoke test.')
  process.exit(1)
}

const work = mkdtempSync(join(tmpdir(), 'unas-ui-consumer-'))
const run = (command, args, cwd) => {
  console.log(`$ ${command} ${args.join(' ')}`)
  execFileSync(command, args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, npm_config_cache: join(work, '.npm-cache') },
  })
}

try {
  const packDir = join(work, 'pack')
  mkdirSync(packDir)
  const packOutput = execFileSync('npm', ['pack', '--pack-destination', packDir], {
    cwd: root,
    encoding: 'utf8',
  })
  const tarballName = packOutput.trim().split('\n').pop()
  const tarball = join(packDir, tarballName)
  console.log(`Packed ${tarball}`)

  const consumer = join(work, 'consumer')
  cpSync(join(root, 'examples/vite-vue'), consumer, { recursive: true })
  const pkgPath = join(consumer, 'package.json')
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  pkg.dependencies['@unas-ui/core'] = `file:${tarball}`
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)

  run('npm', ['install', '--no-audit', '--no-fund'], consumer)
  run('npm', ['run', 'type-check'], consumer)
  run('npm', ['run', 'build'], consumer)

  const dist = join(consumer, 'dist')
  const assets = join(dist, 'assets')
  const files = readdirSync(assets)
  const css = files
    .filter((name) => name.endsWith('.css'))
    .map((name) => readFileSync(join(assets, name), 'utf8'))
    .join('\n')
  const js = files
    .filter((name) => name.endsWith('.js'))
    .map((name) => readFileSync(join(assets, name), 'utf8'))
    .join('\n')
  const checks = [
    [css.includes('--ground'), 'bundled CSS contains Unas UI tokens'],
    [css.includes('--p-button'), 'bundled CSS contains the generated PrimeVue theme'],
    [css.includes('Geist Variable'), 'bundled CSS contains self-hosted font faces'],
    [files.some((name) => name.endsWith('.woff2')), 'font files are emitted as assets'],
    [js.includes('SgField') || js.includes('sg-field'), 'component code is bundled'],
    [!js.includes('virtual:unas-primevue'), 'no build-only virtual module leaks into the bundle'],
    [css.includes('.sg-mat--frosted'), 'bundled CSS contains the Unas Glass materials'],
    [css.includes('--spring-gentle'), 'bundled CSS contains the motion spring tokens'],
    [js.includes('sg-line-chart'), 'the charts entry resolves and is bundled'],
    [js.includes('sg-prompt-input'), 'the ai entry resolves and is bundled'],
    [js.includes('sg-aurora'), 'the effects entry resolves and is bundled'],
  ]
  for (const [ok, label] of checks) {
    if (!ok) throw new Error(`Consumer check failed: ${label}`)
    console.log(`ok - ${label}`)
  }
  console.log('Consumer smoke test passed.')
} finally {
  rmSync(work, { recursive: true, force: true })
}
