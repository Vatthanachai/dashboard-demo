<script setup lang="ts">
import { Bar } from 'vue-chartjs'
import type { ChartOptions } from 'chart.js'

interface Props {
  labels:    string[]
  confirmed: number[]
  pending:   number[]
  cancelled: number[]
}
const props = defineProps<Props>()
const { isDark } = useTheme()

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [
    {
      label:           'Confirmed',
      data:             props.confirmed,
      backgroundColor:  'rgba(22,163,74,0.75)',
      borderColor:      '#16a34a',
      borderWidth:      1,
      borderRadius:     3,
    },
    {
      label:           'Pending',
      data:             props.pending,
      backgroundColor:  'rgba(217,119,6,0.75)',
      borderColor:      '#d97706',
      borderWidth:      1,
      borderRadius:     3,
    },
    {
      label:           'Cancelled',
      data:             props.cancelled,
      // In light mode use a slightly different red shade for visibility on white
      backgroundColor:  isDark.value ? 'rgba(244,63,94,0.75)' : 'rgba(220,38,38,0.75)',
      borderColor:      isDark.value ? '#f43f5e' : '#dc2626',
      borderWidth:      1,
      borderRadius:     3,
    },
  ],
}))

const chartOptions = computed<ChartOptions<'bar'>>(() => ({
  responsive:          true,
  maintainAspectRatio: false,
  interaction:         { mode: 'index', intersect: false },
  plugins: {
    legend: {
      position: 'top',
      align:    'end',
      labels: {
        color:           isDark.value ? '#94a3b8' : '#6b7280',
        font:            { size: 11 },
        usePointStyle:   true,
        pointStyleWidth: 8,
        padding:         16,
      },
    },
    tooltip: {
      backgroundColor: isDark.value ? '#1e293b' : '#ffffff',
      borderColor:     isDark.value ? 'rgba(148,163,184,0.15)' : '#e5e7eb',
      borderWidth:     1,
      titleColor:      isDark.value ? '#94a3b8' : '#6b7280',
      bodyColor:       isDark.value ? '#f1f5f9' : '#111827',
      padding:         12,
    },
  },
  scales: {
    x: {
      stacked: true,
      border:  { display: false },
      grid:    { display: false },
      ticks:   { color: isDark.value ? '#64748b' : '#9ca3af', font: { size: 11 } },
    },
    y: {
      stacked: true,
      border:  { display: false },
      grid:    { color: isDark.value ? 'rgba(148,163,184,0.07)' : 'rgba(0,0,0,0.06)' },
      ticks:   { color: isDark.value ? '#64748b' : '#9ca3af', font: { size: 11 } },
    },
  },
}))
</script>

<template>
  <div class="w-full h-full">
    <Bar :data="chartData" :options="chartOptions" />
  </div>
</template>
