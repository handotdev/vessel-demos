export const channels = ['All channels', 'Search', 'Newsletter', 'Referral', 'Direct'] as const
export const periods = [7, 28, 90] as const
export type Point = { day: string; label: string; visits: number; orders: number; sales: number }
export type Report = {
  period: number
  channel: string
  series: Point[]
  visits: number
  orders: number
  sales: number
  breakdown: { source: string; visits: number; orders: number; sales: number }[]
}
export function dollars(cents: number) {
  return '$' + (cents / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })
}
export function conversion(orders: number, visits: number) {
  return (visits ? (100 * orders) / visits : 0).toFixed(2) + '%'
}
