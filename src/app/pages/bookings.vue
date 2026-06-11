<script setup lang="ts">
useHead({ title: 'Booking List — OTA Analytics' })

const {
  searchQuery, selectedOta, selectedStatus,
  sortField, sortOrder, currentPage, itemsPerPage,
  availableOtas, availableStatuses,
  filteredBookings, paginatedBookings, totalPages, pageNumbers,
  toggleSort, goToPage, resetFilters,
} = useBookings()

const columns = [
  { key: 'bookingId',     label: 'Booking ID',  sortKey: undefined },
  { key: 'customerName',  label: 'Customer',    sortKey: 'customerName' as const },
  { key: 'otaChannel',    label: 'OTA',         sortKey: undefined },
  { key: 'bookingDate',   label: 'Booked',      sortKey: 'bookingDate' as const },
  { key: 'checkInDate',   label: 'Check-in',    sortKey: 'checkInDate' as const },
  { key: 'roomType',      label: 'Room',        sortKey: undefined },
  { key: 'guestCount',    label: 'Guests',      sortKey: undefined },
  { key: 'bookingStatus', label: 'Status',      sortKey: undefined },
  { key: 'paymentStatus', label: 'Payment',     sortKey: undefined },
  { key: 'bookingAmount', label: 'Amount',      sortKey: 'bookingAmount' as const },
  { key: 'country',       label: 'Country',     sortKey: undefined },
]

function sortIcon(key?: string): string {
  if (!key || sortField.value !== key) return '↕'
  return sortOrder.value === 'asc' ? '↑' : '↓'
}

function sortIconClass(key?: string): string {
  if (!key || sortField.value !== key) return 'text-gray-300 dark:text-slate-700'
  return 'text-red-500 dark:text-sky-400'
}

const hasActiveFilters = computed(() => !!searchQuery.value || !!selectedOta.value || !!selectedStatus.value)
const perPageOptions = [10, 20, 50]
</script>

