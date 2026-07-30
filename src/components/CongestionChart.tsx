import type { ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { PassengerItem, Theme } from '../types'
import './CongestionChart.css'

type CongestionChartProps = {
  items: PassengerItem[]
  theme: Theme
}

type Series = { key: string; name: string; color: string }

const LIGHT_COLORS = {
  total: [
    { key: 't1Arrival', name: 'T1 입국 합계', color: '#0f766e' },
    { key: 't1Departure', name: 'T1 출국 합계', color: '#0369a1' },
    { key: 't2Arrival', name: 'T2 입국 합계', color: '#b45309' },
    { key: 't2Departure', name: 'T2 출국 합계', color: '#be123c' },
  ],
  t1Arrival: [
    { key: 'eg1', name: '동편(A,B)', color: '#0f766e' },
    { key: 'eg2', name: '서편(E,F)', color: '#14b8a6' },
    { key: 'eg3', name: '입국심사(C)', color: '#0369a1' },
    { key: 'eg4', name: '입국심사(D)', color: '#38bdf8' },
  ],
  t1Departure: [
    { key: 'g1', name: '출국장1', color: '#0e7490' },
    { key: 'g2', name: '출국장2', color: '#0284c7' },
    { key: 'g3', name: '출국장3', color: '#2563eb' },
    { key: 'g4', name: '출국장4', color: '#4f46e5' },
    { key: 'g5', name: '출국장5', color: '#7c3aed' },
    { key: 'g6', name: '출국장6', color: '#a21caf' },
  ],
  t2Arrival: [
    { key: 'eg1', name: '입국장1', color: '#b45309' },
    { key: 'eg2', name: '입국장2', color: '#f59e0b' },
  ],
  t2Departure: [
    { key: 'dg1', name: '출국장1', color: '#be123c' },
    { key: 'dg2', name: '출국장2', color: '#fb7185' },
  ],
} as const satisfies Record<string, readonly Series[]>

/** 다크 모드에서 대비가 높도록 밝게 조정한 동일 계열 */
const DARK_COLORS = {
  total: [
    { key: 't1Arrival', name: 'T1 입국 합계', color: '#2dd4bf' },
    { key: 't1Departure', name: 'T1 출국 합계', color: '#38bdf8' },
    { key: 't2Arrival', name: 'T2 입국 합계', color: '#fbbf24' },
    { key: 't2Departure', name: 'T2 출국 합계', color: '#fb7185' },
  ],
  t1Arrival: [
    { key: 'eg1', name: '동편(A,B)', color: '#2dd4bf' },
    { key: 'eg2', name: '서편(E,F)', color: '#5eead4' },
    { key: 'eg3', name: '입국심사(C)', color: '#38bdf8' },
    { key: 'eg4', name: '입국심사(D)', color: '#7dd3fc' },
  ],
  t1Departure: [
    { key: 'g1', name: '출국장1', color: '#22d3ee' },
    { key: 'g2', name: '출국장2', color: '#38bdf8' },
    { key: 'g3', name: '출국장3', color: '#60a5fa' },
    { key: 'g4', name: '출국장4', color: '#818cf8' },
    { key: 'g5', name: '출국장5', color: '#a78bfa' },
    { key: 'g6', name: '출국장6', color: '#e879f9' },
  ],
  t2Arrival: [
    { key: 'eg1', name: '입국장1', color: '#fbbf24' },
    { key: 'eg2', name: '입국장2', color: '#fcd34d' },
  ],
  t2Departure: [
    { key: 'dg1', name: '출국장1', color: '#fb7185' },
    { key: 'dg2', name: '출국장2', color: '#fda4af' },
  ],
} as const satisfies Record<string, readonly Series[]>

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  color: 'var(--text-h)',
}

function toNumber(value: string | undefined) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function formatTimeLabel(atime: string) {
  return atime.replace('_', '~')
}

function formatDateLabel(adate: string) {
  return `${adate.slice(0, 4)}.${adate.slice(4, 6)}.${adate.slice(6, 8)}`
}

function passengerTooltip(value: unknown) {
  return [`${Number(value).toLocaleString('ko-KR')}명`]
}

type ChartPanelProps = {
  title: string
  subtitle: string
  wide?: boolean
  children: ReactNode
}

function ChartPanel({ title, subtitle, wide, children }: ChartPanelProps) {
  return (
    <section className={wide ? 'chart-panel chart-panel--wide' : 'chart-panel'}>
      <div className="chart-panel__header">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <div className="chart-panel__canvas">{children}</div>
    </section>
  )
}

