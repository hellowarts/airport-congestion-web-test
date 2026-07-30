import type { PassengerItem } from '../types'

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

/** datetime-local 값용: 로컬 기준 YYYY-MM-DDTHH:mm */
export function toDateTimeLocalValue(date: Date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

export function toApiDate(date: Date) {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`
}

/** 시각의 시(hour) → API atime (예: 14 → "14_15") */
export function toApiTimeSlot(date: Date) {
  const hour = date.getHours()
  const next = (hour + 1) % 24
  return `${pad2(hour)}_${pad2(next)}`
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function dayDiffFromToday(date: Date) {
  const today = startOfDay(new Date())
  const target = startOfDay(date)
  return Math.round((target.getTime() - today.getTime()) / 86_400_000)
}

export function findSlot(items: PassengerItem[], date: Date) {
  const adate = toApiDate(date)
  const atime = toApiTimeSlot(date)
  return items.find((item) => item.adate === adate && item.atime === atime) ?? null
}
