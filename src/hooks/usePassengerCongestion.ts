import { useEffect, useState } from 'react'
import {
  extractPassengerItems,
  fetchPassengerAnnouncement,
} from '../api/passengerAnnouncement'
import type { PassengerItem, SelectDate } from '../types'
import {
  dayDiffFromToday,
  findSlot,
  toDateTimeLocalValue,
} from '../utils/dateTime'

export function usePassengerCongestion() {
  const [items, setItems] = useState<PassengerItem[]>([])
  const [selectedSlot, setSelectedSlot] = useState<PassengerItem | null>(null)
  const [isCurrentView, setIsCurrentView] = useState(true)
  const [departureInput, setDepartureInput] = useState(() =>
    toDateTimeLocalValue(new Date()),
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [slotMessage, setSlotMessage] = useState<string | null>(null)

  async function loadForSelectDate(selectdate: SelectDate, focusDate: Date) {
    setLoading(true)
    setError(null)
    setSlotMessage(null)

    try {
      const data = await fetchPassengerAnnouncement(selectdate)
      const list = extractPassengerItems(data)
      console.log('[승객예고 API] 화면 렌더링용 항목 수:', list.length)
      setItems(list)

      const slot = findSlot(list, focusDate)
      setSelectedSlot(slot)

      if (!slot) {
        setSlotMessage(
          `${focusDate.getHours()}시 시간대 데이터를 찾지 못했습니다.`,
        )
      }
    } catch (err) {
      console.error('[승객예고 API] 요청 실패 ❌', err)
      setError(err instanceof Error ? err.message : '알 수 없는 오류')
      setItems([])
      setSelectedSlot(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadForSelectDate('0', new Date())
  }, [])

  function handleDepartureInputChange(value: string) {
    setDepartureInput(value)
  }

  function handleViewSlot() {
    const selected = new Date(departureInput)

    if (Number.isNaN(selected.getTime())) {
      setSlotMessage('올바른 날짜와 시간을 선택해 주세요.')
      return
    }

    const diff = dayDiffFromToday(selected)

    if (diff !== 0 && diff !== 1) {
      setSlotMessage(
        '이 API는 오늘과 내일 데이터만 제공합니다. 날짜를 오늘 또는 내일로 선택해 주세요.',
      )
      setSelectedSlot(null)
      return
    }

    setIsCurrentView(false)
    void loadForSelectDate(diff === 0 ? '0' : '1', selected)
  }

  function handleBackToNow() {
    const now = new Date()
    setDepartureInput(toDateTimeLocalValue(now))
    setIsCurrentView(true)
    void loadForSelectDate('0', now)
  }

  return {
    items,
    selectedSlot,
    isCurrentView,
    departureInput,
    loading,
    error,
    slotMessage,
    handleDepartureInputChange,
    handleViewSlot,
    handleBackToNow,
  }
}
