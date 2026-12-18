/*
 * SSR-safe platform & keyboard shortcut normalizer.
 * Avoids SSR hydration mismatches by defaulting to cross-platform labels during SSR and updating after mount.
 */
import { computed, onMounted, ref } from 'vue'

export function detectApplePlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  const uaData = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData
  const platform = uaData?.platform ?? navigator.platform ?? ''
  return /Mac|iPhone|iPad|iPod/i.test(platform)
}

export function parseShortcutTokens(keys: string | readonly string[]): string[] {
  if (Array.isArray(keys)) return keys.map((k) => String(k).trim()).filter(Boolean)
  const raw = String(keys).trim()
  if (!raw) return []
  // Preserve explicit `+` key when written at end like `mod++` or `plus`.
  const normalized = raw.replace(/\+\+$/u, '+plus')
  return normalized
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => (part.toLowerCase() === 'plus' ? '+' : part))
}

export function formatShortcutToken(
  token: string,
  apple: boolean,
): { symbol: string; spoken?: 'mod' } {
  const lower = token.toLowerCase()
  if (lower === 'mod') return { symbol: apple ? '⌘' : 'Ctrl', spoken: 'mod' }
  if (lower === 'shift') return { symbol: apple ? '⇧' : 'Shift' }
  if (lower === 'alt' || lower === 'option') return { symbol: apple ? '⌥' : 'Alt' }
  if (lower === 'ctrl' || lower === 'control') return { symbol: apple ? '⌃' : 'Ctrl' }
  if (lower === 'enter' || lower === 'return') return { symbol: '↵' }
  if (lower === 'esc' || lower === 'escape') return { symbol: 'Esc' }
  if (lower === 'backspace' || lower === 'delete') return { symbol: apple ? '⌫' : 'Del' }
  if (lower === 'up' || lower === 'arrowup') return { symbol: '↑' }
  if (lower === 'down' || lower === 'arrowdown') return { symbol: '↓' }
  if (lower === 'left' || lower === 'arrowleft') return { symbol: '←' }
  if (lower === 'right' || lower === 'arrowright') return { symbol: '→' }
  if (lower === 'space') return { symbol: 'Space' }
  return { symbol: token.length === 1 ? token.toUpperCase() : token }
}

export function usePlatform() {
  // In pure client rendering (jsdom / SPA), detect immediately on mount; initialize false for SSR safety,
  // then sync in onMounted so SSR server HTML and initial client hydration agree.
  const isApple = ref(typeof window !== 'undefined' && detectApplePlatform())
  onMounted(() => {
    isApple.value = detectApplePlatform()
  })
  return { isApple: computed(() => isApple.value) }
}
