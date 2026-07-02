# Buku Panduan Teknis Website
## Gereja St. Fransiskus Xaverius – Negeri Mertani

> Panduan lengkap untuk pengelola teknis (developer/IT) dalam memahami arsitektur, melakukan pemeliharaan, dan mengembangkan website gereja.

---

## Daftar Isi

1. Ringkasan Arsitektur
2. Struktur Direktori Proyek
3. Teknologi & Dependensi Utama
4. Skema Database (Prisma)
5. Sistem Autentikasi & Otorisasi
6. Sistem Peran & Hak Akses (RBAC)
7. API Routes — Referensi Lengkap
8. Penyimpanan File (Cloud Storage / S3)
9. Sistem Notifikasi Email
10. Audit Log — Sistem Pencatatan Aktivitas
11. Konfigurasi Lingkungan (.env)
12. Manajemen Database
13. Deployment & Build
14. Konfigurasi Tampilan & Desain
15. Troubleshooting Umum
16. Panduan Pengembangan Fitur Baru
17. Keamanan Aplikasi
18. Backup & Pemulihan Data

---

## 1. Ringkasan Arsitektur

Website ini dibangun sebagai aplikasi web modern (full-stack) dengan arsitektur berikut:

| Lapisan | Teknologi | Keterangan |
|---------|-----------|------------|
| Frontend | Next.js 14 (App Router) | Server-Side Rendering + Client Components |
| Styling | Tailwind CSS + CSS Variables | Palet hangat (cream, gold, terracotta, forest green) |
| Animasi | Framer Motion | Animasi scroll, transisi halaman |
| Backend | Next.js API Routes | RESTful API endpoints di `/api/*` |
| Database | PostgreSQL + Prisma ORM | Skema relasional, migrasi otomatis |
| Autentikasi | NextAuth.js (JWT strategy) | Session berbasis token, multi-role |
| Penyimpanan File | AWS S3 | Upload gambar via presigned URL |
| Email | Abacus.AI Notification API | Notifikasi pesan kontak & doa |
| Hosting | Abacus.AI Platform | Build otomatis, deployment ke subdomain |

### Diagram Alur Permintaan (Request Flow)

```
Browser → Next.js Server (SSR/API)
            ├── Prisma → PostgreSQL (data)
            ├── S3 (file upload/download)
            ├── NextAuth (autentikasi JWT)
            └── Notification API (email)
```

---

## 2. Struktur Direktori Proyek

```
web_gereja/
└── nextjs_space/
    ├── app/                          # App Router (halaman & API)
    │   ├── (public)/                  # Route group halaman publik
    │   │   ├── page.tsx               # Beranda
    │   │   ├── berita/                # Berita & Renungan
    │   │   │   ├── page.tsx           # Daftar berita
    │   │   │   └── [slug]/page.tsx    # Detail berita
    │   │   ├── jadwal/page.tsx        # Jadwal Misa
    │   │   ├── omk/page.tsx           # Kegiatan OMK
    │   │   ├── laporan-kas/page.tsx   # Transparansi Keuangan
    │   │   ├── galeri/page.tsx        # Galeri Foto
    │   │   ├── kontak/page.tsx        # Kontak & Permohonan Doa
    │   │   └── layout.tsx             # Layout publik (navbar + footer)
    │   ├── admin/                     # Dashboard Admin
    │   │   ├── page.tsx               # Dashboard KPI
    │   │   ├── berita/page.tsx        # Manajemen Berita
    │   │   ├── jadwal/page.tsx        # Manajemen Jadwal
    │   │   ├── omk/page.tsx           # Manajemen OMK
    │   │   ├── galeri/page.tsx        # Manajemen Galeri
    │   │   ├── keuangan/page.tsx      # Manajemen Keuangan
    │   │   ├── pesan/page.tsx         # Kelola Pesan
    │   │   ├── doa/page.tsx           # Kelola Permohonan Doa
    │   │   ├── pengguna/page.tsx      # Kelola Pengguna (Super Admin)
    │   │   ├── log/page.tsx           # Log Aktivitas (Super Admin)
    │   │   └── layout.tsx             # Layout admin (sidebar + guard)
    │   ├── api/                       # API Endpoints
    │   │   ├── auth/[...nextauth]/    # NextAuth handler
    │   │   ├── signup/route.ts        # Registrasi publik
    │   │   ├── admin/                 # API admin (dilindungi RBAC)
    │   │   │   ├── berita/route.ts
    │   │   │   ├── jadwal/route.ts
    │   │   │   ├── omk/route.ts
    │   │   │   ├── galeri/route.ts
    │   │   │   ├── keuangan/route.ts
    │   │   │   ├── pesan/route.ts
    │   │   │   ├── doa/route.ts
    │   │   │   └── pengguna/route.ts
    │   │   └── upload/                # Upload file
    │   │       ├── presigned/route.ts # Generate presigned URL
    │   │       └── view/route.ts      # Generate signed view URL
    │   ├── login/page.tsx             # Halaman login
    │   ├── register/page.tsx          # Halaman registrasi
    │   ├── globals.css                # CSS global + variabel warna
    │   ├── layout.tsx                 # Root layout
    │   └── providers.tsx              # SessionProvider + Toaster
    ├── components/
    │   ├── admin/                     # Komponen admin
    │   │   ├── sidebar.tsx            # Sidebar navigasi
    │   │   ├── admin-ui.tsx           # Header, Badge, EmptyState
    │   │   ├── berita-manager.tsx
    │   │   ├── jadwal-manager.tsx
    │   │   ├── omk-manager.tsx
    │   │   ├── galeri-manager.tsx
    │   │   ├── keuangan-manager.tsx
    │   │   ├── pesan-manager.tsx
    │   │   ├── doa-manager.tsx
    │   │   └── pengguna-manager.tsx
    │   ├── public/                    # Komponen publik
    │   │   ├── hero.tsx               # Hero section
    │   │   ├── navbar.tsx             # Navigasi atas
    │   │   ├── footer.tsx             # Footer
    │   │   └── count-up.tsx           # Animasi counter
    │   └── ui/                        # Komponen UI dasar (shadcn/ui)
    ├── lib/
    │   ├── db.ts                      # Prisma client instance
    │   ├── auth.ts                    # Konfigurasi NextAuth
    │   ├── rbac.ts                    # Role-Based Access Control
    │   ├── api-auth.ts                # Guard untuk API routes
    │   ├── audit.ts                   # Pencatatan audit log
    │   ├── queries.ts                 # Query keuangan (kas summary)
    │   ├── utils.ts                   # Utilitas (format tanggal, rupiah, slug)
    │   ├── s3.ts                      # Operasi S3 (upload, view, delete)
    │   └── aws-config.ts              # Konfigurasi AWS S3
    ├── prisma/
    │   └── schema.prisma              # Skema database
    ├── scripts/
    │   └── seed.ts                    # Data awal (seed)
    ├── types/
    │   └── next-auth.d.ts             # Type augmentation NextAuth
    ├── public/                        # Aset statis
    ├── tailwind.config.ts             # Konfigurasi Tailwind CSS
    ├── next.config.js                 # Konfigurasi Next.js
    ├── tsconfig.json                  # Konfigurasi TypeScript
    └── .env                           # Variabel lingkungan
```

