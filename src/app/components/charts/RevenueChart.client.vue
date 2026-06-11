<script setup lang="ts">
import { Line } from 'vue-chartjs'
import type { ChartOptions } from 'chart.js'

interface Props {
  labels: string[]
  data:   number[]
}
const props = defineProps<Props>()
const { isDark } = useTheme()

// Chart colors switch when theme changes
const DARK  = { line: '#0ea5e9', fill: 'rgba(14,165,233,0.08)',  grid: 'rgba(148,163,184,0.07)', tick: '#64748b', tooltip: { bg: '#1e293b', border: 'rgba(148,163,184,0.15)', title: '#94a3b8', body: '#f1f5f9' } }
const LIGHT = { line: '#dc2626', fill: 'rgba(220,38,38,0.06)',   grid: 'rgba(0,0,0,0.06)',       tick: '#9ca3af', tooltip: { bg: '#ffffff', border: '#e5e7eb',                 title: '#6b7280', body: '#111827' } }

const c = computed(() => isDark.value ? DARK : LIGHT)

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [{
    label:                'Revenue (THB)',
    data:                  props.data,
    borderColor:           c.value.line,
    backgroundColor:       c.value.fill,
    pointBackgroundColor:  c.value.line,
    pointBorderColor:      isDark.value ? '#0a0f1e' : '#ffffff',
    pointBorderWidth:      2,
    pointRadius:           4,
    pointHoverRadius:      6,
    borderWidth:           2,
    fill:                  true,
    tension:               0.4,
  }],
}))

const chartOptions = computed<ChartOptions<'line'>>(() => ({
  responsive:          true,
  maintainAspectRatio: false,
  interaction:         { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: c.value.tooltip.bg,
      borderColor:     c.value.tooltip.border,
      borderWidth:     1,
      titleColor:      c.value.tooltip.title,
      bodyColor:       c.value.tooltip.body,
      padding:         12,
      callbacks: { label: ctx => ` ฿${(ctx.raw as number).toLocaleString()}` },
    },
  },
  scales: {
    y: {
      border: { display: false },
      grid:   { color: c.value.grid },
      ticks: {
        color: c.value.tick,
        font:  { size: 11 },
        callback: val => `฿${(Number(val) / 1000).toFixed(0)}K`,
      },
    },
    x: {
      border: { display: false },
      grid:   { display: false },
      ticks:  { color: c.value.tick, font: { size: 11 } },
    },
  },
}))
</script>

<template>
  <div class="w-full h-full">
    <Line :data="chartData" :options="chartOptions" />
  </div>
</template>
