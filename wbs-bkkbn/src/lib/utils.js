import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Merge tailwind classes safely
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Format date to Indonesian locale
export function formatDate(date, options = {}) {
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  }
  return new Intl.DateTimeFormat('id-ID', defaultOptions).format(new Date(date))
}

// Format date short
export function formatDateShort(date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

// Format relative time
export function formatRelativeTime(date) {
  const now = new Date()
  const target = new Date(date)
  const diffMs = now - target
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'Baru saja'
  if (diffMins < 60) return `${diffMins} menit lalu`
  if (diffHours < 24) return `${diffHours} jam lalu`
  if (diffDays < 7) return `${diffDays} hari lalu`
  return formatDateShort(date)
}

// Truncate text
export function truncate(str, length = 100) {
  if (str.length <= length) return str
  return str.slice(0, length).trim() + '...'
}

// Generate random ID
export function generateId() {
  return Math.random().toString(36).substring(2, 9).toUpperCase()
}

// Generate ticket number
export function generateTicketNumber() {
  const prefix = 'WBS'
  const year = new Date().getFullYear()
  const random = Math.floor(Math.random() * 9000) + 1000
  return `${prefix}-${year}-${random}`
}

// Status colors
export const STATUS_COLORS = {
  'Baru':            { bg: 'bg-blue-50 dark:bg-blue-950', text: 'text-blue-700 dark:text-blue-300', dot: 'bg-blue-500' },
  'Diverifikasi':    { bg: 'bg-indigo-50 dark:bg-indigo-950', text: 'text-indigo-700 dark:text-indigo-300', dot: 'bg-indigo-500' },
  'Dalam Pemeriksaan': { bg: 'bg-amber-50 dark:bg-amber-950', text: 'text-amber-700 dark:text-amber-300', dot: 'bg-amber-500' },
  'Selesai':         { bg: 'bg-green-50 dark:bg-green-950', text: 'text-green-700 dark:text-green-300', dot: 'bg-green-500' },
  'Ditolak':         { bg: 'bg-red-50 dark:bg-red-950', text: 'text-red-700 dark:text-red-300', dot: 'bg-red-500' },
}

// Category icons mapping
export const CATEGORY_ICONS = {
  'Gratifikasi':              'Gift',
  'Pungutan Liar':            'AlertTriangle',
  'Benturan Kepentingan':     'Shuffle',
  'Pelanggaran Disiplin ASN': 'UserX',
  'Korupsi':                  'DollarSign',
  'Lainnya':                  'MoreHorizontal',
}

// Debounce
export function debounce(fn, delay) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
