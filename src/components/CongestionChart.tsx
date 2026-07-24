import type { ReactNode } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { PassengerItem } from '../types'
import './CongestionChart.css'

type CongestionChartProps = {
  items: PassengerItem[]
}

const LINE_SERIES = [
  { key: 't1Arrival', name: 'T1 입국', color: '#0f766e' },
  { key: 't1Departure', name: 'T1 출국', color: '#0369a1' },
  { key: 't2Arrival', name: 'T2 입국', color: '#b45309' },
  { key: 't2Departure', name: 'T2 출국', color: '#be123c' },
] as const

const GATE_SERIES = [
  { key: 'g1', name: '출국장1', color: '#0e7490' },
  { key: 'g2', name: '출국장2', color: '#0284c7' },
  { key: 'g3', name: '출국장3', color: '#2563eb' },
  { key: 'g4', name: '출국장4', color: '#4f46e5' },
  { key: 'g5', name: '출국장5', color: '#7c3aed' },
  { key: 'g6', name: '출국장6', color: '#a21caf' },
] as const

const tooltipStyle = {
  background: 'var(--bg)',
  border: '1px solid var(--border)',
  borderRadius: 8,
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
  children: ReactNode
}

function ChartPanel({ title, subtitle, children }: ChartPanelProps) {
  return (
    <section className="chart-panel">
      <div className="chart-panel__header">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <div className="chart-panel__canvas">{children}</div>
    </section>
  )
}

function CongestionChart({ items }: CongestionChartProps) {
  const dateLabel = items[0]?.adate ? formatDateLabel(items[0].adate) : ''

  const lineData = items.map((item) => ({
    time: formatTimeLabel(item.atime),
    t1Arrival: toNumber(item.t1egsum1),
    t1Departure: toNumber(item.t1dgsum1),
    t2Arrival: toNumber(item.t2egsum1),
    t2Departure: toNumber(item.t2dgsum2),
  }))

  const terminalData = items.map((item) => ({
    time: formatTimeLabel(item.atime),
    t1: toNumber(item.t1egsum1) + toNumber(item.t1dgsum1),
    t2: toNumber(item.t2egsum1) + toNumber(item.t2dgsum2),
  }))

  const gateData = items.map((item) => ({
    time: formatTimeLabel(item.atime),
    g1: toNumber(item.t1dg1),
    g2: toNumber(item.t1dg2),
    g3: toNumber(item.t1dg3),
    g4: toNumber(item.t1dg4),
    g5: toNumber(item.t1dg5),
    g6: toNumber(item.t1dg6),
  }))

  const dailyShare = LINE_SERIES.map((series) => ({
    name: series.name,
    value: lineData.reduce(
      (sum, row) => sum + row[series.key],
      0,
    ),
    color: series.color,
  }))

  return (
    <div className="chart-grid">
      <ChartPanel
        title="시간대별 입·출국"
        subtitle={`${dateLabel} · 터미널 합계 추이`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={lineData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: 'var(--text)' }}
              tickMargin={6}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--text)' }}
              tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              width={48}
            />
            <Tooltip
              formatter={passengerTooltip}
              labelFormatter={(label) => `${label}시`}
              contentStyle={tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {LINE_SERIES.map((series) => (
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

      <ChartPanel
        title="터미널별 총 승객"
        subtitle={`${dateLabel} · T1 / T2 누적 비교`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={terminalData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: 'var(--text)' }}
              tickMargin={6}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--text)' }}
              tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              width={48}
            />
            <Tooltip
              formatter={passengerTooltip}
              labelFormatter={(label) => `${label}시`}
              contentStyle={tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area
              type="monotone"
              dataKey="t1"
              name="T1 합계"
              stackId="terminal"
              stroke="#0f766e"
              fill="#0f766e"
              fillOpacity={0.55}
            />
            <Area
              type="monotone"
              dataKey="t2"
              name="T2 합계"
              stackId="terminal"
              stroke="#b45309"
              fill="#b45309"
              fillOpacity={0.55}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel
        title="T1 출국장별 분포"
        subtitle={`${dateLabel} · 출국장 1~6 시간대별`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={gateData}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: 'var(--text)' }}
              tickMargin={6}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--text)' }}
              tickFormatter={(v: number) => v.toLocaleString('ko-KR')}
              width={48}
            />
            <Tooltip
              formatter={passengerTooltip}
              labelFormatter={(label) => `${label}시`}
              contentStyle={tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {GATE_SERIES.map((series) => (
              <Bar
                key={series.key}
                dataKey={series.key}
                name={series.name}
                stackId="gates"
                fill={series.color}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel
        title="일일 승객 비중"
        subtitle={`${dateLabel} · 입·출국 유형별 합계`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={dailyShare}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="46%"
              innerRadius={52}
              outerRadius={88}
              paddingAngle={2}
            >
              {dailyShare.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={passengerTooltip}
              contentStyle={tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartPanel>
    </div>
  )
}

export default CongestionChart
