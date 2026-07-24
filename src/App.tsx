import { useEffect, useState } from 'react'
import CongestionChart from './components/CongestionChart'
import type { PassengerItem } from './types'
import './App.css'

function normalizeItems(raw: unknown): PassengerItem[] {
  if (!raw) return []
  if (Array.isArray(raw)) return raw as PassengerItem[]
  return [raw as PassengerItem]
}

async function fetchPassengerAnnouncement(selectdate: '0' | '1' = '0') {
  const baseUrl = import.meta.env.VITE_BASE_URL
  const apiKey = import.meta.env.VITE_API_KEY

  const params = new URLSearchParams({
    serviceKey: apiKey,
    selectdate,
    type: 'json',
    numOfRows: '24',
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

/** API 응답에서 item 배열만 추출 */
function extractItems(data: unknown): PassengerItem[] {
  const root = data as Record<string, unknown>
  const response = (root.response ?? root) as Record<string, unknown>
  const body = response.body as Record<string, unknown> | undefined
  const items = body?.items

  // 실제 응답: body.items 가 배열
  // 문서 예시: body.items.item 이 객체/배열
  if (Array.isArray(items)) {
    return items as PassengerItem[]
  }

  if (items && typeof items === 'object' && 'item' in items) {
    return normalizeItems((items as { item: unknown }).item)
  }

  return []
}

function App() {
  const [items, setItems] = useState<PassengerItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    fetchPassengerAnnouncement('0')
      .then((data) => {
        const list = extractItems(data)
        console.log('[승객예고 API] 화면 렌더링용 항목 수:', list.length)
        setItems(list)
      })
      .catch((err) => {
        console.error('[승객예고 API] 요청 실패 ❌', err)
        setError(err instanceof Error ? err.message : '알 수 없는 오류')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  return (
    <main className="app">
      <header className="app-header">
        <h1>인천공항 혼잡도</h1>
        <p>시간대별 예상 승객 수 (출·입국장별)</p>
      </header>

      {loading && <p className="status">데이터를 불러오는 중…</p>}
      {error && <p className="status status-error">오류: {error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="status">표시할 데이터가 없습니다.</p>
      )}

      {!loading && !error && items.length > 0 && (
        <CongestionChart items={items} />
      )}
    </main>
  )
}

export default App
