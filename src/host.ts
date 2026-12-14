// Unas UI Soft Glass — host entry (application shell, playground). An application installs it once:
// `app.use(createSoftGlass())`. Module interfaces consume the public entry (`index.ts`) and the runtime by
// injection (`useSoftGlass`).
import './styles'

export { createSoftGlass, THEME_STORAGE_KEY, DENSITY_STORAGE_KEY } from './softglass'
export type { SoftGlass, SoftGlassOptions } from './softglass'
