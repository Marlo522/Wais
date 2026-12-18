export type Category = { id: number, name: string }
export function isCatalog(value: unknown): value is Category[] {
  return Array.isArray(value) && value.every(c => c && typeof c.id === 'number' && typeof c.name === 'string')
}
export type Expense = { id: number, expenseDate: string, description: string, category: Category, amount: string }
export type Summary = { expenses: Expense[], total: string, subtotals: { category: Category, amount: string }[], hasMore: boolean }
export const periods = ['Today', 'This week', 'This month', 'This year'] as const
export type Period = typeof periods[number]

export function pesos(amount: string) {
  const [whole, cents] = amount.split('.')
  return '₱' + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + cents
}

export function manilaToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function periodQuery(period: Period, today = manilaToday()) {
  const start = new Date(today + 'T00:00:00Z'), end = new Date(start)
  if (period === 'This week') {
    start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7)
    end.setTime(start.getTime())
    end.setUTCDate(start.getUTCDate() + 6)
  } else if (period === 'This month') {
    start.setUTCDate(1)
    end.setUTCMonth(end.getUTCMonth() + 1, 0)
  } else if (period === 'This year') {
    start.setUTCMonth(0, 1)
    end.setUTCMonth(11, 31)
  }
  return new URLSearchParams({ from: start.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) })
}
const dateFormat = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const shortDateFormat = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', timeZone: 'UTC' })
export function displayDate(date: string, short = false) {
  return (short ? shortDateFormat : dateFormat).format(new Date(date + 'T00:00:00Z'))
}
