import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireFinance, requireSuper } from '@/lib/api-auth'
import { writeAudit } from '@/lib/audit'

export const dynamic = 'force-dynamic'
function pd(v: any): Date | null { if (!v) return null; const d = new Date(String(v)); return isNaN(d.getTime()) ? null : d }

export async function POST(req: NextRequest) {
  const g = await requireFinance(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json()
    const amount = Number(b?.amount)
    if (!String(b?.description ?? '').trim() || !amount || amount <= 0) return NextResponse.json({ error: 'Deskripsi dan jumlah wajib diisi' }, { status: 400 })
    // super_admin can publish directly; bendahara submits for review
    const wants = b?.submit ? 'pending_review' : 'draft'
    const status = g.role === 'super_admin' && b?.publish ? 'published' : wants
    const row = await prisma.financialTransaction.create({ data: {
      type: b?.type === 'pengeluaran' ? 'pengeluaran' : 'pemasukan',
      amount, description: String(b.description), category: b?.category ? String(b.category) : null,
      referenceNumber: b?.referenceNumber ? String(b.referenceNumber) : null,
      transactionDate: pd(b?.transactionDate) ?? new Date(),
      receiptPath: b?.receiptPath ? String(b.receiptPath) : null, receiptPublic: !!b?.receiptPublic,
      status, submittedById: g.userId,
      reviewedById: status === 'published' ? g.userId : null, reviewedAt: status === 'published' ? new Date() : null,
    } })
    await writeAudit({ entityType: 'FinancialTransaction', entityId: row.id, action: 'create', performedById: g.userId, details: { status } })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menyimpan' }, { status: 500 }) }
}

export async function PUT(req: NextRequest) {
  const g = await requireFinance(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const b = await req.json(); const id = String(b?.id ?? ''); if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    const tx = await prisma.financialTransaction.findUnique({ where: { id } })
    if (!tx) return NextResponse.json({ error: 'Transaksi tidak ditemukan' }, { status: 404 })

    // Review action (approve/reject) requires super_admin
    if (b?.action === 'review') {
      const s = await requireSuper(); if (!s.ok) return NextResponse.json({ error: 'Hanya Super Admin yang dapat meninjau' }, { status: 403 })
      const decision = b?.decision === 'approve' ? 'published' : 'rejected'
      await prisma.financialTransaction.update({ where: { id }, data: {
        status: decision, reviewNote: b?.reviewNote ? String(b.reviewNote) : null, reviewedById: g.userId, reviewedAt: new Date(),
      } })
      await writeAudit({ entityType: 'FinancialTransaction', entityId: id, action: 'review', performedById: g.userId, details: { decision } })
      return NextResponse.json({ ok: true })
    }

    if (b?.action === 'submit') {
      await prisma.financialTransaction.update({ where: { id }, data: { status: 'pending_review' } })
      await writeAudit({ entityType: 'FinancialTransaction', entityId: id, action: 'update', performedById: g.userId, details: { status: 'pending_review' } })
      return NextResponse.json({ ok: true })
    }

    // Edit only allowed if not published/pending (bendahara) - super can always
    if (g.role !== 'super_admin' && (tx.status === 'published' || tx.status === 'pending_review'))
      return NextResponse.json({ error: 'Transaksi terkunci untuk diedit' }, { status: 403 })
    const amount = Number(b?.amount)
    await prisma.financialTransaction.update({ where: { id }, data: {
      type: b?.type === 'pengeluaran' ? 'pengeluaran' : 'pemasukan',
      amount: amount > 0 ? amount : tx.amount, description: String(b?.description ?? tx.description),
      category: b?.category ? String(b.category) : null, referenceNumber: b?.referenceNumber ? String(b.referenceNumber) : null,
      transactionDate: pd(b?.transactionDate) ?? tx.transactionDate,
    } })
    await writeAudit({ entityType: 'FinancialTransaction', entityId: id, action: 'update', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal memperbarui' }, { status: 500 }) }
}

export async function DELETE(req: NextRequest) {
  const g = await requireFinance(); if (!g.ok) return NextResponse.json({ error: 'Tidak diizinkan' }, { status: g.status })
  try {
    const id = req.nextUrl.searchParams.get('id'); if (!id) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    const tx = await prisma.financialTransaction.findUnique({ where: { id } })
    if (g.role !== 'super_admin' && tx?.status === 'published') return NextResponse.json({ error: 'Transaksi terpublikasi tidak dapat dihapus' }, { status: 403 })
    await prisma.financialTransaction.delete({ where: { id } })
    await writeAudit({ entityType: 'FinancialTransaction', entityId: id, action: 'delete', performedById: g.userId })
    return NextResponse.json({ ok: true })
  } catch (e) { console.error(e); return NextResponse.json({ error: 'Gagal menghapus' }, { status: 500 }) }
}
