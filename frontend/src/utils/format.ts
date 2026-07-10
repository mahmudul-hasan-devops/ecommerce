import { CURRENCY_SYMBOL } from '@/config'

export function formatPrice(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (isNaN(num)) return `${CURRENCY_SYMBOL}0`
  return `${CURRENCY_SYMBOL}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

export function formatDateTime(date: string): string {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export function truncate(text: string, n = 100): string {
  if (!text) return ''
  return text.length > n ? text.slice(0, n) + '…' : text
}
