# 3D Sales Manager

Aplikasi back office penjualan 3D berbasis Next.js, PostgreSQL, dan Prisma ORM.

## Kelola database dengan Prisma

Setelah mengisi `DATABASE_URL` di `.env.local`, jalankan Prisma Studio di komputer lokal.

```powershell
npm.cmd run db:studio
```

Studio biasanya tersedia di `http://localhost:5555`. Studio dapat melihat dan mengubah data langsung, termasuk tabel akun dan sesi. Gunakan aplikasi untuk penjualan dan penyesuaian stok agar validasi, audit, dan riwayat transaksi tetap tercatat.

Schema Prisma berada di `prisma/schema.prisma`. Untuk membuat migrasi berikutnya, ubah schema dan jalankan `npm.cmd exec -- prisma migrate dev --name nama_perubahan` terhadap database pengembangan. Tinjau SQL yang dihasilkan di `prisma/migrations/` sebelum menerapkannya melalui `node --env-file=.env.local scripts/migrate-db.mjs`. Typecheck, dev, dan build menyiapkan Prisma Client secara otomatis.

### PostgreSQL yang sudah berisi data

Untuk database yang sudah dibuat oleh migrasi SQL lama, bandingkan schema lalu catat baseline satu kali. Lanjutkan ke perintah kedua hanya jika hasil perbandingan menampilkan `No difference detected`. Baseline mencatat riwayat Prisma dan mempertahankan tabel aplikasi serta datanya.

```powershell
npm.cmd exec -- prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code
npm.cmd exec -- prisma migrate resolve --applied 0_init
npm.cmd exec -- prisma migrate status
```

## Impor SQLite ke PostgreSQL kosong di Windows

Siapkan Node.js 24 dan PostgreSQL yang berjalan di port 5432. Tambahkan `pg_dump`, `pg_restore`, dan `createdb` ke PATH untuk backup dan restore. Gunakan klien PostgreSQL dengan versi mayor yang sama dengan server atau lebih baru.

Jalankan dari folder repo di PowerShell. Jika `3d_print` belum ada, buat database kosong melalui pgAdmin atau jalankan `createdb.exe -h 127.0.0.1 -p 5432 -U postgres -W 3d_print`. Sesuaikan nama role sesuai instalasi Anda.

```powershell
npm.cmd ci
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
notepad.exe .env.local
```

Isi `DATABASE_URL` di `.env.local` dengan role, kata sandi, host, port, dan database lokal. Gunakan URL encoding untuk karakter khusus pada username atau password. Next.js membaca `.env.local` otomatis. Untuk skrip Node, sertakan `--env-file=.env.local`. Jika sesi PowerShell sudah memiliki `DATABASE_URL` yang berbeda, hapus variabel sesi tersebut karena environment mendapat prioritas.

```powershell
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
node --env-file=.env.local scripts/migrate-db.mjs
node --env-file=.env.local scripts/migrate-db.mjs --check
node --env-file=.env.local scripts/migrate-sqlite-to-postgres.mjs --dry-run .\data\app-sebelum-postgres.sqlite
node --env-file=.env.local scripts/migrate-sqlite-to-postgres.mjs .\data\app-sebelum-postgres.sqlite
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

Lanjutkan ke perintah berikutnya setelah perintah sebelumnya berhasil. Impor memerlukan tabel aplikasi kosong. Dry run menjalankan pemeriksaan dan mengembalikan seluruh transaksi. SQLite dibuka read-only. Gunakan snapshot SQLite yang konsisten dan cek bahwa snapshot tersebut mencakup transaksi terakhir, terutama jika database aktif menggunakan WAL. Simpan `data/product-images` bersama backup apabila ada foto produk atau bukti pengeluaran.

Buka aplikasi di `http://localhost:3000` dan masuk dengan akun yang diimpor. Untuk database baru tanpa impor, jalankan migrasi skema lalu buat akun dengan `node --env-file=.env.local scripts/create-admin.mjs admin`. Skrip itu juga dapat memperbarui kata sandi akun lokal yang sudah ada, lewat prompt tersembunyi.

SQL baseline menyertakan identity dan CHECK constraints PostgreSQL. Jalankan `scripts/migrate-db.mjs` secara eksplisit untuk menerapkan migrasi. Build Next.js dapat berjalan tanpa koneksi database. `.env.local`, `data/`, dan `backups/` diabaikan oleh Git.

## Backup dan restore lokal

Skrip backup memakai `pg_dump` format custom. Contoh restore ke database baru, dengan prompt kata sandi dari klien PostgreSQL:

```powershell
node --env-file=.env.local scripts/backup-db.mjs .\backups\app.dump
pg_restore.exe --list .\backups\app.dump
createdb.exe -h 127.0.0.1 -p 5432 -U postgres -W 3d_print_restore
pg_restore.exe --exit-on-error --single-transaction --no-owner --no-privileges -h 127.0.0.1 -p 5432 -U postgres -W -d 3d_print_restore .\backups\app.dump
```

Gunakan nama file baru untuk backup berikutnya. Untuk memeriksa aplikasi hasil restore, gunakan URL database restore pada sesi pengujian terpisah.

## Produksi

Aplikasi berjalan dari `/var/lib/openbot/OpenBot/Shared/3d_printProject/app` melalui service `3d-sales-manager`, dengan Nginx sebagai proxy. Kedua unit systemd di `deploy/` membaca `DATABASE_URL` dari `/etc/3d-sales-manager.env`. File ini harus dimiliki root dengan mode `0600`. Pasang klien PostgreSQL dan GnuPG pada VPS. `scripts/offsite-backup.sh` memakai `DATABASE_URL` dan `BACKUP_PASSPHRASE_FILE`, lalu menulis arsip terenkripsi AES256 dalam base64 ke stdout.

Peralihan pertama ke PostgreSQL memerlukan jadwal tersendiri. Hentikan penulisan ke SQLite, buat snapshot konsisten dan cadangan terenkripsi, simpan folder foto, lalu terapkan skema, jalankan dry run, dan impor dari snapshot terakhir. Verifikasi PostgreSQL sebelum mengaktifkan build baru. Simpan backup SQLite dan konfigurasi layanan lama hingga cutover terverifikasi. Rencanakan rollback sebelum menerima transaksi baru di PostgreSQL agar penulisan setelah cutover ikut diperhitungkan.

Untuk rilis berikutnya, siapkan riwayat migrasi Prisma sebelum aktivasi. Deploy memeriksa status migrasi, membuat dan memverifikasi cadangan terenkripsi PostgreSQL serta foto, lalu mengaktifkan build. Jika health check gagal, deploy memulihkan build dan source sebelumnya. Pemulihan database dilakukan terpisah dari rollback build. Untuk memeriksa backup terenkripsi di lokasi privat, dekripsi dengan GnuPG lalu gunakan `pg_restore --list`. Lakukan pemulihan ke database kosong dengan `pg_restore --exit-on-error --single-transaction`.

Pembaruan VPS saat ini manual. Pada rilis yang telah disetujui, verifikasi `npm run typecheck` dan `npm run build`, tinjau perubahan unit serta skrip deploy, lalu jalankan `sudo systemctl start 3d-sales-auto-deploy.service` setelah versi rilis tersedia di `main`.