---

## 3. Teknologi & Dependensi Utama

### Dependensi Inti

| Paket | Versi | Fungsi |
|-------|-------|--------|
| next | 14.x | Framework web full-stack |
| react | 18.x | Library UI |
| typescript | 5.x | Type safety |
| prisma / @prisma/client | 5.x | ORM & database client |
| next-auth | 4.x | Autentikasi |
| @next-auth/prisma-adapter | — | Adapter Prisma untuk NextAuth |
| bcryptjs | — | Hashing password |
| tailwindcss | 3.x | Utility-first CSS |
| framer-motion | — | Animasi |
| recharts | — | Grafik keuangan |
| @aws-sdk/client-s3 | — | AWS S3 SDK |
| @aws-sdk/s3-request-presigner | — | Presigned URL |
| react-hot-toast | — | Notifikasi toast |
| lucide-react | — | Ikon |

### Font

| Font | Variabel CSS | Penggunaan |
|------|-------------|------------|
| DM Sans | `--font-sans` | Teks body, UI umum |
| Playfair Display | `--font-display` | Heading, judul (serif) |
| JetBrains Mono | `--font-mono` | Kode, data numerik |

### Package Manager

**PENTING:** Selalu gunakan `yarn` (bukan npm) untuk instalasi paket:

```bash
cd web_gereja/nextjs_space
yarn add <nama-paket>
```

---

## 4. Skema Database (Prisma)

File skema: `prisma/schema.prisma`

### Enum

| Enum | Nilai | Digunakan Pada |
|------|-------|----------------|
| `Role` | super_admin, admin_konten, bendahara, jemaat | User.role |
| `ContentStatus` | draft, published, archived | News.status |
| `NewsCategory` | berita, renungan, pengumuman | News.category |
| `EventStatus` | draft, published, cancelled | OmkEvent.status |
| `TransactionType` | pemasukan, pengeluaran | FinancialTransaction.type |
| `TransactionStatus` | draft, pending_review, published, rejected | FinancialTransaction.status |
| `SubmissionStatus` | baru, dibaca, selesai | ContactMessage.status, PrayerRequest.status |

### Tabel Utama

#### User
Menyimpan semua akun pengguna (admin & jemaat).

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| email | String (unique) | Alamat email |
| name | String? | Nama tampilan |
| password | String | Hash bcrypt |
| role | Role | Peran pengguna |
| lastLogin | DateTime? | Waktu login terakhir |
| createdAt | DateTime | Waktu pembuatan |