function CongestionChart({ items, theme }: CongestionChartProps) {
  const colors = theme === 'dark' ? DARK_COLORS : LIGHT_COLORS
  const tickFill = 'var(--chart-tick)'
  const gridStroke = 'var(--chart-grid)'
  const dateLabel = items[0]?.adate ? formatDateLabel(items[0].adate) : ''

  const totalTrend = items.map((item) => ({
    time: formatTimeLabel(item.atime),
    t1Arrival: toNumber(item.t1egsum1),
    t1Departure: toNumber(item.t1dgsum1),
    t2Arrival: toNumber(item.t2egsum1),
    t2Departure: toNumber(item.t2dgsum2),
  }))

  const t1Arrival = items.map((item) => ({
    time: formatTimeLabel(item.atime),
    eg1: toNumber(item.t1eg1),
    eg2: toNumber(item.t1eg2),
    eg3: toNumber(item.t1eg3),
    eg4: toNumber(item.t1eg4),
  }))

  const t1Departure = items.map((item) => ({
    time: formatTimeLabel(item.atime),
    g1: toNumber(item.t1dg1),
    g2: toNumber(item.t1dg2),
    g3: toNumber(item.t1dg3),
    g4: toNumber(item.t1dg4),
    g5: toNumber(item.t1dg5),
    g6: toNumber(item.t1dg6),
  }))

  const t2Arrival = items.map((item) => ({
    time: formatTimeLabel(item.atime),
    eg1: toNumber(item.t2eg1),
    eg2: toNumber(item.t2eg2),
  }))

  const t2Departure = items.map((item) => ({
    time: formatTimeLabel(item.atime),
    dg1: toNumber(item.t2dg1),
    dg2: toNumber(item.t2dg2),
  }))

  return (
    <div className="chart-grid">
      <ChartPanel
        wide
        title="합계 추이"
        subtitle={`${dateLabel} · 입·출국 합계만 별도 표시`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={totalTrend}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: tickFill }}
              tickMargin={6}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: tickFill }}
              tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              width={48}
            />
            <Tooltip
              formatter={passengerTooltip}
              labelFormatter={(label) => `${label}시`}
              contentStyle={tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {colors.total.map((series) => (
              <Line
                key={series.key}
                type="monotone"
                dataKey={series.key}
                name={series.name}
                stroke={series.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel title="T1 입국 구역" subtitle={`${dateLabel} · 합계 제외`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={t1Arrival}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: tickFill }}
              tickMargin={6}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: tickFill }}
              tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              width={48}
            />
            <Tooltip
              formatter={passengerTooltip}
              labelFormatter={(label) => `${label}시`}
              contentStyle={tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {colors.t1Arrival.map((series) => (
              <Bar
                key={series.key}
                dataKey={series.key}
                name={series.name}
                fill={series.color}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel title="T1 출국장" subtitle={`${dateLabel} · 합계 제외`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={t1Departure}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: tickFill }}
              tickMargin={6}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: tickFill }}
              tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              width={48}
            />
            <Tooltip
              formatter={passengerTooltip}
              labelFormatter={(label) => `${label}시`}
              contentStyle={tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {colors.t1Departure.map((series) => (
              <Bar
                key={series.key}
                dataKey={series.key}
                name={series.name}
                fill={series.color}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel title="T2 입국장" subtitle={`${dateLabel} · 합계 제외`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={t2Arrival}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: tickFill }}
              tickMargin={6}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: tickFill }}
              tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              width={48}
            />
            <Tooltip
              formatter={passengerTooltip}
              labelFormatter={(label) => `${label}시`}
              contentStyle={tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {colors.t2Arrival.map((series) => (
              <Bar
                key={series.key}
                dataKey={series.key}
                name={series.name}
                fill={series.color}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel title="T2 출국장" subtitle={`${dateLabel} · 합계 제외`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={t2Departure}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: tickFill }}
              tickMargin={6}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: tickFill }}
              tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              width={48}
            />
            <Tooltip
              formatter={passengerTooltip}
              labelFormatter={(label) => `${label}시`}
              contentStyle={tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {colors.t2Departure.map((series) => (
              <Bar
                key={series.key}
                dataKey={series.key}
                name={series.name}
                fill={series.color}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>
    </div>
  )
}

export default CongestionChart
