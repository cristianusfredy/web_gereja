# Buku Panduan Manajemen Website
## Gereja St. Fransiskus Xaverius – Negeri Mertani

> Panduan lengkap untuk pengurus website dalam mengelola konten, keuangan, umat, dan keamanan aplikasi.

---

## Daftar Isi

1. Pengenalan Website
2. Cara Masuk (Login) & Akun Pengelola
3. Peran & Hak Akses (Sistem Keamanan)
4. Mengenal Dashboard Admin
5. Panduan Modul per Menu
   - 5.1 Berita & Renungan
   - 5.2 Jadwal Misa
   - 5.3 Kegiatan OMK
   - 5.4 Galeri
   - 5.5 Keuangan (Transparansi Kas)
   - 5.6 Pesan Kontak
   - 5.7 Permohonan Doa
   - 5.8 Pengguna
   - 5.9 Log Aktivitas
6. Alur Kerja Persetujuan Keuangan
7. Praktik Keamanan yang Dianjurkan
8. Tanya Jawab & Pemecahan Masalah

---

## 1. Pengenalan Website

Website ini adalah pusat informasi digital resmi Gereja St. Fransiskus Xaverius – Negeri Mertani. Website terbagi menjadi dua bagian:

- **Halaman Publik** — yang dapat diakses seluruh umat tanpa perlu login. Berisi informasi misa, berita, renungan, kegiatan OMK, galeri, laporan kas, formulir doa, dan kontak.
- **Panel Admin** — area pengelolaan internal (di alamat `/admin`) yang hanya bisa diakses oleh pengurus dengan akun dan peran tertentu.

### Halaman Publik yang Tersedia

| Menu | Alamat | Isi |
|------|--------|-----|
| Beranda | `/` | Info misa terdekat, berita terbaru, ringkasan kas |
| Berita & Renungan | `/berita` | Artikel, renungan, dan pengumuman |
| Jadwal Misa | `/jadwal` | Jadwal misa harian dan mingguan |
| Kegiatan OMK | `/omk` | Kegiatan orang muda + pendaftaran (RSVP) |
| Galeri | `/galeri` | Foto dan dokumentasi kegiatan |
| Laporan Kas | `/laporan-kas` | Transparansi keuangan paroki |
| Kontak | `/kontak` | Formulir pesan & permohonan doa |

---

## 2. Cara Masuk (Login) & Akun Pengelola

### Langkah Login

1. Buka alamat website, lalu tambahkan `/login` di belakang alamat (contoh: `namawebsite.com/login`).
2. Masukkan **Email** dan **Kata Sandi** akun Anda.
3. Klik tombol **Masuk**.
4. Setelah berhasil, Anda akan diarahkan ke Panel Admin di `/admin`.

### Akun Default (Bawaan)

Berikut akun yang telah disiapkan pada sistem. **Segera ganti kata sandi** setelah login pertama demi keamanan.

| Peran | Email | Kata Sandi Awal |
|-------|-------|-----------------|
| Super Admin | `john@doe.com` | `johndoe123` |
| Admin Konten | `konten@gereja.id` | `gereja123` |
| Bendahara | `bendahara@gereja.id` | `gereja123` |
| Jemaat | `umat@gereja.id` | `gereja123` |

> **Penting:** Akun Super Admin memiliki kendali penuh. Jaga kerahasiaan kata sandinya. Disarankan mengubah email dan kata sandi default ini melalui menu **Pengguna**.

---

## 3. Peran & Hak Akses (Sistem Keamanan)

Website menggunakan sistem **Kendali Akses Berbasis Peran (RBAC)**. Setiap pengguna diberi satu peran yang menentukan menu dan tindakan apa saja yang boleh dilakukan.

| Peran | Deskripsi Singkat | Hak Akses |
|-------|-------------------|-----------|
| **Super Admin** | Pengelola tertinggi | Semua menu, mengelola pengguna, menyetujui keuangan, melihat log |
| **Admin Konten** | Pengelola konten | Berita, Jadwal, OMK, Galeri, Pesan, Doa |
| **Bendahara** | Pengelola keuangan | Mengajukan & mengelola transaksi kas (perlu persetujuan Super Admin) |
| **Jemaat** | Umat terdaftar | Akses fitur umat (mis. RSVP kegiatan) — tanpa akses panel admin |

### Ringkasan Kewenangan per Menu

| Menu Admin | Super Admin | Admin Konten | Bendahara |
|------------|:-----------:|:------------:|:---------:|
| Dashboard | ✅ | ✅ | ✅ |
| Berita & Renungan | ✅ | ✅ | ❌ |
| Jadwal Misa | ✅ | ✅ | ❌ |
| Kegiatan OMK | ✅ | ✅ | ❌ |
| Galeri | ✅ | ✅ | ❌ |
| Keuangan | ✅ (setujui) | ❌ | ✅ (ajukan) |
| Pesan Kontak | ✅ | ✅ | ❌ |
| Permohonan Doa | ✅ | ✅ | ❌ |
| Pengguna | ✅ | ❌ | ❌ |
| Log Aktivitas | ✅ | ❌ | ❌ |

