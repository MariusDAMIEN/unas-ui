/*
 * Unas Effects — opt-in visual effects (`@unas-ui/core/effects`).
 *
 * Every effect is decorative and individually removable: it pauses off-screen and in hidden tabs, freezes under
 * the static motion profile / reduced motion, follows the light/dark theme and disappears in forced colours and
 * print. Importing this entry does not add cost to applications that only use `@unas-ui/core`.
 */
export { default as SgAurora } from './components/SgAurora.vue'
export { default as SgGlowBorder } from './components/SgGlowBorder.vue'
export { default as SgParticleField } from './components/SgParticleField.vue'
export { default as SgShimmerText } from './components/SgShimmerText.vue'
export { default as SgSpotlight } from './components/SgSpotlight.vue'
export { vTilt, vMagnetic, vGlassLight } from './motion/pointer'
