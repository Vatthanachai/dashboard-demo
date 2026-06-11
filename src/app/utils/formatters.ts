// utils/formatters.ts
// Shared formatting utilities used across the entire dashboard.
// Nuxt auto-imports everything from app/utils/ — no import needed in .vue files.

// ─── Currency ────────────────────────────────────────────────────────────────

/** Format a number as Thai Baht, e.g. ฿12,500 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Compact currency for large numbers, e.g. ฿1.2M or ฿450K */
export function formatCurrencyCompact(amount: number): string {
  if (amount >= 1_000_000) {
    return `฿${(amount / 1_000_000).toFixed(1)}M`
  }
  if (amount >= 1_000) {
    return `฿${(amount / 1_000).toFixed(0)}K`
  }
  return formatCurrency(amount)
}

// ─── Numbers ─────────────────────────────────────────────────────────────────

/** Format with thousand separators, e.g. 12,345 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num)
}

/** Format as percentage, e.g. 87.3% */
export function formatPercent(num: number, decimals = 1): string {
  return `${num.toFixed(decimals)}%`
}

// ─── Dates ───────────────────────────────────────────────────────────────────

/** Format YYYY-MM-DD as "15 Jan 2025" */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00') // Force local time interpretation
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/** Format YYYY-MM-DD as "Jan '25" (for chart labels) */
export function formatMonthLabel(yyyyMM: string): string {
  const [year, month] = yyyyMM.split('-')
  const date = new Date(Number(year), Number(month) - 1)
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
}

// ─── Status Colours (Tailwind classes) ───────────────────────────────────────

// Status badge classes — include both light and dark: variants so Tailwind bundles them
const BOOKING_STATUS_CLASSES: Record<string, string> = {
  'confirmed':   'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/20',
  'pending':     'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/20',
  'cancelled':   'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/20',
  'checked-in':  'bg-red-50 text-red-700 border border-red-200 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/20',
  'checked-out': 'bg-gray-100 text-gray-600 border border-gray-200 dark:bg-slate-500/15 dark:text-slate-400 dark:border-slate-500/20',
}

const PAYMENT_STATUS_CLASSES: Record<string, string> = {
  'paid':     'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/20',
  'pending':  'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/20',
  'refunded': 'bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-500/15 dark:text-violet-400 dark:border-violet-500/20',
  'failed':   'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/20',
}

/** Returns Tailwind CSS class string for a booking status badge */
export function getBookingStatusClass(status: string): string {
  return BOOKING_STATUS_CLASSES[status] ?? 'bg-slate-500/15 text-slate-400'
}

/** Returns Tailwind CSS class string for a payment status badge */
export function getPaymentStatusClass(status: string): string {
  return PAYMENT_STATUS_CLASSES[status] ?? 'bg-slate-500/15 text-slate-400'
}

/** Capitalise first letter of each word */
export function toTitleCase(str: string): string {
  return str.replace(/\b\w/g, c => c.toUpperCase())
}
