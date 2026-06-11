// composables/useBookings.ts
// Manages the Booking List page state: filtering, searching, sorting, and pagination.
// All business logic lives here so the page component stays thin and readable.
// Future micro-frontend: this composable can be extracted as-is into a Bookings module.

import { mockBookings } from '../data/mockBookings'
import type { Booking, BookingStatus, OtaChannel } from '../types/booking'

export type SortField = 'bookingDate' | 'checkInDate' | 'bookingAmount' | 'customerName'
export type SortOrder = 'asc' | 'desc'

export function useBookings() {
  // ── Filter & Sort State ───────────────────────────────────────────────────
  const searchQuery  = ref('')
  const selectedOta  = ref<OtaChannel | ''>('')
  const selectedStatus = ref<BookingStatus | ''>('')
  const sortField    = ref<SortField>('bookingDate')
  const sortOrder    = ref<SortOrder>('desc')

  // ── Pagination State ──────────────────────────────────────────────────────
  const currentPage   = ref(1)
  const itemsPerPage  = ref(10)

  // ── Derived: available filter options ────────────────────────────────────
  const availableOtas = computed<OtaChannel[]>(() =>
    [...new Set(mockBookings.map(b => b.otaChannel))].sort() as OtaChannel[],
  )

  const availableStatuses = computed<BookingStatus[]>(() =>
    [...new Set(mockBookings.map(b => b.bookingStatus))].sort() as BookingStatus[],
  )

  // ── Derived: filtered + sorted list ──────────────────────────────────────
  const filteredBookings = computed<Booking[]>(() => {
    let result = [...mockBookings]

    // Text search: matches booking ID, customer name, or country
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      result = result.filter(b =>
        b.bookingId.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.country.toLowerCase().includes(q) ||
        b.otaChannel.toLowerCase().includes(q),
      )
    }

    // OTA channel filter
    if (selectedOta.value) {
      result = result.filter(b => b.otaChannel === selectedOta.value)
    }

    // Booking status filter
    if (selectedStatus.value) {
      result = result.filter(b => b.bookingStatus === selectedStatus.value)
    }

    // Sorting
    result.sort((a, b) => {
      let cmp = 0
      switch (sortField.value) {
        case 'bookingAmount':
          cmp = a.bookingAmount - b.bookingAmount; break
        case 'customerName':
          cmp = a.customerName.localeCompare(b.customerName); break
        case 'checkInDate':
          cmp = a.checkInDate.localeCompare(b.checkInDate); break
        case 'bookingDate':
        default:
          cmp = a.bookingDate.localeCompare(b.bookingDate); break
      }
      return sortOrder.value === 'asc' ? cmp : -cmp
    })

    return result
  })

  // ── Derived: pagination ───────────────────────────────────────────────────
  const totalPages = computed(() =>
    Math.max(1, Math.ceil(filteredBookings.value.length / itemsPerPage.value)),
  )

  const paginatedBookings = computed<Booking[]>(() => {
    const start = (currentPage.value - 1) * itemsPerPage.value
    return filteredBookings.value.slice(start, start + itemsPerPage.value)
  })

  // ── Page range for the pagination component ───────────────────────────────
  const pageNumbers = computed<(number | '...')[]>(() => {
    const total = totalPages.value
    const cur   = currentPage.value
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

    const pages: (number | '...')[] = [1]
    if (cur > 3) pages.push('...')
    for (let p = Math.max(2, cur - 1); p <= Math.min(total - 1, cur + 1); p++) {
      pages.push(p)
    }
    if (cur < total - 2) pages.push('...')
    pages.push(total)
    return pages
  })

  // ── Actions ───────────────────────────────────────────────────────────────

  /** Toggle sort: same field reverses order, new field defaults to desc */
  function toggleSort(field: SortField) {
    if (sortField.value === field) {
      sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortField.value = field
      sortOrder.value = 'desc'
    }
  }

  function goToPage(page: number) {
    if (page >= 1 && page <= totalPages.value) currentPage.value = page
  }

  function resetFilters() {
    searchQuery.value   = ''
    selectedOta.value   = ''
    selectedStatus.value = ''
    currentPage.value   = 1
  }

  // Reset to page 1 whenever filters change so we don't land on an empty page
  watch([searchQuery, selectedOta, selectedStatus, itemsPerPage], () => {
    currentPage.value = 1
  })

  return {
    // State (reactive — can be bound to inputs with v-model)
    searchQuery,
    selectedOta,
    selectedStatus,
    sortField,
    sortOrder,
    currentPage,
    itemsPerPage,

    // Derived
    availableOtas,
    availableStatuses,
    filteredBookings,
    paginatedBookings,
    totalPages,
    pageNumbers,

    // Actions
    toggleSort,
    goToPage,
    resetFilters,
  }
}
