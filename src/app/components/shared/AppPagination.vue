<script setup lang="ts">
interface Props {
  currentPage: number
  totalPages:  number
  pageNumbers: (number | '...')[]
}
const props  = defineProps<Props>()
const emit   = defineEmits<{ (e: 'page-change', page: number): void }>()

function go(page: number | '...') {
  if (typeof page === 'number') emit('page-change', page)
}
</script>

<template>
  <div class="flex items-center justify-between gap-4 text-sm">
    <p class="text-gray-400 dark:text-slate-500 text-xs">
      Page {{ currentPage }} of {{ totalPages }}
    </p>

    <div class="flex items-center gap-1">
      <!-- Previous -->
      <button
        :disabled="currentPage <= 1"
        :class="[
          'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
          currentPage <= 1
            ? 'text-gray-300 dark:text-slate-700 cursor-not-allowed'
            : 'text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100',
        ]"
        @click="emit('page-change', currentPage - 1)"
      >‹</button>

      <!-- Page numbers -->
      <button
        v-for="(page, i) in pageNumbers"
        :key="i"
        :disabled="page === '...'"
        :class="[
          'w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-colors font-medium',
          page === '...'
            ? 'text-gray-400 dark:text-slate-600 cursor-default'
            : page === currentPage
              ? 'bg-red-50 text-red-700 border border-red-200 dark:bg-sky-500/20 dark:text-sky-400 dark:border-sky-500/30'
              : 'text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100',
        ]"
        @click="go(page)"
      >{{ page }}</button>

      <!-- Next -->
      <button
        :disabled="currentPage >= totalPages"
        :class="[
          'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
          currentPage >= totalPages
            ? 'text-gray-300 dark:text-slate-700 cursor-not-allowed'
            : 'text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100',
        ]"
        @click="emit('page-change', currentPage + 1)"
      >›</button>
    </div>
  </div>
</template>
