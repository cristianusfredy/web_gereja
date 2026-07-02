import { prisma } from './db'

export async function getKasSummary() {
  const published = await prisma.financialTransaction.findMany({
    where: { status: 'published' },
    orderBy: { transactionDate: 'desc' },
  })
  let pemasukan = 0
  let pengeluaran = 0
  for (const t of published) {
    const amt = Number(t.amount)
    if (t.type === 'pemasukan') pemasukan += amt
    else pengeluaran += amt
  }
  return {
    pemasukan,
    pengeluaran,
    saldo: pemasukan - pengeluaran,
    count: published.length,
    transactions: published.map((t) => ({
      id: t.id,
      type: t.type,
      amount: Number(t.amount),
      description: t.description,
      category: t.category,
      transactionDate: t.transactionDate.toISOString(),
    })),
  }
}

export async function getMonthlyKas() {
  const published = await prisma.financialTransaction.findMany({
    where: { status: 'published' },
  })
  const map = new Map<string, { pemasukan: number; pengeluaran: number }>()
  const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']
  for (const t of published) {
    const d = new Date(t.transactionDate)
    const key = `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
    const cur = map.get(key) ?? { pemasukan: 0, pengeluaran: 0 }
    const amt = Number(t.amount)
    if (t.type === 'pemasukan') cur.pemasukan += amt
    else cur.pengeluaran += amt
    map.set(key, cur)
  }
  return Array.from(map.entries()).map(([bulan, v]) => ({ bulan, ...v }))
}