---

## 4. Mengenal Dashboard Admin

Setelah login, Anda masuk ke **Dashboard** di `/admin`. Halaman ini menampilkan ringkasan cepat:

- Jumlah total berita & renungan
- Jumlah jadwal misa
- Jumlah transaksi keuangan yang menunggu persetujuan
- Pesan kontak baru yang belum dibaca
- Permohonan doa baru
- Informasi jadwal misa terdekat

Menu navigasi berada di **sidebar (samping kiri)**. Di perangkat ponsel, ketuk ikon menu untuk membukanya. Menu yang tampil menyesuaikan peran Anda. Tombol **Keluar (Logout)** berada di bagian bawah sidebar.

---

## 5. Panduan Modul per Menu

### 5.1 Berita & Renungan (`/admin/berita`)

Untuk mengelola artikel, renungan, dan pengumuman.

**Menambah konten baru:**
1. Klik tombol **Tambah** di kanan atas.
2. Isi **Judul**, pilih **Kategori** (berita / renungan / pengumuman).
3. Tulis **Ringkasan** singkat dan **Isi** lengkap.
4. Tambahkan **Gambar** (URL gambar) bila ada.
5. Atur **Status**: `Draft` (tersimpan tapi belum tampil) atau `Published` (tampil di publik).
6. Klik **Simpan**.

**Mengedit / Menghapus:** gunakan ikon pensil (edit) atau tempat sampah (hapus) pada tiap item. Konten berstatus *Draft* tidak akan muncul di halaman publik hingga diubah menjadi *Published*.

---

### 5.2 Jadwal Misa (`/admin/jadwal`)

Untuk mengatur jadwal perayaan Ekaristi.

1. Klik **Tambah** untuk membuat jadwal.
2. Isi **Judul** (mis. "Misa Mingguan I"), **Tanggal & Jam**, **Lokasi**, dan **Pemimpin/Romo**.
3. Centang **Berulang (Recurring)** untuk misa rutin, lalu isi harinya (mis. "Minggu").
4. Tambahkan **Catatan** bila perlu.
5. Klik **Simpan**.

Jadwal misa terdekat otomatis ditampilkan di beranda publik.

---

### 5.3 Kegiatan OMK (`/admin/omk`)

Untuk mengelola kegiatan Orang Muda Katolik beserta pendaftaran peserta.

1. Klik **Tambah** untuk membuat kegiatan.
2. Isi **Judul**, **Deskripsi**, **Tanggal & Jam**, **Lokasi**.
3. Atur **Batas Pendaftaran (deadline)** dan **Kapasitas** peserta.
4. Atur **Status** (Draft / Published).
5. Klik **Simpan**.

Jumlah pendaftar (RSVP) untuk setiap kegiatan dapat dilihat langsung pada daftar kegiatan.

---

### 5.4 Galeri (`/admin/galeri`)

Untuk mengunggah foto dokumentasi kegiatan.

1. Klik **Tambah Foto**.
2. Isi **Judul** dan **Kategori** (mis. Liturgi, OMK, Sosial, Sakramen).
3. Pilih berkas gambar dari perangkat Anda — foto akan diunggah dengan aman ke penyimpanan awan.
4. Klik **Simpan**.

Untuk menghapus, gunakan ikon hapus pada foto. Foto akan terhapus dari galeri dan penyimpanan.

---

### 5.5 Keuangan / Transparansi Kas (`/admin/keuangan`)

Menampilkan ringkasan **pemasukan, pengeluaran, dan saldo**, serta daftar transaksi.

**Menambah transaksi:**
1. Klik **Tambah Transaksi**.
2. Pilih **Jenis** (pemasukan / pengeluaran).
3. Isi **Jumlah (Rp)**, **Deskripsi**, dan **Kategori** (mis. Kolekte, Sumbangan, Operasional).
4. Klik **Simpan**.

> Alur persetujuan dijelaskan lengkap pada **Bagian 6**. Hanya transaksi berstatus *Published* yang tampil di laporan kas publik.

---

### 5.6 Pesan Kontak (`/admin/pesan`)

Menampilkan pesan yang dikirim umat melalui formulir kontak.

- Klik pesan untuk membaca isi lengkap.
- Ubah **Status**: `Baru` → `Dibaca` → `Selesai`.
- Klik **Balas** untuk membalas via email pengirim.
- Gunakan ikon hapus untuk menghapus pesan.

> Setiap pesan masuk juga dikirim sebagai notifikasi email ke pengurus (bila notifikasi email diaktifkan).

