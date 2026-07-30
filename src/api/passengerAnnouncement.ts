import type { PassengerItem, SelectDate } from '../types'

function normalizeItems(raw: unknown): PassengerItem[] {
  if (!raw) return []
  if (Array.isArray(raw)) return raw as PassengerItem[]
  return [raw as PassengerItem]
}

/** API 마지막 행의 '합계' 요약 제외, 시간대(00_01 … 23_00)만 유지 */
function isHourlySlot(item: PassengerItem) {
  return /^\d{2}_\d{2}$/.test(item.atime)
}

export function extractPassengerItems(data: unknown): PassengerItem[] {
  const root = data as Record<string, unknown>
  const response = (root.response ?? root) as Record<string, unknown>
  const body = response.body as Record<string, unknown> | undefined
  const items = body?.items

  let list: PassengerItem[] = []

  if (Array.isArray(items)) {
    list = items as PassengerItem[]
  } else if (items && typeof items === 'object' && 'item' in items) {
    list = normalizeItems((items as { item: unknown }).item)
  }

  return list.filter(isHourlySlot)
}

export async function fetchPassengerAnnouncement(
  selectdate: SelectDate = '0',
): Promise<unknown> {
  const baseUrl = import.meta.env.VITE_BASE_URL
  const apiKey = import.meta.env.VITE_API_KEY

  const params = new URLSearchParams({
    serviceKey: apiKey,
    selectdate,
    type: 'json',
    numOfRows: '30',
    pageNo: '1',
  })

  const url = `https://${baseUrl}/getPassgrAnncmt?${params.toString()}`
  console.log('[승객예고 API] 요청 시작', { selectdate, url })

  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`API 요청 실패: ${response.status}`)
  }

  const data = await response.json()
  console.log('[승객예고 API] 응답 성공 ✅', data)
  return data
}
