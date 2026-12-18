// Generates the machine-readable component catalogue and the LLM context files FROM THE SOURCES:
//   metadata/components.json  — every public component: import path, props (type, default, required, doc),
//                               events, slots, exposed members, plus design-system facts (materials, depths,
//                               motion presets/profiles, springs).
//   llms.txt                  — compact index for agents (llmstxt.org format).
//   llms-full.txt             — complete API reference for agents.
//
// Usage: node scripts/generate-metadata.mjs          (write)
//        node scripts/generate-metadata.mjs --check  (fail if the committed files are stale — used in CI)
//
// Props/events/slots come from the TypeScript checker (vue-component-meta), so the catalogue cannot drift from
// the real API. Descriptions come from the JSDoc comments in the components.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createChecker } from 'vue-component-meta'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const check = process.argv.includes('--check')

const ENTRIES = [
  { file: 'src/index.ts', importPath: '@unas-ui/core', module: 'core' },
  { file: 'src/effects.ts', importPath: '@unas-ui/core/effects', module: 'effects' },
  { file: 'src/charts.ts', importPath: '@unas-ui/core/charts', module: 'charts' },
  { file: 'src/ai.ts', importPath: '@unas-ui/core/ai', module: 'ai' },
]

// Components re-exported by a specialised entry are listed under that entry (the canonical import).
const components = new Map()
for (const entry of ENTRIES) {
  const source = readFileSync(join(root, entry.file), 'utf8')
  for (const m of source.matchAll(
    /export \{ default as (Sg\w+) \} from '\.\/components\/(\w+)\.vue'/g,
  )) {
    const [, name, file] = m
    const existing = components.get(name)
    if (!existing || entry.module !== 'core')
      components.set(name, {
        name,
        file: `src/components/${file}.vue`,
        importPath: entry.importPath,
        module: entry.module,
      })
  }
}

const checker = createChecker(join(root, 'tsconfig.json'), {
  forceUseTs: true,
  printer: { newLine: 1 },
  noDeclarations: true,
})

function clean(text) {
  return (text ?? '').replace(/\s+/g, ' ').trim()
}

function header(file) {
  // Leading `//` comment block of <script setup>: the component's own description.
  const src = readFileSync(join(root, file), 'utf8')
  const script = src.slice(src.indexOf('<script'))
  const lines = script.split('\n').slice(1)
  const out = []
  for (const line of lines) {
    const t = line.trim()
    if (t.startsWith('//')) out.push(t.replace(/^\/\/\s?/, ''))
    else break
  }
  return clean(out.join(' '))
}

const catalogue = []
for (const c of [...components.values()].sort((a, b) => a.name.localeCompare(b.name))) {
  const meta = checker.getComponentMeta(join(root, c.file))
  catalogue.push({
    name: c.name,
    module: c.module,
    import: `import { ${c.name} } from '${c.importPath}'`,
    description: header(c.file),
    props: meta.props
      .filter((p) => !p.global)
      .map((p) => ({
        name: p.name,
        type: clean(p.type),
        required: p.required,
        ...(p.default !== undefined ? { default: clean(p.default) } : {}),
        ...(clean(p.description) ? { description: clean(p.description) } : {}),
      }))
      .sort((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name)),
    events: meta.events.map((e) => ({
      name: e.name,
      payload: clean(e.type),
      ...(clean(e.description) ? { description: clean(e.description) } : {}),
    })),
    slots: meta.slots.map((s) => ({ name: s.name, type: clean(s.type) })),
    exposed: meta.exposed
      .filter((x) => !x.name.startsWith('$') && !meta.props.some((p) => p.name === x.name))
      .map((x) => ({ name: x.name, type: clean(x.type) })),
  })
}

const undocumented = catalogue.filter((c) => !c.description).map((c) => c.name)
if (undocumented.length) {
  console.error(`Public components without a description comment: ${undocumented.join(', ')}`)
  process.exit(1)
}

// Design-system facts from the TypeScript sources (Node >= 22.18 strips types natively).
const { GLASS_MATERIALS, GLASS_DEPTHS } = await import(join(root, 'src/glass.ts'))
const { SPRINGS, springEasing } = await import(join(root, 'src/motion/spring.ts'))
const typesSrc = readFileSync(join(root, 'src/types.ts'), 'utf8')
const presets = [
  ...(typesSrc.match(/export type MotionPreset =([^\n]+)/)?.[1] ?? '').matchAll(/'(\w+)'/g),
].map((m) => m[1])

const foundations = {
  materials: GLASS_MATERIALS,
  depths: GLASS_DEPTHS,
  motion: {
    profiles: ['static', 'subtle', 'expressive', 'immersive'],
    presets,
    springs: Object.fromEntries(
      Object.entries(SPRINGS).map(([name, config]) => {
        const e = springEasing(config)
        return [
          name,
          { ...config, durationMs: e.duration, overshoot: e.overshoot, token: `--spring-${name}` },
        ]
      }),
    ),
  },
  entries: Object.fromEntries(ENTRIES.map((e) => [e.module, e.importPath])),
}

