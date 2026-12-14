// Copies the standalone token and base sheets next to the bundled stylesheet so consumers can import them
// individually (`@unas-ui/core/tokens.css`, `@unas-ui/core/base.css`).
import { copyFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
copyFileSync(join(root, 'src/styles/tokens.css'), join(root, 'dist/tokens.css'))
copyFileSync(join(root, 'src/styles/base.css'), join(root, 'dist/base.css'))
// The side-effect stylesheet declaration must not reference build-only virtual modules or dev dependencies.
writeFileSync(join(root, 'dist/styles.d.ts'), 'export {};\n')
