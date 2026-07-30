import type { PassengerItem } from '../types'
import './SlotCongestionCard.css'

const DETAIL_GROUPS = [
  {
    title: 'T1 입국',
    fields: [
      { key: 't1eg1', label: '동편(A,B)' },
      { key: 't1eg2', label: '서편(E,F)' },
      { key: 't1eg3', label: '입국심사(C)' },
      { key: 't1eg4', label: '입국심사(D)' },
    ],
    totalKey: 't1egsum1' as const,
    totalLabel: 'T1 입국 합계',
  },
  {
    title: 'T1 출국',
    fields: [
      { key: 't1dg1', label: '출국장1' },
      { key: 't1dg2', label: '출국장2' },
      { key: 't1dg3', label: '출국장3' },
      { key: 't1dg4', label: '출국장4' },
      { key: 't1dg5', label: '출국장5' },
      { key: 't1dg6', label: '출국장6' },
    ],
    totalKey: 't1dgsum1' as const,
    totalLabel: 'T1 출국 합계',
  },
  {
    title: 'T2 입국',
    fields: [
      { key: 't2eg1', label: '입국장1' },
      { key: 't2eg2', label: '입국장2' },
    ],
    totalKey: 't2egsum1' as const,
    totalLabel: 'T2 입국 합계',
  },
  {
    title: 'T2 출국',
    fields: [
      { key: 't2dg1', label: '출국장1' },
      { key: 't2dg2', label: '출국장2' },
    ],
    totalKey: 't2dgsum2' as const,
    totalLabel: 'T2 출국 합계',
  },
] as const

type SlotCongestionCardProps = {
  item: PassengerItem
  isCurrent: boolean
}

function toNumber(value: string | undefined) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function formatDate(adate: string) {
  return `${adate.slice(0, 4)}.${adate.slice(4, 6)}.${adate.slice(6, 8)}`
}

function SlotCongestionCard({ item, isCurrent }: SlotCongestionCardProps) {
  return (
    <section className="slot-card">
      <header className="slot-card__header">
        <div>
          <p className="slot-card__eyebrow">
            {isCurrent ? '현재 시간대 혼잡도' : '선택한 시간대 혼잡도'}
          </p>
          <h2>
            {formatDate(item.adate)} · {item.atime.replace('_', '~')}시
          </h2>
        </div>
      </header>

      <div className="slot-card__totals-row" aria-label="합계">
        {DETAIL_GROUPS.map((group) => (
          <div key={group.totalKey} className="slot-total">
            <span>{group.totalLabel}</span>
            <strong>
              {toNumber(item[group.totalKey]).toLocaleString('ko-KR')}
              <small>명</small>
            </strong>
          </div>
        ))}
      </div>

      <div className="slot-card__groups">
        {DETAIL_GROUPS.map((group) => (
          <div key={group.title} className="slot-group">
            <h3>{group.title}</h3>
            <dl>
              {group.fields.map((field) => (
                <div key={field.key} className="slot-field">
                  <dt>{field.label}</dt>
                  <dd>
                    {toNumber(item[field.key]).toLocaleString('ko-KR')}
                    <span>명</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  )
}

export default SlotCongestionCard
