import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

function slug(text: string, n: number) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-') + '-' + n
}

async function main() {
  console.log('Seeding...')

  const pwAdmin = await bcrypt.hash('johndoe123', 10)
  const pwDemo = await bcrypt.hash('gereja123', 10)

  const superAdmin = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: { role: 'super_admin', password: pwAdmin },
    create: { email: 'john@doe.com', name: 'Administrator', password: pwAdmin, role: 'super_admin' },
  })

  await prisma.user.upsert({
    where: { email: 'konten@gereja.id' },
    update: { role: 'admin_konten', password: pwDemo },
    create: { email: 'konten@gereja.id', name: 'Petrus Konten', password: pwDemo, role: 'admin_konten' },
  })

  await prisma.user.upsert({
    where: { email: 'bendahara@gereja.id' },
    update: { role: 'bendahara', password: pwDemo },
    create: { email: 'bendahara@gereja.id', name: 'Maria Bendahara', password: pwDemo, role: 'bendahara' },
  })

  await prisma.user.upsert({
    where: { email: 'umat@gereja.id' },
    update: { role: 'jemaat', password: pwDemo },
    create: { email: 'umat@gereja.id', name: 'Yohanes Umat', password: pwDemo, role: 'jemaat' },
  })

  const uid = superAdmin.id

  // ---- Jadwal Misa ----
  const now = new Date()
  function futureDate(daysAhead: number, hour: number, minute = 0) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysAhead, hour, minute))
    return d
  }
  const jadwal = [
    { title: 'Misa Harian Pagi', scheduleDatetime: futureDate(1, 6, 0), location: 'Gereja Utama', presider: 'Romo Antonius Pr.', isRecurring: true, recurringDay: 'Senin–Sabtu', notes: 'Misa pagi setiap hari kerja.' },
    { title: 'Misa Mingguan I', scheduleDatetime: futureDate(2, 7, 0), location: 'Gereja Utama', presider: 'Romo Antonius Pr.', isRecurring: true, recurringDay: 'Minggu', notes: 'Misa Minggu pagi pertama.' },
    { title: 'Misa Mingguan II', scheduleDatetime: futureDate(2, 9, 0), location: 'Gereja Utama', presider: 'Romo Bonifasius Pr.', isRecurring: true, recurringDay: 'Minggu', notes: 'Misa Minggu kedua dengan paduan suara.' },
    { title: 'Misa Sore Sabtu', scheduleDatetime: futureDate(6, 17, 0), location: 'Gereja Utama', presider: 'Romo Bonifasius Pr.', isRecurring: true, recurringDay: 'Sabtu', notes: 'Misa antisipasi hari Minggu.' },
    { title: 'Misa & Devosi Jumat Pertama', scheduleDatetime: futureDate(4, 18, 0), location: 'Gereja Utama', presider: 'Romo Antonius Pr.', isRecurring: false, notes: 'Devosi kepada Hati Kudus Yesus.' },
    { title: 'Adorasi Ekaristi', scheduleDatetime: futureDate(3, 19, 0), location: 'Kapel Adorasi', presider: 'Romo Antonius Pr.', isRecurring: false, notes: 'Adorasi Sakramen Mahakudus.' },
  ]
  for (const j of jadwal) {
    await prisma.massSchedule.create({ data: { ...j, createdById: uid } })
  }

  // ---- Berita / Renungan / Pengumuman ----
  const berita = [
    { title: 'Renungan: Menjadi Terang bagi Sesama', category: 'renungan', excerpt: 'Sebuah refleksi tentang panggilan kita untuk menjadi terang di tengah dunia.', imageUrl: 'https://cdn.abacus.ai/images/a9dd9362-0a57-4a7e-b67e-47ae1532f587.png', content: 'Yesus bersabda, "Kamu adalah terang dunia." Sebagai umat beriman, kita dipanggil untuk memancarkan kasih Kristus melalui perbuatan baik sehari-hari. Marilah kita menjadi pembawa damai, pengharapan, dan kasih bagi setiap orang yang kita jumpai.\n\nDalam keheningan doa, mari kita renungkan bagaimana kita dapat menjadi terang yang lebih nyata bagi keluarga, tetangga, dan komunitas kita.' },
    { title: 'Pendalaman Doa Rosario Bersama', category: 'renungan', excerpt: 'Mari memperdalam devosi kepada Bunda Maria melalui doa Rosario.', imageUrl: 'https://cdn.abacus.ai/images/4d2c1796-4d95-4256-92ae-79d5f522b44b.png', content: 'Bulan Rosario mengajak kita untuk kembali kepada devosi yang sederhana namun penuh kuasa. Melalui setiap manik Rosario, kita merenungkan misteri kehidupan Kristus bersama Bunda Maria.\n\nKomunitas kita mengadakan doa Rosario bersama setiap hari selama bulan Oktober di lingkungan masing-masing.' },
    { title: 'Pengumuman: Kerja Bakti Lingkungan Gereja', category: 'pengumuman', excerpt: 'Diberitahukan kepada seluruh umat bahwa akan diadakan kerja bakti membersihkan lingkungan gereja.', imageUrl: 'https://cdn.abacus.ai/images/1a6546ec-171e-412f-ac37-ffd73ef2e7e8.png', content: 'Diberitahukan kepada seluruh umat bahwa akan diadakan kerja bakti membersihkan lingkungan gereja pada hari Sabtu mendatang pukul 07.00 WIB. Mohon partisipasi seluruh umat. Mari bergotong royong menjaga kebersihan rumah Tuhan.' },
    { title: 'Misa Syukur HUT Paroki ke-45', category: 'berita', excerpt: 'Paroki kita merayakan ulang tahun ke-45 dengan misa syukur agung.', imageUrl: 'https://cdn.abacus.ai/images/da341923-88d6-41c1-af9a-b59050421884.png', content: 'Dengan penuh syukur, Paroki St. Fransiskus Xaverius merayakan ulang tahun yang ke-45. Misa syukur agung dipimpin langsung oleh Bapak Uskup dan dihadiri oleh seluruh umat dari berbagai lingkungan.\n\nPerayaan ini menjadi momen untuk mengenang perjalanan iman komunitas kita selama hampir setengah abad.' },
    { title: 'Berita: Pelantikan Pengurus Dewan Paroki', category: 'berita', excerpt: 'Pengurus Dewan Paroki periode baru resmi dilantik.', imageUrl: 'https://cdn.abacus.ai/images/9e2013f8-f8d2-4b7d-8133-3297a5c27523.png', content: 'Pengurus Dewan Paroki periode baru telah resmi dilantik dalam misa Minggu lalu. Mari kita doakan agar para pengurus dapat mengemban tugas pelayanan dengan penuh tanggung jawab dan kasih.' },
  ]
  for (let i = 0; i < berita.length; i++) {
    const b = berita[i]
    await prisma.news.create({
      data: {
        title: b.title,
        slug: slug(b.title, i),
        excerpt: b.excerpt,
        content: b.content,
        imageUrl: b.imageUrl,
        category: b.category as any,
        status: 'published',
        authorId: uid,
        publishedAt: new Date(now.getTime() - i * 86400000),
      },
    })
  }

  // ---- OMK Events ----
  const events = [
    { title: 'Retret Rohani OMK', description: 'Retret rohani bagi orang muda Katolik untuk memperdalam iman dan keakraban. Kegiatan meliputi sesi refleksi, doa bersama, dan permainan kelompok.', eventDate: futureDate(14, 8, 0), location: 'Wisma Retret Pratista', registrationDeadline: futureDate(10, 23, 59), capacity: 50, imageUrl: 'https://cdn.abacus.ai/images/6547b784-35d1-4f92-9843-c5d98f754f9a.png', status: 'published' },
    { title: 'Latihan Musik & Koor OMK', description: 'Latihan rutin tim musik dan paduan suara OMK untuk pelayanan misa kaum muda. Terbuka bagi yang ingin bergabung.', eventDate: futureDate(5, 16, 0), location: 'Aula Paroki', registrationDeadline: futureDate(4, 23, 59), capacity: 30, imageUrl: 'https://cdn.abacus.ai/images/3d0fcf19-82ec-40c2-b779-978ee635ebf1.png', status: 'published' },
    { title: 'Turnamen Olahraga Antar Lingkungan', description: 'Pertandingan persahabatan futsal dan voli antar lingkungan OMK. Ajang mempererat persaudaraan kaum muda.', eventDate: futureDate(20, 7, 0), location: 'Lapangan Paroki', registrationDeadline: futureDate(16, 23, 59), capacity: 80, imageUrl: 'https://cdn.abacus.ai/images/3126491b-7995-4a45-98ca-5dd3bab0b7ba.png', status: 'published' },
    { title: 'Bakti Sosial OMK', description: 'Kegiatan bakti sosial membagikan sembako kepada warga kurang mampu di sekitar paroki.', eventDate: futureDate(25, 8, 0), location: 'Sekretariat Paroki', registrationDeadline: futureDate(22, 23, 59), capacity: 40, imageUrl: 'https://cdn.abacus.ai/images/d821beda-4f9a-4b1b-a1d4-6e2852f89b78.png', status: 'published' },
  ]
  for (const e of events) {
    await prisma.omkEvent.create({ data: { ...e, status: e.status as any, organizerId: uid } })
  }

  // ---- Gallery ----
  const galeri = [
    { title: 'Perayaan Ekaristi Mingguan', category: 'Liturgi', cloudStoragePath: 'https://cdn.abacus.ai/images/9e2013f8-f8d2-4b7d-8133-3297a5c27523.png' },
    { title: 'Paduan Suara Gereja', category: 'Liturgi', cloudStoragePath: 'https://cdn.abacus.ai/images/d78ed4bd-cf84-4b9b-8afa-911aee55d4a5.png' },
    { title: 'Kebersamaan OMK', category: 'OMK', cloudStoragePath: 'https://cdn.abacus.ai/images/f88360c6-b1d2-4ad5-af91-c1c0257ca076.png' },
    { title: 'Bakti Sosial Paroki', category: 'Sosial', cloudStoragePath: 'https://cdn.abacus.ai/images/d821beda-4f9a-4b1b-a1d4-6e2852f89b78.png' },
    { title: 'Sakramen Baptis', category: 'Sakramen', cloudStoragePath: 'https://cdn.abacus.ai/images/ab053c8a-4eee-4eb0-8ac4-5e6836ca3190.png' },
    { title: 'Perayaan Natal', category: 'Hari Raya', cloudStoragePath: 'https://cdn.abacus.ai/images/934cc01e-a713-47a0-b9fa-4b16d7c07170.png' },
  ]
  for (const g of galeri) {
    await prisma.galleryItem.create({
      data: { title: g.title, category: g.category, cloudStoragePath: g.cloudStoragePath, isPublic: true, uploadedById: uid },
    })
  }

  // ---- Financial Transactions ----
  const tx = [
    { type: 'pemasukan', amount: 4500000, description: 'Kolekte Misa Minggu I', category: 'Kolekte', status: 'published' },
    { type: 'pemasukan', amount: 2000000, description: 'Sumbangan Umat untuk Pembangunan', category: 'Sumbangan', status: 'published' },
    { type: 'pemasukan', amount: 1500000, description: 'Kolekte Misa Sabtu Sore', category: 'Kolekte', status: 'published' },
    { type: 'pengeluaran', amount: 800000, description: 'Pembelian Lilin & Perlengkapan Liturgi', category: 'Operasional', status: 'published' },
    { type: 'pengeluaran', amount: 1200000, description: 'Biaya Perawatan Gedung Gereja', category: 'Pemeliharaan', status: 'published' },
    { type: 'pengeluaran', amount: 500000, description: 'Konsumsi Kegiatan OMK', category: 'Kegiatan', status: 'published' },
    { type: 'pemasukan', amount: 3000000, description: 'Persembahan Syukur', category: 'Sumbangan', status: 'pending_review' },
    { type: 'pengeluaran', amount: 650000, description: 'Bantuan Bakti Sosial', category: 'Sosial', status: 'draft' },
  ]
  for (let i = 0; i < tx.length; i++) {
    const t = tx[i]
    await prisma.financialTransaction.create({
      data: {
        type: t.type as any,
        amount: t.amount,
        description: t.description,
        category: t.category,
        status: t.status as any,
        transactionDate: new Date(now.getTime() - i * 2 * 86400000),
        submittedById: uid,
        reviewedById: t.status === 'published' ? uid : null,
        reviewedAt: t.status === 'published' ? new Date() : null,
      },
    })
  }

  console.log('Seed selesai.')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
