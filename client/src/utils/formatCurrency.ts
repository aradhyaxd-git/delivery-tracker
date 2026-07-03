export function formatCurrency(value: number | string): string {
  const n = typeof value === 'string' ? parseFloat(value) : value
  if (isNaN(n)) return '₹0.00'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)
}

export function formatWeight(kg: number | string): string {
  const n = typeof kg === 'string' ? parseFloat(kg) : kg
  return `${n.toFixed(2)} kg`
}

export function formatDimension(cm: number | string): string {
  const n = typeof cm === 'string' ? parseFloat(cm) : cm
  return `${n} cm`
}

export function parseCurrencyToNumber(value: string): number {
  return parseFloat(value) || 0
}
