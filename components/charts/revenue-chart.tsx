'use client'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

interface RevenueDataPoint {
  label: string
  attendu: number
  recu: number
}

export function RevenueChart({ data }: { data: RevenueDataPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={6}>
        <CartesianGrid strokeDasharray="6 6" stroke="#e2e8f0" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
          axisLine={false}
          tickLine={false}
          dy={10}
        />
        <YAxis
          tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip
          cursor={{ fill: 'rgba(99, 102, 241, 0.04)', radius: 10 }}
          contentStyle={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            borderRadius: '16px',
            fontSize: '13px',
            fontWeight: '600',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
            padding: '12px 16px',
          }}
          itemStyle={{ padding: '2px 0' }}
          labelStyle={{ color: '#0f172a', marginBottom: '8px', fontWeight: '800' }}
          formatter={(value: any, name: any) => [
            new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD', minimumFractionDigits: 0 }).format(Number(value) || 0),
            name === 'attendu' ? 'Attendu' : 'Reçu',
          ] as any}
        />
        <Legend
          verticalAlign="top"
          align="right"
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ paddingBottom: '30px', fontSize: '13px', fontWeight: '700', color: '#64748b' }}
          formatter={(value) => <span className="text-slate-500 uppercase tracking-wider ml-1">{value === 'attendu' ? 'Attendu' : 'Reçu'}</span>}
        />
        <Bar dataKey="attendu" fill="url(#colorAttendu)" radius={[6, 6, 0, 0]} maxBarSize={40} />
        <Bar dataKey="recu" fill="url(#colorRecu)" radius={[6, 6, 0, 0]} maxBarSize={40} />
        <defs>
          <linearGradient id="colorAttendu" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B7CF6" stopOpacity={1}/>
            <stop offset="100%" stopColor="#5B4CF6" stopOpacity={1}/>
          </linearGradient>
          <linearGradient id="colorRecu" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34D399" stopOpacity={1}/>
            <stop offset="100%" stopColor="#059669" stopOpacity={1}/>
          </linearGradient>
        </defs>
      </BarChart>
    </ResponsiveContainer>
  )
}