#### News
Berita, renungan, dan pengumuman.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| title | String | Judul |
| slug | String (unique) | URL-friendly identifier |
| excerpt | String? | Ringkasan |
| content | Text | Isi lengkap |
| imageUrl | String? | URL gambar header |
| category | NewsCategory | Kategori |
| status | ContentStatus | Status publikasi |
| authorId | String? | FK → User |
| publishedAt | DateTime? | Tanggal publikasi |

#### MassSchedule
Jadwal misa dan kegiatan liturgi.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| title | String | Nama misa |
| scheduleDatetime | DateTime | Tanggal & jam |
| location | String | Lokasi |
| presider | String? | Pemimpin misa |
| isRecurring | Boolean | Apakah rutin |
| recurringDay | String? | Hari rutin (misal: "Minggu") |

#### OmkEvent
Kegiatan Orang Muda Katolik.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| title | String | Judul kegiatan |
| description | Text | Deskripsi |
| eventDate | DateTime | Tanggal kegiatan |
| location | String? | Lokasi |
| registrationDeadline | DateTime? | Batas pendaftaran |
| capacity | Int? | Kapasitas peserta |
| status | EventStatus | Status |
| rsvps | OmkRsvp[] | Relasi pendaftaran |

#### OmkRsvp
Pendaftaran peserta kegiatan OMK.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| eventId | String | FK → OmkEvent |
| name | String | Nama peserta |
| email | String | Email peserta |
| phone | String? | Nomor telepon |

#### GalleryItem
Foto galeri gereja.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| title | String | Judul foto |
| cloudStoragePath | String | Path S3 atau URL eksternal |
| isPublic | Boolean | Akses publik |
| category | String? | Kategori (Liturgi, OMK, dll) |

#### FinancialTransaction
Transaksi keuangan gereja dengan workflow persetujuan.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| type | TransactionType | Pemasukan / pengeluaran |
| amount | Decimal(14,2) | Jumlah (Rupiah) |
| description | String | Keterangan |
| category | String? | Kategori (Kolekte, Sumbangan, dll) |
| status | TransactionStatus | Status persetujuan |
| submittedById | String? | FK → User (pembuat) |
| reviewedById | String? | FK → User (reviewer) |
| reviewNote | String? | Catatan review |
| reviewedAt | DateTime? | Waktu review |

#### ContactMessage
Pesan kontak dari pengunjung.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| name, email | String | Info pengirim |
| subject | String? | Subjek |
| message | Text | Isi pesan |
| status | SubmissionStatus | Status baca |

#### PrayerRequest
Permohonan doa dari umat.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| name | String | Nama |
| category | String? | Kategori doa |
| request | Text | Isi permohonan |
| isAnonymous | Boolean | Anonim atau tidak |
| status | SubmissionStatus | Status |

#### AuditLog
Catatan seluruh aktivitas admin.

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | String (cuid) | Primary key |
| entityType | String | Entitas (News, User, dll) |
| entityId | String? | ID entitas |
| action | String | Aksi (create, update, delete, review) |
| performedById | String? | FK → User (pelaku) |
| details | Text? | Detail perubahan (JSON) |
| createdAt | DateTime | Waktu |

### Index Database

Index yang sudah dibuat untuk optimasi query:

- `News`: `[status, category]`, `[publishedAt]`
- `MassSchedule`: `[scheduleDatetime]`
- `OmkEvent`: `[status, eventDate]`
- `OmkRsvp`: `[eventId]`
- `GalleryItem`: `[createdAt]`
- `FinancialTransaction`: `[status, type]`, `[transactionDate]`
- `ContactMessage`: `[status]`
- `PrayerRequest`: `[status]`
- `AuditLog`: `[entityType]`, `[createdAt]`

---

## 5. Sistem Autentikasi & Otorisasi

### Konfigurasi (`lib/auth.ts`)

- **Provider:** `CredentialsProvider` (email + password)
- **Strategy:** JWT (JSON Web Token) — tidak menyimpan session di database
- **Password hashing:** bcrypt (10 salt rounds)
- **Halaman login custom:** `/login`

### Alur Autentikasi

```
1. User mengisi email + password di /login
2. NextAuth memanggil authorize() di CredentialsProvider
3. authorize() mencari user di database, bandingkan password hash
4. Jika valid → buat JWT token berisi {id, email, name, role}
5. JWT disimpan di cookie httpOnly
6. Setiap request → middleware/getServerSession membaca JWT
```

### Callback JWT & Session

```typescript
// JWT callback — menyisipkan id dan role ke token
async jwt({ token, user }) {
  if (user) {
    token.id = user.id
    token.role = user.role
  }
  return token
}

// Session callback — menyisipkan id dan role ke session.user
async session({ session, token }) {
  session.user.id = token.id
  session.user.role = token.role
  return session
}
```

### Proteksi Halaman Admin

File `app/admin/layout.tsx` melakukan pengecekan:
1. `getServerSession(authOptions)` — apakah user sudah login?
2. `isAdminRole(session.user.role)` — apakah punya peran admin?
3. Jika tidak → redirect ke `/login` atau `/`

---

## 6. Sistem Peran & Hak Akses (RBAC)

