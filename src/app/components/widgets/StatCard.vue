<script setup lang="ts">
// StatCard.vue — KPI widget with full dark/light theme support.
// Light theme: white card, vibrant solid accent colours.
// Dark theme: translucent dark card, muted glow accent colours.

type CardColor = 'sky' | 'emerald' | 'amber' | 'rose' | 'violet'

interface Props {
  title:    string
  value:    string
  subtitle?: string
  color?:   CardColor
  trend?:   number
  iconPath: string
}

const props = withDefaults(defineProps<Props>(), { color: 'sky' })
const { isDark } = useTheme()

// Color map: light values (white bg) vs dark values (navy bg)
// Note: 'sky' uses RED in light mode — the brand accent for the light theme
const colorVariants: Record<CardColor, {
  light: { icon: string; accent: string; border: string }
  dark:  { icon: string; accent: string; border: string }
}> = {
  sky: {
    light: { icon: 'bg-red-50 text-red-600',        accent: 'text-red-700',     border: 'border-red-200' },
    dark:  { icon: 'bg-sky-500/20 text-sky-400',     accent: 'text-sky-300',     border: 'border-sky-500/20' },
  },
  emerald: {
    light: { icon: 'bg-emerald-50 text-emerald-600', accent: 'text-emerald-700', border: 'border-emerald-200' },
    dark:  { icon: 'bg-emerald-500/20 text-emerald-400', accent: 'text-emerald-300', border: 'border-emerald-500/20' },
  },
  amber: {
    light: { icon: 'bg-amber-50 text-amber-600',    accent: 'text-amber-700',   border: 'border-amber-200' },
    dark:  { icon: 'bg-amber-500/20 text-amber-400', accent: 'text-amber-300',   border: 'border-amber-500/20' },
  },
  rose: {
    light: { icon: 'bg-rose-50 text-rose-600',      accent: 'text-rose-700',    border: 'border-rose-200' },
    dark:  { icon: 'bg-rose-500/20 text-rose-400',   accent: 'text-rose-300',    border: 'border-rose-500/20' },
  },
  violet: {
    light: { icon: 'bg-violet-50 text-violet-600',  accent: 'text-violet-700',  border: 'border-violet-200' },
    dark:  { icon: 'bg-violet-500/20 text-violet-400', accent: 'text-violet-300', border: 'border-violet-500/20' },
  },
}

const colors = computed(() => {
  const v = colorVariants[props.color]
  return isDark.value ? v.dark : v.light
})
</script>

<template>
  <div
    :class="[
      'relative overflow-hidden rounded-xl border p-5 transition-all duration-200',
      'bg-white dark:bg-slate-800/60',
      'hover:shadow-lg',
      colors.border,
    ]"
  >
    <div class="relative flex items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-gray-500 dark:text-slate-400 text-sm font-medium truncate">{{ title }}</p>
        <p :class="['mt-1 text-2xl font-bold tracking-tight', colors.accent]">{{ value }}</p>
        <p v-if="subtitle" class="mt-0.5 text-gray-400 dark:text-slate-500 text-xs">{{ subtitle }}</p>
      </div>

      <div :class="['flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center', colors.icon]">
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75">
          <path stroke-linecap="round" stroke-linejoin="round" :d="iconPath" />
        </svg>
      </div>
    </div>

    <div v-if="trend !== undefined" class="mt-4 flex items-center gap-1.5 text-xs">
      <span :class="trend >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">
        {{ trend >= 0 ? '↑' : '↓' }} {{ Math.abs(trend).toFixed(1) }}%
      </span>
      <span class="text-gray-400 dark:text-slate-600">vs last month</span>
    </div>
  </div>
</template>
