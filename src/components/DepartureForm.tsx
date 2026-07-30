type DepartureFormProps = {
  value: string
  onChange: (value: string) => void
  onViewSlot: () => void
  onBackToNow: () => void
}

function DepartureForm({
  value,
  onChange,
  onViewSlot,
  onBackToNow,
}: DepartureFormProps) {
  return (
    <section className="departure-form" aria-label="출발 시간 선택">
      <label className="departure-form__field">
        <span>출발 날짜 · 시간</span>
        <input
          type="datetime-local"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>

      <div className="departure-form__actions">
        <button type="button" className="btn btn-primary" onClick={onViewSlot}>
          이 시간대 혼잡도 보기
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBackToNow}
        >
          현재 시간으로 돌아가기
        </button>
      </div>
    </section>
  )
}

export default DepartureForm
