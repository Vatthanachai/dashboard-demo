// composables/useTheme.ts
// Manages the dark/light theme. State is shared globally via useState.
// Persists the choice to localStorage so it survives page refreshes.

export function useTheme() {
  // useState is shared across all components (SSR-safe singleton)
  const isDark = useState<boolean>('isDark', () => true)

  /** Write the class to <html> and save to localStorage */
  function applyTheme(dark: boolean) {
    if (!process.client) return
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('ota-theme', dark ? 'dark' : 'light')
  }

  /** Toggle between dark ↔ light */
  function toggleTheme() {
    isDark.value = !isDark.value
    applyTheme(isDark.value)
  }

  /**
   * Read saved preference from localStorage and apply it.
   * Call this once in the root layout's onMounted.
   * The anti-FOUC script in nuxt.config already applies the class before
   * hydration — this just syncs the reactive state to match.
   */
  function initTheme() {
    if (!process.client) return
    const saved = localStorage.getItem('ota-theme')
    const dark = saved ? saved === 'dark' : true // default: dark
    isDark.value = dark
    applyTheme(dark)
  }

  return {
    isDark: readonly(isDark),
    toggleTheme,
    initTheme,
  }
}
