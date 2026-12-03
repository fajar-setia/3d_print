# 3D Sales Manager

Aplikasi Back Office penjualan 3D berbasis Next.js dan SQLite.

## Menjalankan lokal

Memerlukan Node.js yang mendukung `node:sqlite`.

```bash
npm ci
npm run typecheck
npm run build
npm run dev
```

Database dibuat otomatis di `data/app.sqlite` saat aplikasi dijalankan. Lokasinya dapat diubah dengan `DATABASE_PATH`. Folder `data/`, `.env*`, `.next/`, dan `node_modules/` tidak masuk Git.

Untuk membuat akun admin, jalankan `node scripts/create-admin.mjs admin` lalu masukkan kata sandi melalui input terminal. Jangan simpan kata sandi atau database produksi di repo.

Produksi saat ini berjalan dari `/var/lib/openbot/OpenBot/Shared/3d_printProject/app` melalui service `3d-sales-manager`, dengan Nginx sebagai proxy untuk `admin.3dprint.web.id`. Mengubah repo ini saja tidak otomatis memperbarui aplikasi produksi.
