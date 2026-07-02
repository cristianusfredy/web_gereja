'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

type Row = { bulan: string; pemasukan: number; pengeluaran: number }

function fmt(n: number) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)} jt`
  if (n >= 1000) return `${(n / 1000).toFixed(0)} rb`
  return `${n}`
}

export function KasChart({ data }: { data: Row[] }) {
  if (!data?.length) return <p className="text-center text-sm text-muted-foreground py-8">Belum ada data grafik.</p>
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(32 20% 86%)" vertical={false} />
          <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: 'hsl(28 12% 45%)' }} />
          <YAxis tickFormatter={fmt} tick={{ fontSize: 12, fill: 'hsl(28 12% 45%)' }} />
          <Tooltip
            formatter={(v: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v)}
            contentStyle={{ borderRadius: 8, border: '1px solid hsl(32 20% 86%)', fontSize: 13 }}
          />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          <Bar dataKey="pemasukan" name="Pemasukan" fill="hsl(158 35% 32%)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="pengeluaran" name="Pengeluaran" fill="hsl(12 65% 52%)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
