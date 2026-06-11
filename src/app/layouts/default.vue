<script setup lang="ts">
const route = useRoute()
const { isDark, toggleTheme, initTheme } = useTheme()

// ── Sidebar state ──────────────────────────────────────────────────────────
const sidebarOpen = ref(true)

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
  if (process.client) {
    localStorage.setItem('ota-sidebar', sidebarOpen.value ? 'open' : 'closed')
  }
}

onMounted(() => {
  initTheme()
  // Restore sidebar preference
  const saved = localStorage.getItem('ota-sidebar')
  if (saved !== null) sidebarOpen.value = saved === 'open'
})

// ── Navigation links ───────────────────────────────────────────────────────
const navLinks = [
  {
    to:    '/',
    label: 'Dashboard',
    icon:  'M3 3h7v7H3V3zm0 11h7v7H3v-7zm11-11h7v7h-7V3zm0 11h7v7h-7v-7z',
  },
  {
    to:    '/ota-performance',
    label: 'OTA Performance',
    icon:  'M4 20V8m4 12V4m4 16v-8m4 8V2',
  },
  {
    to:    '/bookings',
    label: 'Booking List',
    icon:  'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  },
]

function isActive(to: string) {
  return to === '/' ? route.path === '/' : route.path.startsWith(to)
}

// ── Breadcrumbs ─────────────────────────────────────────────────────────────
// Auto-build from current route. Root = Home, subpages append one more crumb.
const breadcrumbs = computed(() => {
  const home = { label: 'Home', to: '/' }
  if (route.path === '/') {
    return [{ label: 'Dashboard', to: '/' }]
  }
  const current = navLinks.find(l => l.to !== '/' && route.path.startsWith(l.to))
  return current ? [home, { label: current.label, to: current.to }] : [home]
})

// Page title = last breadcrumb
const pageTitle = computed(() => breadcrumbs.value[breadcrumbs.value.length - 1]?.label ?? '')
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-gray-50 dark:bg-navy-900 font-sans transition-colors duration-200">

    <!-- ══ SIDEBAR ═══════════════════════════════════════════════════════════ -->
    <!--
      Width transitions between w-60 (open) and w-16 (collapsed).
      Text labels use max-w + opacity so they fade out smoothly.
    -->
    <aside
      :class="[
        'relative flex-shrink-0 flex flex-col bg-white dark:bg-navy-800',
        'border-r border-gray-200 dark:border-slate-700/40',
        'transition-[width] duration-300 ease-in-out overflow-hidden',
        sidebarOpen ? 'w-60' : 'w-16',
      ]"
    >
      <!-- Brand / Logo area -->
      <div
        :class="[
          'flex items-center border-b border-gray-200 dark:border-slate-700/40',
          'transition-all duration-300',
          sidebarOpen ? 'px-5 py-5 gap-3' : 'px-0 py-5 justify-center',
        ]"
      >
        <!-- Logo mark (always visible) -->
        <div class="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-red-700 dark:from-sky-500 dark:to-blue-700 flex items-center justify-center shadow-lg shadow-red-500/25 dark:shadow-sky-500/25">
          <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>

        <!-- Brand text (hidden when collapsed) -->
        <div
          :class="[
            'overflow-hidden transition-all duration-300 whitespace-nowrap',
            sidebarOpen ? 'max-w-xs opacity-100' : 'max-w-0 opacity-0',
          ]"
        >
          <p class="text-gray-900 dark:text-slate-100 font-bold text-sm leading-tight">OTA Dashboard</p>
          <p class="text-gray-400 dark:text-slate-500 text-xs">Booking Analytics</p>
        </div>
      </div>

      <!-- Nav links -->
      <nav class="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto overflow-x-hidden">
        <!-- Section label (only in open mode) -->
        <p
          :class="[
            'px-2 mb-2 text-[10px] font-semibold uppercase tracking-widest transition-all duration-300 overflow-hidden whitespace-nowrap',
            'text-gray-300 dark:text-slate-600',
            sidebarOpen ? 'max-h-6 opacity-100' : 'max-h-0 opacity-0',
          ]"
        >Menu</p>

        <NuxtLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          :title="!sidebarOpen ? link.label : undefined"
          :class="[
            'flex items-center rounded-lg text-sm font-medium transition-all duration-150 group',
            sidebarOpen ? 'gap-3 px-3 py-2.5' : 'justify-center px-0 py-2.5',
            isActive(link.to)
              ? 'bg-red-50 text-red-700 dark:bg-sky-500/15 dark:text-sky-400'
              : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 hover:bg-gray-100 dark:hover:text-slate-100 dark:hover:bg-slate-700/50',
          ]"
        >
          <!-- Icon (always visible) -->
          <svg class="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75">
            <path stroke-linecap="round" stroke-linejoin="round" :d="link.icon" />
          </svg>

          <!-- Label (hidden when collapsed) -->
          <span
            :class="[
              'overflow-hidden transition-all duration-300 whitespace-nowrap flex-1',
              sidebarOpen ? 'max-w-xs opacity-100' : 'max-w-0 opacity-0',
            ]"
          >{{ link.label }}</span>

          <!-- Active dot (open mode only) -->
          <span
            v-if="isActive(link.to) && sidebarOpen"
            class="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-red-500 dark:bg-sky-400"
          />
        </NuxtLink>
      </nav>

      <!-- Demo badge (full badge in open, dot in collapsed) -->
      <div class="px-2 py-4 border-t border-gray-200 dark:border-slate-700/40">
        <div
          :class="[
            'flex items-center rounded-lg transition-all duration-300 overflow-hidden',
            'bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20',
            sidebarOpen ? 'gap-2 px-3 py-2' : 'justify-center px-0 py-2',
          ]"
        >
          <span class="flex-shrink-0 w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse" />
          <span
            :class="[
              'overflow-hidden transition-all duration-300 whitespace-nowrap text-amber-700 dark:text-amber-400 text-xs font-medium',
              sidebarOpen ? 'max-w-xs opacity-100' : 'max-w-0 opacity-0',
            ]"
          >Demo · 200 Bookings</span>
        </div>
      </div>
    </aside>

    <!-- ══ MAIN CONTENT ═══════════════════════════════════════════════════════ -->
    <div class="flex-1 flex flex-col overflow-hidden min-w-0">

      <!-- ── Top Navbar ──────────────────────────────────────────────────── -->
      <header class="flex-shrink-0 h-14 flex items-center gap-3 px-4 border-b border-gray-200 dark:border-slate-700/40 bg-white/90 dark:bg-navy-900/90 backdrop-blur-sm transition-colors duration-200">

        <!-- Sidebar toggle button -->
        <button
          :title="sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'"
          class="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700/60 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          @click="toggleSidebar"
        >
          <!-- Animate between hamburger and close-panel icon -->
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <!-- Divider -->
        <div class="w-px h-5 bg-gray-200 dark:bg-slate-700 flex-shrink-0" />

        <!-- ── Breadcrumbs ──────────────────────────────────────────────── -->
        <nav class="flex items-center gap-1.5 text-sm min-w-0 flex-1" aria-label="Breadcrumb">
          <template v-for="(crumb, i) in breadcrumbs" :key="crumb.to">

            <!-- Separator (not shown before first item) -->
            <svg
              v-if="i > 0"
              class="w-3.5 h-3.5 text-gray-300 dark:text-slate-600 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>

            <!-- Home crumb: icon + label -->
            <NuxtLink
              v-if="i === 0 && breadcrumbs.length > 1"
              :to="crumb.to"
              class="flex items-center gap-1.5 text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300 transition-colors flex-shrink-0"
            >
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span class="hidden sm:inline">{{ crumb.label }}</span>
            </NuxtLink>

            <!-- Current page (last crumb): bold, no link -->
            <span
              v-else-if="i === breadcrumbs.length - 1"
              class="font-semibold text-gray-800 dark:text-slate-100 truncate"
            >{{ crumb.label }}</span>

            <!-- Middle crumb (if any): muted link -->
            <NuxtLink
              v-else
              :to="crumb.to"
              class="text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300 transition-colors truncate"
            >{{ crumb.label }}</NuxtLink>

          </template>

          <!-- Current page subtitle badge -->
          <span class="ml-2 hidden md:inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-red-50 dark:bg-sky-500/10 text-red-600 dark:text-sky-400 border border-red-100 dark:border-sky-500/20 flex-shrink-0">
            <span class="w-1.5 h-1.5 rounded-full bg-red-400 dark:bg-sky-400" />
            Live Data
          </span>
        </nav>

        <!-- ── Right-side controls ─────────────────────────────────────── -->
        <div class="flex items-center gap-2.5 flex-shrink-0">

          <!-- Date range -->
          <span class="text-gray-400 dark:text-slate-500 text-xs hidden lg:block">Jan 2024 – Jun 2025</span>
          <div class="w-px h-4 bg-gray-200 dark:bg-slate-700 hidden lg:block" />

          <!-- Theme toggle -->
          <button
            :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
            :class="[
              'relative w-14 h-7 rounded-full border transition-all duration-300 flex items-center px-0.5',
              isDark ? 'bg-slate-700 border-slate-600 justify-end' : 'bg-red-100 border-red-200 justify-start',
            ]"
            @click="toggleTheme"
          >
            <span class="absolute left-1.5 text-[11px]">🌙</span>
            <span class="absolute right-1.5 text-[11px]">☀️</span>
            <span :class="['relative z-10 w-5 h-5 rounded-full shadow transition-colors duration-300', isDark ? 'bg-slate-200' : 'bg-red-600']" />
          </button>

          <div class="w-px h-4 bg-gray-200 dark:bg-slate-700" />

          <!-- User avatar -->
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 rounded-full bg-gradient-to-br from-red-500 to-red-700 dark:from-sky-500 dark:to-violet-600 flex items-center justify-center text-white text-xs font-bold">M</div>
            <span class="text-gray-700 dark:text-slate-300 font-medium text-sm hidden md:block">Manager</span>
          </div>
        </div>
      </header>

      <!-- Scrollable page content -->
      <main class="flex-1 overflow-y-auto">
        <slot />
      </main>
    </div>

  </div>
</template>