---

### 5.7 Permohonan Doa (`/admin/doa`)

Menampilkan permohonan doa dari umat. Sebagian dapat bersifat **anonim**.

- Klik untuk membaca isi permohonan.
- Perbarui **Status**: `Baru` → `Didoakan` → `Selesai`.
- Gunakan ikon hapus bila diperlukan.

Hormati kerahasiaan permohonan doa, terutama yang bersifat pribadi.

---

### 5.8 Pengguna (`/admin/pengguna`) — Khusus Super Admin

Untuk mengelola akun pengelola website.

1. Klik **Tambah Pengguna**.
2. Isi **Nama**, **Email**, **Kata Sandi**, dan pilih **Peran**.
3. Klik **Simpan**.

**Mengedit:** dapat mengubah nama, peran, dan mengatur ulang kata sandi.
**Menghapus:** dapat menghapus pengguna lain — namun **tidak dapat menghapus akun Anda sendiri**.

> Berikan peran seminimal mungkin sesuai kebutuhan tugas (prinsip hak akses terkecil).

---

### 5.9 Log Aktivitas (`/admin/log`) — Khusus Super Admin

Mencatat 100 aktivitas terakhir para pengelola (siapa melakukan apa dan kapan). Berguna untuk audit dan keamanan. Contoh yang tercatat: pembuatan/penghapusan berita, persetujuan keuangan, perubahan pengguna, dsb.

---

## 6. Alur Kerja Persetujuan Keuangan

Untuk menjaga transparansi, transaksi keuangan melewati proses persetujuan bertingkat:

```
  BENDAHARA                         SUPER ADMIN                     PUBLIK
  ---------                         -----------                     ------
  1. Buat transaksi   ── ajukan ─▶  2. Tinjau transaksi   ── setujui ─▶  3. Tampil di
     (status: Draft)                   (Pending Review)                   Laporan Kas
                                    atau Tolak ──▶ kembali               (Published)
```

1. **Bendahara** membuat transaksi (status awal *Draft*), lalu **mengajukan** untuk ditinjau (status menjadi *Pending Review / Menunggu Persetujuan*).
2. **Super Admin** meninjau transaksi tersebut, lalu **menyetujui** (Published) atau **menolak**.
3. Hanya transaksi berstatus **Published** yang tampil pada halaman **Laporan Kas** publik.

> **Catatan:** Super Admin dapat langsung membuat dan menerbitkan transaksi tanpa menunggu persetujuan.

---

## 7. Praktik Keamanan yang Dianjurkan

- **Ganti semua kata sandi default** segera setelah serah terima.
- Gunakan kata sandi yang **kuat** (kombinasi huruf besar, kecil, angka, dan simbol).
- Berikan peran **sesuai kebutuhan** — jangan memberi Super Admin kepada semua orang.
- **Selalu Logout** setelah selesai, terutama di perangkat bersama.
- Tinjau **Log Aktivitas** secara berkala untuk mendeteksi tindakan mencurigakan.
- Jangan membagikan akun; buat akun terpisah untuk tiap pengurus agar log dapat ditelusuri.
- Hapus/nonaktifkan akun pengurus yang sudah tidak menjabat.

---

## 8. Tanya Jawab & Pemecahan Masalah

**T: Saya lupa kata sandi. Bagaimana?**
J: Minta Super Admin mengatur ulang kata sandi Anda melalui menu **Pengguna**. Bila Super Admin yang lupa, hubungi pengelola teknis website.

**T: Kenapa berita/kegiatan yang saya buat tidak muncul di halaman publik?**
J: Pastikan statusnya **Published**, bukan *Draft*. Konten *Draft* hanya tersimpan dan tidak tampil untuk umum.

**T: Kenapa transaksi keuangan belum tampil di Laporan Kas?**
J: Transaksi harus berstatus **Published**. Bila masih *Draft* atau *Pending Review*, transaksi menunggu persetujuan Super Admin.

**T: Menu tertentu tidak muncul di sidebar saya.**
J: Menu menyesuaikan peran Anda. Misalnya, menu **Pengguna** dan **Log Aktivitas** hanya untuk Super Admin, dan **Keuangan** hanya untuk Bendahara/Super Admin.

**T: Bisakah saya menambah pengelola baru?**
J: Ya, hanya Super Admin yang dapat menambah/mengubah pengguna melalui menu **Pengguna**.

**T: Apakah data aman?**
J: Ya. Kata sandi disimpan terenkripsi, akses dibatasi berdasarkan peran, dan seluruh tindakan penting tercatat di Log Aktivitas.

---

*Dokumen ini dibuat sebagai panduan pengelolaan website Gereja St. Fransiskus Xaverius – Negeri Mertani. Simpan sebagai rujukan bagi seluruh pengurus.*
