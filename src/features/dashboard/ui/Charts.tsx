import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { STATUS_META, STATUS_ORDER } from '@/entities/source'
import type { TemporalStatus } from '@/entities/source'
import { formatDate, formatMonth } from '@/shared/lib'
import type { CategoryRow, TimelinePoint } from '../lib/analytics'

const tooltipStyle = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13 }
const legendFormatter = (value: string) => STATUS_META[value as TemporalStatus]?.short ?? value

export function StatusDonut({ data, total }: { data: { status: TemporalStatus; value: number }[]; total: number }) {
  return (
    <div className="chart chart--donut">
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="status" innerRadius={62} outerRadius={96} paddingAngle={2} stroke="var(--surface)" strokeWidth={2} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.status} fill={STATUS_META[d.status].color} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [value, legendFormatter(String(name))]} />
        </PieChart>
      </ResponsiveContainer>
      <div className="chart__center" aria-hidden>
        <b>{total}</b>
        <span>источников</span>
      </div>
      <ul className="chart-legend">
        {data.map((d) => (
          <li key={d.status}>
            <span className="chart-legend__swatch" style={{ background: STATUS_META[d.status].color }} />
            {STATUS_META[d.status].short}
            <b>{d.value}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function TimelineChart({ data }: { data: TimelinePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" tickFormatter={formatMonth} tick={{ fill: 'var(--muted)', fontSize: 12 }} stroke="var(--border)" />
        <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} stroke="var(--border)" />
        <Tooltip contentStyle={tooltipStyle} labelFormatter={(v) => `На ${formatDate(String(v))}`} formatter={(value, name) => [value, legendFormatter(String(name))]} />
        <Legend formatter={legendFormatter} wrapperStyle={{ fontSize: 13 }} />
        {STATUS_ORDER.map((status) => (
          <Area
            key={status}
            type="monotone"
            dataKey={status}
            stackId="1"
            stroke={STATUS_META[status].color}
            fill={STATUS_META[status].color}
            fillOpacity={0.55}
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function CategoryChart({ data }: { data: CategoryRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 44)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
        <XAxis type="number" allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} stroke="var(--border)" />
        <YAxis type="category" dataKey="category" width={170} tick={{ fill: 'var(--text)', fontSize: 12 }} stroke="var(--border)" />
        <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [value, legendFormatter(String(name))]} cursor={{ fill: 'var(--hover)' }} />
        {STATUS_ORDER.map((status) => (
          <Bar key={status} dataKey={status} stackId="s" fill={STATUS_META[status].color} isAnimationActive={false} barSize={20} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}
