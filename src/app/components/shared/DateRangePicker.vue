<script setup lang="ts">
// DateRangePicker.vue
// Dropdown date-range picker with quick-select presets and a custom range input.
// Emits no events — it writes directly to the shared useDateFilter() state,
// so all charts and KPI cards on the page react automatically.

const {
  startDate, endDate, activePreset,
  DATE_PRESETS, rangeLabel, prevRangeLabel,
  filteredCount, applyPreset, applyCustomRange,
} = useDateFilter()

const isOpen = ref(false)

// Local "draft" values for the custom inputs — only committed on Apply
const draftStart = ref(startDate.value)
const draftEnd   = ref(endDate.value)

// Sync drafts whenever the external state changes (e.g. preset click)
watch([startDate, endDate], ([s, e]) => {
  draftStart.value = s
  draftEnd.value   = e
})

// Whether the custom inputs section is expanded
const showCustom = computed(() => activePreset.value === 'custom')

function handlePreset(key: string) {
  applyPreset(key)
  if (key !== 'custom') isOpen.value = false
}

function handleApply() {
  const ok = applyCustomRange(draftStart.value, draftEnd.value)
  if (ok) isOpen.value = false
}

function handleCancel() {
  // Reset drafts to current confirmed range
  draftStart.value = startDate.value
  draftEnd.value   = endDate.value
  isOpen.value = false
}

// Split presets into two logical rows for display
const quickPresets = DATE_PRESETS.filter(p => !['q2-25','q1-25','q4-24','q3-24','custom'].includes(p.key))
const quarterPresets = DATE_PRESETS.filter(p => ['q2-25','q1-25','q4-24','q3-24'].includes(p.key))
</script>

