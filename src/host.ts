// Unas UI Soft Glass — host entry (application shell, playground).
// An application installs it once: `app.use(createSoftGlass())`.
import './styles'

export {
  createSoftGlass,
  THEME_STORAGE_KEY,
  MOTION_STORAGE_KEY,
  TRANSPARENCY_STORAGE_KEY,
  DENSITY_STORAGE_KEY,
  CONTRAST_STORAGE_KEY,
  MOTION_PROFILE_STORAGE_KEY,
  MOTION_PROFILES,
} from './softglass'
export type {
  SoftGlass,
  SoftGlassOptions,
  ThemeMode,
  PreferenceMode,
  DensityMode,
  ContrastMode,
  MotionProfile,
} from './softglass'
