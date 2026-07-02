import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRupiah(value: number | string | null | undefined): string {
  const num = typeof value === 'string' ? parseFloat(value) : (value ?? 0)
  const safe = isNaN(num as number) ? 0 : (num as number)
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe)
}

const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
const DAYS = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']

export function formatTanggal(date: Date | string | null | undefined, withDay = false): string {
  if (!date) return '-'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '-'
  const day = d.getUTCDate()
  const month = MONTHS[d.getUTCMonth()] ?? ''
  const year = d.getUTCFullYear()
  const prefix = withDay ? `${DAYS[d.getUTCDay()] ?? ''}, ` : ''
  return `${prefix}${day} ${month} ${year}`
}

export function formatJam(date: Date | string | null | undefined): string {
  if (!date) return '-'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '-'
  const h = d.getUTCHours().toString().padStart(2, '0')
  const m = d.getUTCMinutes().toString().padStart(2, '0')
  return `${h}.${m}`
}

export function formatTanggalJam(date: Date | string | null | undefined): string {
  if (!date) return '-'
  return `${formatTanggal(date, true)} • ${formatJam(date)} WIB`
}

export function slugify(text: string): string {
  return (text ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80) + '-' + Date.now().toString(36)
}