File: `lib/rbac.ts`

### Peran (Role)

| Peran | Label | Deskripsi |
|-------|-------|-----------|
| `super_admin` | Super Admin | Akses penuh ke semua fitur |
| `admin_konten` | Admin Konten | Kelola berita, jadwal, galeri, OMK, pesan, doa |
| `bendahara` | Bendahara | Kelola keuangan (buat & ajukan transaksi) |
| `jemaat` | Jemaat | Akses halaman publik + RSVP |

### Fungsi Otorisasi

```typescript
canManageContent(role)  // true jika super_admin ATAU admin_konten
canManageFinance(role)  // true jika super_admin ATAU bendahara
isSuperAdmin(role)      // true jika super_admin
isAdminRole(role)       // true jika super_admin, admin_konten, ATAU bendahara
```

### Matriks Akses Menu Admin

| Menu | super_admin | admin_konten | bendahara |
|------|:-----------:|:------------:|:---------:|
| Dashboard | ✅ | ✅ | ✅ |
| Berita | ✅ | ✅ | ❌ |
| Jadwal | ✅ | ✅ | ❌ |
| OMK | ✅ | ✅ | ❌ |
| Galeri | ✅ | ✅ | ❌ |
| Keuangan | ✅ | ❌ | ✅ |
| Pesan | ✅ | ✅ | ❌ |
| Doa | ✅ | ✅ | ❌ |
| Pengguna | ✅ | ❌ | ❌ |
| Log | ✅ | ❌ | ❌ |

### API Route Guards (`lib/api-auth.ts`)

Setiap API admin dilindungi oleh fungsi guard:

```typescript
requireContent(req)   // Harus canManageContent → 401/403 jika gagal
requireFinance(req)   // Harus canManageFinance → 401/403 jika gagal
requireSuper(req)     // Harus isSuperAdmin → 401/403 jika gagal
requireAdmin(req)     // Harus isAdminRole → 401/403 jika gagal
```

---

## 7. API Routes — Referensi Lengkap

### Konvensi Umum

- Semua response dalam format JSON
- Sukses: `{ ok: true, ... }`
- Error: `{ error: "pesan error" }`
- Semua endpoint admin memerlukan autentikasi + otorisasi
- Semua aksi admin dicatat di audit log

### Endpoint Publik

| Method | Path | Fungsi |
|--------|------|--------|
| GET | `/api/auth/[...nextauth]` | Handler autentikasi NextAuth |
| POST | `/api/auth/[...nextauth]` | Login, callback, dll |
| POST | `/api/signup` | Registrasi akun baru (role: jemaat) |
| POST | `/api/kontak` | Kirim pesan kontak (+ notifikasi email) |
| POST | `/api/doa` | Kirim permohonan doa (+ notifikasi email) |
| POST | `/api/omk/rsvp` | Daftar kegiatan OMK |

### Endpoint Admin — Berita (`/api/admin/berita`)

| Method | Guard | Fungsi |
|--------|-------|--------|
| POST | requireContent | Buat berita baru |
| PUT | requireContent | Update berita (judul, konten, status, dll) |
| DELETE | requireContent | Hapus berita |

**Body POST/PUT:**
```json
{
  "id": "...",           // hanya untuk PUT
  "title": "Judul",
  "content": "Isi berita...",
  "excerpt": "Ringkasan",
  "category": "berita|renungan|pengumuman",
  "status": "draft|published",
  "imageUrl": "https://cdn.smartslider3.com/wp-content/uploads/2020/06/newsslider-780x410.png"
}
```

### Endpoint Admin — Jadwal (`/api/admin/jadwal`)

| Method | Guard | Fungsi |
|--------|-------|--------|
| POST | requireContent | Buat jadwal baru |
| PUT | requireContent | Update jadwal |
| DELETE | requireContent | Hapus jadwal |

### Endpoint Admin — OMK (`/api/admin/omk`)

| Method | Guard | Fungsi |
|--------|-------|--------|
| POST | requireContent | Buat kegiatan OMK |
| PUT | requireContent | Update kegiatan |
| DELETE | requireContent | Hapus kegiatan |

### Endpoint Admin — Galeri (`/api/admin/galeri`)

| Method | Guard | Fungsi |
|--------|-------|--------|
| POST | requireContent | Tambah foto ke galeri |
| DELETE | requireContent | Hapus foto (+ hapus file di S3) |

### Endpoint Admin — Keuangan (`/api/admin/keuangan`)

| Method | Guard | Fungsi |
|--------|-------|--------|
| POST | requireFinance | Buat transaksi baru (draft) |
| PUT (update) | requireFinance | Update data transaksi |
| PUT (submit) | requireFinance | Ajukan untuk review (draft → pending_review) |
| PUT (review) | requireSuper | Setujui/tolak transaksi (pending_review → published/rejected) |
| DELETE | requireFinance | Hapus transaksi |

**Workflow Keuangan:**
```
Bendahara: Buat (draft) → Ajukan (pending_review)
Super Admin: Review → Setujui (published) / Tolak (rejected)
Super Admin juga bisa: Buat & langsung publish
```