const json =
  JSON.stringify(
    {
      $schema: 'https://unas-ui.damien.pw/components.schema.json',
      name: pkg.name,
      version: pkg.version,
      foundations,
      components: catalogue,
    },
    null,
    2,
  ) + '\n'

// ----------------------------------------------------------------------------- llms.txt
const byModule = (module) => catalogue.filter((c) => c.module === module)
const line = (c) =>
  `- ${c.name} (\`${c.import.match(/from '([^']+)'/)[1]}\`): ${c.description.split('. ')[0].replace(/\.$/, '')}.`

const llms = `# Unas UI

> Glass-native Vue 3 design system (${pkg.name}@${pkg.version}). Soft Glass materials, physical motion with
> profiles, dependency-free accessible charts, provider-agnostic AI interface components and a dressed PrimeVue
> catalogue. Build with these components and tokens instead of writing custom CSS.

Setup: \`app.use(createSoftGlass())\` from \`@unas-ui/core/host\` and \`import '@unas-ui/core/style.css'\` once.
Full API: llms-full.txt · Machine catalogue: metadata/components.json · Rules: AGENTS.md

## Core (\`@unas-ui/core\`)
${byModule('core').map(line).join('\n')}

## Charts (\`@unas-ui/core/charts\`)
${byModule('charts').map(line).join('\n')}

## AI (\`@unas-ui/core/ai\`)
${byModule('ai').map(line).join('\n')}

## Effects (\`@unas-ui/core/effects\`, opt-in, decorative)
${byModule('effects').map(line).join('\n')}

## Glass materials
${GLASS_MATERIALS.map((m) => `- ${m.name} (depth ${m.depth}, cost ${m.cost}): ${m.use}`).join('\n')}

## Motion
- Profiles: static · subtle (default) · expressive · immersive — \`softGlass.choices.motionProfile\`; reduced motion always resolves to static.
- Presets for SgPresence / SgStagger / SgReveal / SgAnimatedText: ${presets.join(' · ')}.
- Springs (CSS tokens \`--spring-<name>\` + \`--spring-<name>-duration\`, or \`animate(el, frames, { spring })\`): ${Object.keys(SPRINGS).join(' · ')}.
`

// ----------------------------------------------------------------------------- llms-full.txt
function apiBlock(c) {
  const props = c.props.length
    ? c.props
        .map(
          (p) =>
            `  - ${p.name}${p.required ? ' (required)' : ''}: \`${p.type}\`${p.default !== undefined ? ` = ${p.default}` : ''}${p.description ? ` — ${p.description}` : ''}`,
        )
        .join('\n')
    : '  (none)'
  const events = c.events.length
    ? c.events.map((e) => `  - ${e.name}: \`${e.payload}\``).join('\n')
    : '  (none)'
  const slots = c.slots.length ? c.slots.map((s) => `  - ${s.name}`).join('\n') : '  (none)'
  const exposed = c.exposed.length
    ? `\n- Exposed:\n${c.exposed.map((x) => `  - ${x.name}: \`${x.type}\``).join('\n')}`
    : ''
  return `### ${c.name}\n\n\`${c.import}\`\n\n${c.description}\n\n- Props:\n${props}\n- Events:\n${events}\n- Slots:\n${slots}${exposed}\n`
}

const agents = readFileSync(join(root, 'AGENTS.md'), 'utf8')
const full = `# Unas UI — full reference for agents (${pkg.name}@${pkg.version})

Generated from the sources by scripts/generate-metadata.mjs. Do not edit by hand.

${agents.replace(/^# .*\n/, '')}
## Component API

${catalogue.map(apiBlock).join('\n')}`

// ----------------------------------------------------------------------------- write / check
const outputs = [
  [join(root, 'metadata/components.json'), json],
  [join(root, 'llms.txt'), llms],
  [join(root, 'llms-full.txt'), full],
]

if (check) {
  const stale = outputs.filter(
    ([file, content]) => !existsSync(file) || readFileSync(file, 'utf8') !== content,
  )
  if (stale.length) {
    console.error(
      `Stale generated metadata: ${stale.map(([f]) => f.replace(root + '/', '')).join(', ')}.\nRun: npm run metadata`,
    )
    process.exit(1)
  }
  console.log(`metadata up to date (${catalogue.length} components)`)
} else {
  mkdirSync(join(root, 'metadata'), { recursive: true })
  for (const [file, content] of outputs) writeFileSync(file, content)
  console.log(`wrote metadata for ${catalogue.length} components`)
}
