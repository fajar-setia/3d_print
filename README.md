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

Produksi berjalan dari `/var/lib/openbot/OpenBot/Shared/3d_printProject/app` melalui service `3d-sales-manager`, dengan Nginx sebagai proxy untuk `admin.3dprint.web.id`.

## Salinan lokal dan pembaruan

Pasang Git dan Node.js 22 atau lebih baru di komputer Anda, lalu jalankan:

```bash
git clone https://github.com/fajar-setia/3d_print.git
cd 3d_print
npm ci
node scripts/create-admin.mjs admin
npm run dev
```

Masukkan kata sandi admin **lokal** ketika diminta. Situs lokal biasanya tersedia di `http://localhost:3000`. Database lokal dibuat di `data/app.sqlite` dan tidak dikirim ke GitHub. Clone repo mencadangkan kode, bukan data produksi; cadangan database produksi terenkripsi disimpan terpisah.

Setelah mengubah kode dan mengujinya:

```bash
npm run typecheck
npm run build
git add .
git commit -m "Jelaskan perubahan"
git push origin main
```

Pembaruan VPS sekarang **manual**; timer pemeriksaan berkala dinonaktifkan. Setelah `git push origin main`, masuk ke VPS sebagai pengguna `ubuntu` dan jalankan:

```bash
sudo systemctl start 3d-sales-auto-deploy.service
sudo systemctl show 3d-sales-auto-deploy.service -p Result -p ExecMainStatus
```

Perintah itu mengambil `main`, menjalankan typecheck dan build, membuat cadangan terenkripsi, lalu memasang versi baru. Jika pemeriksaan setelah pemasangan gagal, build sebelumnya dipulihkan. `git pull` di komputer lokal tetap dilakukan sendiri saat ingin mengambil perubahan dari GitHub.