### Endpoint Admin — Pesan (`/api/admin/pesan`)

| Method | Guard | Fungsi |
|--------|-------|--------|
| PUT | requireContent | Update status pesan (baru/dibaca/selesai) |
| DELETE | requireContent | Hapus pesan |

### Endpoint Admin — Doa (`/api/admin/doa`)

| Method | Guard | Fungsi |
|--------|-------|--------|
| PUT | requireContent | Update status doa (baru/didoakan/selesai) |
| DELETE | requireContent | Hapus permohonan doa |

### Endpoint Admin — Pengguna (`/api/admin/pengguna`)

| Method | Guard | Fungsi |
|--------|-------|--------|
| POST | requireSuper | Buat akun pengguna baru |
| PUT | requireSuper | Update data pengguna (nama, peran, password) |
| DELETE | requireSuper | Hapus akun (tidak bisa hapus akun sendiri) |

### Endpoint Upload (`/api/upload/*`)

| Method | Path | Guard | Fungsi |
|--------|------|-------|--------|
| POST | `/api/upload/presigned` | requireContent | Generate presigned URL untuk upload ke S3 |
| GET | `/api/upload/view` | requireAdmin | Generate signed URL untuk melihat file |

---

## 8. Penyimpanan File (Cloud Storage / S3)

### Arsitektur Upload

```
1. Client minta presigned URL → POST /api/upload/presigned
2. Server generate presigned URL dari S3 → kirim ke client
3. Client upload langsung ke S3 menggunakan presigned URL
4. Client simpan cloud_storage_path ke database
```

### File Terkait

- `lib/aws-config.ts` — Konfigurasi S3 client & bucket
- `lib/s3.ts` — Fungsi upload, view, delete

### Fungsi Utama

```typescript
// Generate URL untuk upload (berlaku 1 jam)
generatePresignedUploadUrl(fileName, contentType, isPublic)
→ { uploadUrl, cloud_storage_path }

// Generate URL untuk melihat file (berlaku 1 jam)
getFileUrl(cloud_storage_path, contentType, isPublic)
→ string (URL)

// Hapus file dari S3
deleteFile(cloud_storage_path)
```

### Konvensi Path

- File publik: `{prefix}public/uploads/{timestamp}-{filename}`
- File privat: `{prefix}uploads/{timestamp}-{filename}`

### Catatan Penting

- Maksimum ukuran file single-part upload: **100 MB**
- Presigned URL berlaku **1 jam**
- Jangan simpan signed URL di database — selalu generate baru saat dibutuhkan
- GalleryItem bisa menyimpan URL eksternal (cek prefix `http`) atau S3 key

---

## 9. Sistem Notifikasi Email

### Konfigurasi

Dua tipe notifikasi sudah terdaftar:

| Tipe | Environment Variable | Tujuan |
|------|---------------------|--------|
| Pesan Kontak Baru | `NOTIF_ID_PESAN_KONTAK_BARU` | Admin diberitahu saat ada pesan kontak masuk |
| Permohonan Doa Baru | `NOTIF_ID_PERMOHONAN_DOA_BARU` | Admin diberitahu saat ada permohonan doa masuk |

Email dikirim ke alamat admin yang terdaftar di platform.

### Cara Kerja

1. Pengunjung mengisi form kontak atau permohonan doa
2. Data disimpan ke database
3. API memanggil `sendNotificationEmail()` dengan notification_id yang sesuai
4. Email dikirim ke admin melalui Abacus.AI Notification API

### Menambah Notifikasi Baru

Jika ingin menambah tipe notifikasi baru, gunakan tool `register_notification_type` di platform, lalu gunakan notification_id yang dihasilkan di kode.

---

## 10. Audit Log — Sistem Pencatatan Aktivitas

File: `lib/audit.ts`

### Fungsi

```typescript
writeAudit({
  entityType: string,       // "News", "User", "FinancialTransaction", dll
  entityId?: string,        // ID entitas yang diubah
  action: 'create' | 'update' | 'delete' | 'review',
  performedById?: string,   // ID user yang melakukan aksi
  details?: any             // Data tambahan (disimpan sebagai JSON)
})
```

### Entitas yang Dicatat

Semua operasi CRUD di admin:
- News, MassSchedule, OmkEvent, GalleryItem
- FinancialTransaction (termasuk review/approve/reject)
- ContactMessage, PrayerRequest
- User (buat, ubah, hapus)

### Mengakses Log

- Via UI: Menu **Log Aktivitas** (hanya Super Admin)
- Via database: Tabel `AuditLog`, diurutkan `createdAt DESC`
- Menampilkan 100 entri terbaru

---

## 11. Konfigurasi Lingkungan (.env)

File: `nextjs_space/.env`

### Variabel yang Diperlukan

