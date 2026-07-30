type StatusMessagesProps = {
  loading: boolean
  error: string | null
  slotMessage: string | null
  hasItems: boolean
}

function StatusMessages({
  loading,
  error,
  slotMessage,
  hasItems,
}: StatusMessagesProps) {
  return (
    <>
      {loading && <p className="status">데이터를 불러오는 중…</p>}
      {error && <p className="status status-error">오류: {error}</p>}
      {slotMessage && !loading && (
        <p className="status status-warn">{slotMessage}</p>
      )}
      {!loading && !error && !hasItems && (
        <p className="status">표시할 데이터가 없습니다.</p>
      )}
    </>
  )
}

export default StatusMessages