<template>
  <div class="p-6 space-y-5">

    <!-- Header -->
    <div class="flex items-center justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-xl font-bold text-gray-900 dark:text-slate-100">Booking List</h1>
        <p class="text-gray-400 dark:text-slate-500 text-sm mt-0.5">
          Showing {{ filteredBookings.length }} of 200 bookings
        </p>
      </div>
      <button class="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-slate-700/80 hover:bg-gray-50 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-600/60 text-gray-600 dark:text-slate-300 text-sm transition-colors">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
        </svg>
        Export CSV
      </button>
    </div>

    <!-- Filter Bar -->
    <div class="flex flex-wrap gap-3 items-center p-4 bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/40 rounded-xl">

      <!-- Search -->
      <div class="relative flex-1 min-w-52">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search by ID, name, country…"
          class="w-full bg-gray-50 dark:bg-slate-700/60 border border-gray-300 dark:border-slate-600/60 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-700 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 outline-none focus:border-red-400 dark:focus:border-sky-500/60 focus:ring-1 focus:ring-red-400/30 dark:focus:ring-sky-500/30 transition-colors"
        />
      </div>

      <!-- OTA filter -->
      <select
        v-model="selectedOta"
        class="bg-gray-50 dark:bg-slate-700/60 border border-gray-300 dark:border-slate-600/60 rounded-lg px-3 py-2 text-sm text-gray-700 dark:text-slate-300 outline-none focus:border-red-400 dark:focus:border-sky-500/60 transition-colors"
      >
        <option value="">All OTAs</option>
        <option v-for="ota in availableOtas" :key="ota" :value="ota">{{ ota }}</option>
      </select>

      <!-- Status filter -->
      <select
        v-model="selectedStatus"
        class="bg-gray-50 dark:bg-slate-700/60 border border-gray-300 dark:border-slate-600/60 rounded-lg px-3 py-2 text-sm text-gray-700 dark:text-slate-300 outline-none focus:border-red-400 dark:focus:border-sky-500/60 transition-colors"
      >
        <option value="">All Statuses</option>
        <option v-for="s in availableStatuses" :key="s" :value="s">{{ toTitleCase(s.replace(/-/g, ' ')) }}</option>
      </select>

      <!-- Per page -->
      <div class="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-500">
        <span>Show</span>
        <select
          :value="itemsPerPage"
          class="bg-gray-50 dark:bg-slate-700/60 border border-gray-300 dark:border-slate-600/60 rounded-lg px-2 py-2 text-gray-700 dark:text-slate-300 outline-none focus:border-red-400 dark:focus:border-sky-500/60 transition-colors"
          @change="(e) => itemsPerPage = Number((e.target as HTMLSelectElement).value)"
        >
          <option v-for="n in perPageOptions" :key="n" :value="n">{{ n }}</option>
        </select>
      </div>

      <!-- Clear filters -->
      <button
        v-if="hasActiveFilters"
        class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-rose-600 dark:text-rose-400 text-sm hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 transition-colors"
        @click="resetFilters"
      >
        <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
        </svg>
        Clear
      </button>
    </div>

    <!-- Table -->
    <div class="bg-white dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/40 rounded-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 dark:border-slate-700/60 bg-gray-50/70 dark:bg-transparent">
              <th
                v-for="col in columns"
                :key="col.key"
                :class="[
                  'px-4 py-3 text-left text-gray-500 dark:text-slate-500 font-medium text-xs uppercase tracking-wider whitespace-nowrap',
                  col.sortKey ? 'cursor-pointer hover:text-gray-800 dark:hover:text-slate-300 select-none transition-colors' : '',
                ]"
                @click="col.sortKey ? toggleSort(col.sortKey) : undefined"
              >
                <span class="flex items-center gap-1">
                  {{ col.label }}
                  <span v-if="col.sortKey" :class="['text-xs', sortIconClass(col.sortKey)]">{{ sortIcon(col.sortKey) }}</span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            <!-- Empty state -->
            <tr v-if="paginatedBookings.length === 0">
              <td :colspan="columns.length" class="px-4 py-12 text-center text-gray-400 dark:text-slate-500">
                <svg class="w-8 h-8 mx-auto mb-3 text-gray-200 dark:text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                No bookings match your filters.
                <button class="mt-2 block mx-auto text-red-600 dark:text-sky-400 hover:underline text-sm" @click="resetFilters">Reset filters</button>
              </td>
            </tr>

            <!-- Booking rows -->
            <tr
              v-for="booking in paginatedBookings"
              :key="booking.bookingId"
              class="border-b border-gray-100 dark:border-slate-700/20 hover:bg-gray-50 dark:hover:bg-slate-700/20 transition-colors"
            >
              <td class="px-4 py-3 text-red-600 dark:text-sky-400 font-mono text-xs font-semibold">{{ booking.bookingId }}</td>
              <td class="px-4 py-3 text-gray-900 dark:text-slate-200 font-medium whitespace-nowrap">{{ booking.customerName }}</td>
              <td class="px-4 py-3 text-gray-600 dark:text-slate-300 text-xs whitespace-nowrap">{{ booking.otaChannel }}</td>
              <td class="px-4 py-3 text-gray-500 dark:text-slate-400 text-xs tabular-nums whitespace-nowrap">{{ formatDate(booking.bookingDate) }}</td>
              <td class="px-4 py-3 text-gray-500 dark:text-slate-400 text-xs tabular-nums whitespace-nowrap">{{ formatDate(booking.checkInDate) }}</td>
              <td class="px-4 py-3 text-gray-600 dark:text-slate-300 text-xs whitespace-nowrap">{{ booking.roomType }}</td>
              <td class="px-4 py-3 text-gray-500 dark:text-slate-400 text-xs text-center tabular-nums">{{ booking.guestCount }}</td>
              <td class="px-4 py-3">
                <span :class="['inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium capitalize', getBookingStatusClass(booking.bookingStatus)]">
                  {{ booking.bookingStatus.replace(/-/g, ' ') }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span :class="['inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium capitalize', getPaymentStatusClass(booking.paymentStatus)]">
                  {{ booking.paymentStatus }}
                </span>
              </td>
              <td class="px-4 py-3 text-right text-gray-900 dark:text-slate-100 font-semibold tabular-nums whitespace-nowrap">{{ formatCurrency(booking.bookingAmount) }}</td>
              <td class="px-4 py-3 text-gray-500 dark:text-slate-400 text-xs whitespace-nowrap">{{ booking.country }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="px-5 py-3.5 border-t border-gray-200 dark:border-slate-700/40 bg-gray-50/50 dark:bg-slate-800/40">
        <AppPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :page-numbers="pageNumbers"
          @page-change="goToPage"
        />
      </div>
    </div>

  </div>
</template>