| Variabel | Deskripsi | Contoh |
|----------|-----------|--------|
| `DATABASE_URL` | Connection string PostgreSQL | `postgresql://user:pass@host:5432/db` |
| `NEXTAUTH_SECRET` | Secret untuk enkripsi JWT | (auto-generated, jangan diubah) |
| `NEXTAUTH_URL` | URL aplikasi | (auto-configured per environment) |
| `AWS_ACCESS_KEY_ID` | AWS access key | (auto-configured) |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | (auto-configured) |
| `AWS_REGION` | Region S3 | `us-east-1` |
| `AWS_BUCKET_NAME` | Nama bucket S3 | (auto-configured) |
| `AWS_FOLDER_PREFIX` | Prefix folder di bucket | (auto-configured) |
| `ABACUSAI_API_KEY` | API key untuk notifikasi | (auto-configured) |
| `NOTIF_ID_PESAN_KONTAK_BARU` | ID notifikasi pesan | (auto-configured) |
| `NOTIF_ID_PERMOHONAN_DOA_BARU` | ID notifikasi doa | (auto-configured) |

### Catatan Penting

- **NEXTAUTH_URL** diatur otomatis oleh platform — jangan set manual
- Semua variabel AWS & ABACUSAI dikelola platform — jangan diubah kecuali diminta
- Database URL sama untuk development dan production (shared database)
- Jangan pernah commit file `.env` ke version control

---

## 12. Manajemen Database

### Perintah Prisma

```bash
cd web_gereja/nextjs_space

# Sinkronkan skema ke database (tanpa migrasi formal)
yarn prisma db push

# Generate Prisma client setelah perubahan skema
yarn prisma generate

# Jalankan seed data
yarn ts-node scripts/seed.ts

# Buka Prisma Studio (GUI database)
yarn prisma studio
```

### Mengubah Skema Database

**PERINGATAN PENTING:**

1. **Jangan pernah** gunakan `--force-reset` atau `--accept-data-loss` — ini akan menghapus semua data produksi
2. Selalu buat perubahan yang **kompatibel** (tambah kolom baru dengan default, jangan hapus/rename kolom yang ada)
3. Database **di-share** antara development dan production — perubahan langsung berdampak pada situs live

### Langkah Mengubah Skema dengan Aman

```
1. Edit prisma/schema.prisma
2. Tambahkan kolom baru dengan nilai default atau opsional (?)
3. Jalankan: yarn prisma db push
4. Jalankan: yarn prisma generate
5. Update kode aplikasi sesuai skema baru
6. Test & deploy
```

### Contoh Perubahan Aman

```prisma
// ✅ AMAN — menambah kolom opsional
model News {
  // ... kolom existing ...
  viewCount  Int  @default(0)   // kolom baru dengan default
  tags       String?             // kolom baru opsional
}

// ❌ BERBAHAYA — menghapus/rename kolom
// Jangan lakukan tanpa migrasi data yang proper!
```

### Seed Data

File: `scripts/seed.ts`

- Menggunakan `upsert` untuk menghindari duplikasi
- **Jangan** tambahkan perintah delete di seed script
- Untuk menambah data awal, modifikasi file ini (jangan buat file baru)

---

## 13. Deployment & Build

### Proses Build

Aplikasi di-build sebagai **standalone** output:

```
next build → .build/standalone/ → tar.gz → deploy
```

### Aturan Deployment

1. **Tidak ada dependensi sistem** — hanya Node.js yang tersedia di production
2. **Gunakan relative path** — struktur direktori production berbeda dari development
3. **File harus di dalam proyek** — file di luar `nextjs_space/` tidak akan ter-deploy
4. **Aset statis** taruh di folder `public/` untuk ter-deploy otomatis

### Cara Deploy

Deployment dilakukan melalui platform Abacus.AI:
1. Pastikan build berhasil tanpa error
2. Gunakan fitur deploy di platform
3. Aplikasi akan tersedia di hostname yang dikonfigurasi

### Variabel Lingkungan di Production

- Semua variabel dari `.env` otomatis ter-load saat deployment
- `NEXTAUTH_URL` diatur otomatis ke hostname production
- Perubahan `.env` memerlukan re-deployment untuk diterapkan

---

## 14. Konfigurasi Tampilan & Desain

### Palet Warna (CSS Variables)

File: `app/globals.css`

| Variabel | Nilai HSL | Warna | Penggunaan |
|----------|-----------|-------|------------|
| `--background` | 40 38% 97% | Cream terang | Latar belakang utama |
| `--foreground` | 25 30% 16% | Cokelat tua | Teks utama |
| `--primary` | 32 60% 46% | Amber / Gold | Tombol, link, aksen utama |
| `--accent` | 158 35% 28% | Forest green | Aksen sekunder |
| `--secondary` | 35 30% 92% | Cream muda | Latar belakang sekunder |
| `--muted` | 35 25% 93% | Abu cream | Elemen non-aktif |
| `--destructive` | 0 72% 48% | Merah | Tombol hapus, error |
| `--border` | 32 20% 86% | Cream gelap | Garis pembatas |

### Mengubah Tema Warna

