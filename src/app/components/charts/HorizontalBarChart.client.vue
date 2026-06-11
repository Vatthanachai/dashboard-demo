<script setup lang="ts">
import { Bar } from 'vue-chartjs'
import type { ChartOptions } from 'chart.js'

interface Props {
  labels:       string[]
  data:         number[]
  color?:       string
  valuePrefix?: string
  valueSuffix?: string
}
const props = withDefaults(defineProps<Props>(), {
  color:        '#0ea5e9',
  valuePrefix:  '',
  valueSuffix:  '',
})
const { isDark } = useTheme()

// In light mode the primary bar colour shifts to red
const barColor = computed(() =>
  isDark.value ? props.color : (props.color === '#0ea5e9' ? '#dc2626' : props.color),
)

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [{
    data:            props.data,
    backgroundColor: barColor.value + (isDark.value ? 'bb' : 'cc'),
    borderColor:     barColor.value,
    borderWidth:     1,
    borderRadius:    4,
  }],
}))

const chartOptions = computed<ChartOptions<'bar'>>(() => ({
  indexAxis:           'y',
  responsive:          true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: isDark.value ? '#1e293b' : '#ffffff',
      borderColor:     isDark.value ? 'rgba(148,163,184,0.15)' : '#e5e7eb',
      borderWidth:     1,
      titleColor:      isDark.value ? '#94a3b8' : '#6b7280',
      bodyColor:       isDark.value ? '#f1f5f9' : '#111827',
      padding:         10,
      callbacks: {
        label: ctx => {
          const val = ctx.raw as number
          const fmt = val >= 1000
            ? `${props.valuePrefix}${(val / 1000).toFixed(0)}K`
            : `${props.valuePrefix}${val}${props.valueSuffix}`
          return ` ${fmt}`
        },
      },
    },
  },
  scales: {
    x: {
      border: { display: false },
      grid:   { color: isDark.value ? 'rgba(148,163,184,0.07)' : 'rgba(0,0,0,0.06)' },
      ticks: {
        color: isDark.value ? '#64748b' : '#9ca3af',
        font:  { size: 10 },
        callback: val => {
          const n = Number(val)
          if (props.valueSuffix === '%') return `${n}%`
          return n >= 1000 ? `฿${(n / 1000).toFixed(0)}K` : `${n}`
        },
      },
    },
    y: {
      border: { display: false },
      grid:   { display: false },
      ticks:  { color: isDark.value ? '#94a3b8' : '#6b7280', font: { size: 11 } },
    },
  },
}))
</script>

<template>
  <div class="w-full h-full">
    <Bar :data="chartData" :options="chartOptions" />
  </div>
</template>
