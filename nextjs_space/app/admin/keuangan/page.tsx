import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getKasSummary } from '@/lib/queries'
import { KeuanganManager } from '@/components/admin/keuangan-manager'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role as string ?? ''
  const [rows, summary] = await Promise.all([
    prisma.financialTransaction.findMany({ orderBy: { transactionDate: 'desc' }, include: { submittedBy: { select: { name: true } } } }).catch(() => []),
    getKasSummary().catch(() => ({ pemasukan: 0, pengeluaran: 0, saldo: 0 })),
  ])
  const items = (rows ?? []).map((t: any) => ({ id: t.id, type: t.type, amount: Number(t.amount), description: t.description, category: t.category, transactionDate: t.transactionDate.toISOString(), status: t.status, reviewNote: t.reviewNote, submittedBy: t?.submittedBy?.name ?? null }))
  return <KeuanganManager items={items} summary={{ pemasukan: (summary as any).pemasukan, pengeluaran: (summary as any).pengeluaran, saldo: (summary as any).saldo }} role={role} />
}