Untuk mengubah palet warna keseluruhan:

1. Edit variabel CSS di `app/globals.css` bagian `:root { }`
2. Nilai menggunakan format HSL tanpa fungsi `hsl()` (contoh: `32 60% 46%`)
3. Pastikan kontras teks cukup (gunakan tool seperti WebAIM Contrast Checker)
4. Periksa juga variabel `--chart-*` untuk warna grafik keuangan

### Mengubah Font

1. Edit import font di `app/layout.tsx`
2. Update variabel `--font-sans`, `--font-display`, `--font-mono` di `tailwind.config.ts`
3. Pastikan font tersedia dari Google Fonts

### Komponen UI

Komponen dasar menggunakan pola **shadcn/ui** di folder `components/ui/`. Referensi styling ada di `STYLE_GUIDE.md`.

---

## 15. Troubleshooting Umum

### Build Error: Type Error

```bash
# Periksa error TypeScript
yarn tsc --noEmit

# Perbaiki type mismatch sesuai pesan error
```

### Prisma Client Outdated

Jika ada perubahan skema dan client belum di-generate:

```bash
yarn prisma generate
```

### Database Connection Error

- Periksa `DATABASE_URL` di `.env`
- Pastikan database server bisa diakses
- Cek batas koneksi (max 25 concurrent connections)
- Gunakan satu instance PrismaClient (sudah dikonfigurasi di `lib/db.ts`)

### Upload File Gagal

- Periksa variabel AWS di `.env`
- Pastikan ukuran file ≤ 100 MB
- Periksa content-type file (harus sesuai)
- Cek log server untuk error S3

### Halaman Admin Redirect ke Login

- Cek apakah `NEXTAUTH_SECRET` sudah di-set
- Pastikan cookie browser tidak terblokir
- Cek role user di database — harus `super_admin`, `admin_konten`, atau `bendahara`

### Hydration Mismatch Warning

- Jangan gunakan `new Date()`, `Math.random()`, atau API browser di render server
- Bungkus logika browser-specific dalam `useEffect`
- Gunakan format tanggal UTC-based (sudah dikonfigurasi di `lib/utils.ts`)

### Email Notifikasi Tidak Terkirim

- Periksa `ABACUSAI_API_KEY` di `.env`
- Periksa notification ID environment variables
- Cek log server untuk response error dari API notifikasi

---

## 16. Panduan Pengembangan Fitur Baru

### Menambah Halaman Publik Baru

```
1. Buat file: app/(public)/nama-halaman/page.tsx
2. Halaman otomatis menggunakan layout publik (navbar + footer)
3. Tambahkan link di navbar (components/public/navbar.tsx)
4. Gunakan Server Component untuk data fetching
5. Gunakan Client Component untuk interaktivitas ("use client")
```

### Menambah Modul Admin Baru

```
1. Buat API route: app/api/admin/nama-modul/route.ts
   - Gunakan guard dari lib/api-auth.ts
   - Tambahkan writeAudit() untuk setiap aksi
2. Buat Client Component: components/admin/nama-manager.tsx
   - Impor AdminHeader, StatusBadge, EmptyState dari admin-ui.tsx
3. Buat halaman admin: app/admin/nama-modul/page.tsx
   - Fetch data via Prisma (Server Component)
   - Render manager component (Client Component)
4. Tambahkan navigasi di sidebar (components/admin/sidebar.tsx)
   - Sesuaikan dengan RBAC
5. Jika perlu model baru, tambahkan di prisma/schema.prisma
```

### Menambah API Route Baru

Template:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireContent } from '@/lib/api-auth'  // atau guard lain
import { writeAudit } from '@/lib/audit'