<template>
  <div class="relative">

    <!-- ── Trigger button ──────────────────────────────────────────────── -->
    <button
      :class="[
        'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium',
        'border transition-all duration-150',
        isOpen
          ? 'bg-red-50 border-red-300 text-red-700 dark:bg-sky-500/15 dark:border-sky-500/40 dark:text-sky-300'
          : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700/60 text-gray-700 dark:text-slate-300 hover:border-red-300 dark:hover:border-sky-500/40',
      ]"
      @click="isOpen = !isOpen"
    >
      <!-- Calendar icon -->
      <svg class="w-4 h-4 flex-shrink-0 text-red-500 dark:text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
      </svg>

      <span class="whitespace-nowrap">{{ rangeLabel }}</span>

      <!-- Filtered count badge -->
      <span class="text-xs px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-sky-500/20 text-red-600 dark:text-sky-400 font-semibold tabular-nums">
        {{ filteredCount }}
      </span>

      <!-- Chevron -->
      <svg
        :class="['w-3.5 h-3.5 transition-transform duration-200 text-gray-400 dark:text-slate-500', isOpen ? 'rotate-180' : '']"
        fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
      </svg>
    </button>

    <!-- ── Click-outside overlay ───────────────────────────────────────── -->
    <div v-if="isOpen" class="fixed inset-0 z-30" @click="handleCancel" />

    <!-- ── Dropdown panel ─────────────────────────────────────────────── -->
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 scale-100 translate-y-0"
      leave-to-class="opacity-0 scale-95 -translate-y-1"
    >
      <div
        v-if="isOpen"
        class="absolute right-0 top-full mt-2 z-40 w-80 rounded-xl border shadow-xl overflow-hidden bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700/60"
        style="transform-origin: top right"
      >
        <!-- Panel header -->
        <div class="px-4 pt-4 pb-2">
          <p class="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-slate-500 mb-3">
            Quick Presets
          </p>

          <!-- Row 1: All Time / Year presets -->
          <div class="flex flex-wrap gap-1.5 mb-1.5">
            <button
              v-for="p in quickPresets"
              :key="p.key"
              :class="[
                'px-2.5 py-1 rounded-md text-xs font-medium transition-all',
                activePreset === p.key
                  ? 'bg-red-500 dark:bg-sky-500 text-white shadow-sm'
                  : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-sky-500/15 hover:text-red-700 dark:hover:text-sky-400',
              ]"
              @click="handlePreset(p.key)"
            >{{ p.label }}</button>
          </div>

          <!-- Row 2: Quarters -->
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="p in quarterPresets"
              :key="p.key"
              :class="[
                'px-2.5 py-1 rounded-md text-xs font-medium transition-all',
                activePreset === p.key
                  ? 'bg-red-500 dark:bg-sky-500 text-white shadow-sm'
                  : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-sky-500/15 hover:text-red-700 dark:hover:text-sky-400',
              ]"
              @click="handlePreset(p.key)"
            >{{ p.label }}</button>
          </div>
        </div>

        <!-- Divider -->
        <div class="mx-4 my-3 border-t border-gray-100 dark:border-slate-700/60" />

        <!-- Custom date range -->
        <div class="px-4 pb-4">
          <div class="flex items-center justify-between mb-2">
            <p class="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-slate-500">
              Custom Range
            </p>
            <button
              :class="[
                'text-xs font-medium px-2 py-0.5 rounded transition-colors',
                activePreset === 'custom'
                  ? 'text-red-600 dark:text-sky-400 bg-red-50 dark:bg-sky-500/10'
                  : 'text-gray-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-sky-400',
              ]"
              @click="handlePreset('custom')"
            >Set custom</button>
          </div>

          <!-- Date inputs -->
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs text-gray-400 dark:text-slate-500 mb-1">From</label>
              <input
                v-model="draftStart"
                type="date"
                min="2024-01-01"
                max="2025-06-30"
                :class="[
                  'w-full px-2 py-1.5 text-xs rounded-lg border outline-none transition-colors',
                  'bg-gray-50 dark:bg-slate-700 text-gray-700 dark:text-slate-200',
                  'border-gray-200 dark:border-slate-600 focus:border-red-400 dark:focus:border-sky-500',
                ]"
                @focus="activePreset !== 'custom' && handlePreset('custom')"
              />
            </div>
            <div>
              <label class="block text-xs text-gray-400 dark:text-slate-500 mb-1">To</label>
              <input
                v-model="draftEnd"
                type="date"
                min="2024-01-01"
                max="2025-06-30"
                :class="[
                  'w-full px-2 py-1.5 text-xs rounded-lg border outline-none transition-colors',
                  'bg-gray-50 dark:bg-slate-700 text-gray-700 dark:text-slate-200',
                  'border-gray-200 dark:border-slate-600 focus:border-red-400 dark:focus:border-sky-500',
                ]"
                @focus="activePreset !== 'custom' && handlePreset('custom')"
              />
            </div>
          </div>

          <!-- Validation hint -->
          <p
            v-if="draftStart && draftEnd && draftStart > draftEnd"
            class="mt-1.5 text-xs text-rose-500"
          >Start date must be before end date</p>

          <!-- Apply button -->
          <button
            :disabled="!draftStart || !draftEnd || draftStart > draftEnd"
            :class="[
              'mt-3 w-full py-2 rounded-lg text-xs font-semibold transition-all',
              draftStart && draftEnd && draftStart <= draftEnd
                ? 'bg-red-500 dark:bg-sky-500 text-white hover:bg-red-600 dark:hover:bg-sky-600 shadow-sm'
                : 'bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-slate-500 cursor-not-allowed',
            ]"
            @click="handleApply"
          >Apply Range</button>
        </div>

        <!-- Comparison period info (shown when there's prior-period data) -->
        <div
          v-if="prevRangeLabel"
          class="px-4 py-2.5 border-t border-gray-100 dark:border-slate-700/60 bg-gray-50/80 dark:bg-slate-900/40"
        >
          <p class="text-[11px] text-gray-400 dark:text-slate-500 flex items-center gap-1.5">
            <svg class="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
            Comparing vs. {{ prevRangeLabel }}
          </p>
        </div>
      </div>
    </Transition>
  </div>
</template>
