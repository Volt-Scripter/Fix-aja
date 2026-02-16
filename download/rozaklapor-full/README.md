# ROZAKLAPOR - Portal Laporan Kejahatan Digital

Portal publik untuk melaporkan dan mengakses informasi kasus scammer, penipuan, dan kejahatan digital lainnya.

## 🚀 Deployment ke Vercel

### Cara 1: Via Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login ke Vercel
vercel login

# Deploy
vercel --prod
```

### Cara 2: Via GitHub + Vercel Dashboard
1. Push folder ini ke repository GitHub
2. Buka [vercel.com](https://vercel.com)
3. Import repository
4. Deploy!

## 📁 Struktur File

```
/
├── index.html              # Halaman utama (publik)
├── admin/
│   ├── x9K2PqL7Z8s0R4A.html    # Admin panel (URL rahasia)
│   └── admin-script.js         # Script admin
├── assets/
│   ├── style.css               # Styling cyber/neon
│   └── script.js               # Script halaman publik
├── api/
│   ├── admin/
│   │   ├── login.js            # API login admin
│   │   └── verify.js           # API verifikasi token
│   └── cases/
│       ├── index.js            # API get cases
│       ├── add.js              # API tambah kasus
│       ├── edit.js             # API edit kasus
│       └── delete.js           # API hapus kasus
├── data/
│   └── cases.json              # Database kasus
├── vercel.json                 # Konfigurasi Vercel
└── package.json                # Dependencies
```

## 🔐 Kredensial Admin

- **URL Admin**: `/admin/x9K2PqL7Z8s0R4A.html`
- **Password**: `RozakLapor2024!Secure`

⚠️ **PENTING**: Ganti URL admin dan password sebelum deploy ke production!

### Cara Ganti Password:
1. Buka file `api/admin/login.js`
2. Ganti hash dengan hash password baru:
```bash
echo -n "PasswordBaruAnda" | sha256sum
```

### Cara Ganti URL Admin:
1. Rename folder/file `admin/x9K2PqL7Z8s0R4A.html`
2. Gunakan nama random yang lebih panjang, contoh: `aB3xY7zQ9wE5rT1yU8iP4mN6oL2kJ0hG.html`

## 🛡️ Keamanan

- ✅ Password disimpan sebagai SHA-256 hash di backend
- ✅ URL admin rahasia (anti-enumeration)
- ✅ Token-based authentication
- ✅ Tidak ada kredensial di frontend
- ✅ Timing-safe comparison untuk mencegah timing attacks

## 📧 Email Pengaduan

- **Email Resmi**: lapor.rozak@gmail.com

## 🎨 Fitur

### Halaman Publik
- Daftar kasus terverifikasi
- Panduan pengaduan lengkap
- Format laporan standar
- Animasi cyber/neon

### Admin Panel
- Login dengan password
- Tambah kasus baru
- Upload bukti gambar dengan preview
- Edit dan hapus kasus
- Lightbox untuk preview gambar

---

**Developed by Rozak Kairos**