export async function POST(req: NextRequest) {
  const g = await requireContent()               // cek otorisasi
  if (!g.ok) return NextResponse.json(
    { error: 'Unauthorized' }, { status: g.status }
  )

  try {
    const body = await req.json()
    // ... logika bisnis ...

    const result = await prisma.model.create({ data: { ... } })

    await writeAudit({
      entityType: 'NamaModel',
      entityId: result.id,
      action: 'create',
      performedById: g.userId,
    })

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message }, { status: 500 }
    )
  }
}
```

### Konvensi Kode

- **Bahasa UI:** Semua teks tampilan dalam Bahasa Indonesia
- **Format tanggal:** Gunakan fungsi dari `lib/utils.ts` (UTC-based)
- **Format mata uang:** Gunakan `formatRupiah()` dari `lib/utils.ts`
- **Slug:** Gunakan `slugify()` dari `lib/utils.ts`
- **Komponen UI:** Gunakan/modifikasi komponen dari `components/ui/` (pola shadcn)
- **Animasi:** Gunakan Framer Motion untuk animasi scroll/transisi
- **Ikon:** Gunakan `lucide-react`
- **Toast:** Gunakan `react-hot-toast` untuk notifikasi

---

## 17. Keamanan Aplikasi

### Proteksi yang Sudah Diterapkan

| Layer | Mekanisme |
|-------|----------|
| Autentikasi | JWT via NextAuth, httpOnly cookies |
| Otorisasi | RBAC (role-based) di setiap API route |
| Password | bcrypt hashing (10 rounds) |
| Upload | Presigned URL (tidak lewat server) |
| Audit | Semua aksi admin dicatat |
| Input | Sanitasi input di API routes |
| Session | JWT expiry, validasi setiap request |

### Best Practice

1. **Jangan expose API key** di client-side code — semua secret hanya di server
2. **Selalu gunakan guard** di API route baru — jangan biarkan endpoint tanpa proteksi
3. **Validasi input** di setiap API route — jangan percaya data dari client
4. **Jangan simpan signed URL** di database — selalu generate baru
5. **Ganti password default** segera setelah deployment pertama
6. **Pantau audit log** secara berkala untuk deteksi aktivitas mencurigakan
7. **Update dependencies** secara berkala untuk patch keamanan

### Password Policy

- Password di-hash dengan bcrypt (10 salt rounds)
- Tidak ada enforcement panjang minimum di kode saat ini
- Disarankan: minimal 8 karakter, kombinasi huruf & angka
- Super Admin dapat mengubah password user melalui menu Pengguna

---

## 18. Backup & Pemulihan Data

### Database

- Database di-host oleh platform Abacus.AI
- Backup otomatis dikelola oleh platform
- Untuk backup manual, gunakan Prisma Studio atau akses database langsung
- Checkpoint sistem tersedia melalui platform untuk rollback

### File Storage (S3)

- File yang di-upload disimpan di AWS S3
- S3 memiliki durability 99.999999999% (11 nines)
- Tidak perlu backup manual untuk file

### Kode Aplikasi

- Kode dikelola melalui sistem versioning internal platform
- Setiap checkpoint menyimpan snapshot kode
- Bisa di-restore ke checkpoint sebelumnya jika diperlukan

### Langkah Pemulihan Darurat

```
1. Identifikasi masalah (cek log server)
2. Jika masalah kode → restore ke checkpoint terakhir yang stabil
3. Jika masalah database → hubungi admin platform untuk restore snapshot
4. Jika masalah file → file S3 umumnya aman, cek path di database
5. Deploy ulang setelah pemulihan
```

---

## Lampiran A: Utilitas (lib/utils.ts)

### Fungsi yang Tersedia

```typescript
// Gabungkan class CSS (Tailwind merge)
cn(...inputs: ClassValue[]): string

// Format angka sebagai Rupiah
formatRupiah(value: number | string | null): string
// Output: "Rp1.500.000"

// Format tanggal Indonesia
formatTanggal(date: Date | string, withDay?: boolean): string
// Output: "25 Desember 2025" atau "Rabu, 25 Desember 2025"

// Format jam
formatJam(date: Date | string): string
// Output: "07.30"

// Format tanggal + jam
formatTanggalJam(date: Date | string): string
// Output: "Rabu, 25 Desember 2025 • 07.30 WIB"

// Generate slug URL-friendly
slugify(text: string): string
// Output: "judul-berita-abc123"
```

---

## Lampiran B: Daftar File Penting

| File | Fungsi | Kapan Diubah |
|------|--------|-------------|
| `prisma/schema.prisma` | Skema database | Saat tambah/ubah model |
| `lib/auth.ts` | Konfigurasi autentikasi | Jarang (stabil) |
| `lib/rbac.ts` | Definisi peran & hak akses | Saat tambah peran baru |
| `lib/api-auth.ts` | Guard API routes | Saat tambah guard baru |
| `lib/audit.ts` | Pencatatan audit log | Jarang (stabil) |
| `lib/utils.ts` | Utilitas format | Saat tambah helper baru |
| `lib/s3.ts` | Operasi penyimpanan file | Jarang (stabil) |
| `app/globals.css` | Tema warna & variabel CSS | Saat ubah desain |
| `tailwind.config.ts` | Konfigurasi Tailwind | Saat ubah font/warna |
| `next.config.js` | Konfigurasi Next.js | Jarang |
| `components/admin/sidebar.tsx` | Navigasi admin | Saat tambah menu |
| `scripts/seed.ts` | Data awal | Saat tambah data demo |

---

## Lampiran C: Checklist Maintenance Rutin

- [ ] Periksa audit log untuk aktivitas tidak biasa (mingguan)
- [ ] Periksa status pesan kontak & permohonan doa yang belum diproses
- [ ] Pastikan transaksi keuangan pending_review sudah di-review
- [ ] Periksa penggunaan storage S3 (bulanan)
- [ ] Update password pengguna admin yang sudah lama tidak diganti (per 3 bulan)
- [ ] Periksa error di log server (mingguan)
- [ ] Backup manual data keuangan penting (bulanan)
- [ ] Test fitur utama setelah setiap deployment baru

---

*Dokumen ini disiapkan untuk pengelola teknis website Gereja St. Fransiskus Xaverius — Negeri Mertani. Terakhir diperbarui: Juli 2026.*
