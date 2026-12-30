# Cyber Security Learning Tracer (Blue Team Path)

Website pelacak progres belajar pribadi selama **12 bulan** (dapat disesuaikan) untuk mahasiswa Teknik Informatika yang meniti karier **Blue Team** (*SOC Analyst Tier 1*, *DFIR*, hingga *Detection Engineering*).

Seluruh antarmuka berbahasa Indonesia, berjalan **tanpa backend dan tanpa akun**, serta menyimpan data secara lokal di `localStorage` browser.

---

## Fitur Utama

1. **Dashboard**: Persentase progres total, progres per fase, *streak* belajar harian, total jam belajar minggu ini, *Fokus Minggu Ini*, grafik batang progres per fase, serta **pengingat otomatis** jika melewatkan belajar lebih dari 3 hari.
2. **Roadmap 12 Bulan**: Hierarki **Fase → Minggu → Task** lengkap dengan data awal (*seed*) 11 fase & 37 task Blue Team (Bulan 1–12), status (`belum`, `sedang`, `selesai`), estimasi jam, tautan sumber belajar gratis, catatan, serta tambah/edit/hapus penuh.
3. **Daily Log**: Catat tanggal, durasi jam, topik, *"Apa yang saya pelajari"*, dan *"Apa yang masih bingung"*.
4. **Lab & CTF Tracker**: Lacak latihan di OverTheWire Bandit, TryHackMe, PortSwigger Academy, picoCTF, CyberDefenders, dll. Dilengkapi peringatan tegas & validasi agar **tidak menyimpan password atau flag level**.
5. **Notes (Markdown)**: Catatan belajar per topik dengan *live preview* Markdown, pencarian *real-time*, filter tag, serta **sanitasi HTML anti-XSS** (meng-escape HTML mentah & memvalidasi URL `http://`/`https://`).
6. **Portofolio & Write-up**: Daftar proyek Home Lab dan write-up publik (judul, ringkasan, tools, tautan GitHub/blog, tanggal).
7. **Sertifikat & Badge**: Pelacakan sertifikasi (Cisco NetAcad, Security+, BTL1, dll.) dengan status `rencana`, `sedang belajar`, atau `lulus`.
8. **Skill Matrix**: Penilaian skala `0–5` (Networking, Linux, Windows, SIEM, Python, Forensik, Web Security) dengan **Radar Chart SVG** untuk membandingkan progres dari bulan ke bulan.
9. **Weekly Review**: Form refleksi mingguan (*target tercapai*, *hambatan*, *rencana minggu depan*) disertai **pengingat & tombol langsung Export Backup JSON**.
10. **Pengaturan & Tentang (Etika)**: Pengaturan durasi rencana, tanggal mulai belajar, Dark/Light Mode (aksen Cyan/Teal), Export/Import JSON, Reset ke data awal, dan halaman Aturan Etika.

---

## Cara Menjalankan di Komputer Lokal

Aplikasi ini menggunakan **JavaScript ES Modules** (`<script type="module">`). Karena kebijakan keamanan CORS pada browser modern, file `index.html` **tidak dapat dibuka langsung lewat `file://`**—Anda harus menjalankannya melalui server web lokal sederhana.

### 1. Menggunakan Python (Direkomendasikan)

Buka terminal (WSL2 Ubuntu, Git Bash, atau PowerShell), masuk ke folder `cyber-learning-tracer`, lalu jalankan:

**Di Linux / WSL2 Ubuntu / macOS:**
```bash
cd cyber-learning-tracer
python3 -m http.server 8000
```

**Di Windows PowerShell / CMD:**
```powershell
cd cyber-learning-tracer
python -m http.server 8000
```

Setelah server berjalan, buka browser dan kunjungi:
```text
http://localhost:8000
```

### 2. Alternatif Lain (VS Code)
Jika memakai VS Code, Anda juga bisa menggunakan ekstensi **Live Server** lalu klik **Go Live** pada file `index.html`.

---

## Cara Deploy Gratis ke GitHub Pages

1. Buat repositori baru di GitHub (misalnya `cyber-learning-tracer`, bisa *Public*).
2. Pastikan isi folder `cyber-learning-tracer/` berada di root repositori (yaitu `index.html`, `README.md`, `css/`, `js/`):
   ```bash
   cd cyber-learning-tracer
   git init
   git add .
   git commit -m "Initial commit: Cyber Security Learning Tracer"
   git branch -M main
   git remote add origin https://github.com/USERNAME_KAMU/cyber-learning-tracer.git
   git push -u origin main
   ```
3. Buka repositori Anda di GitHub → masuk ke tab **Settings** → pilih menu **Pages** di sidebar kiri.
4. Pada bagian **Build and deployment**:
   - **Source**: pilih **Deploy from a branch**
   - **Branch**: pilih **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
5. Tunggu 1–2 menit hingga GitHub menampilkan URL situs Anda, misalnya:
   `https://USERNAME_KAMU.github.io/cyber-learning-tracer/`

---

## Cara Backup & Restore Data (Export / Import JSON)

Karena data disimpan di `localStorage` browser perangkat Anda:
- **Backup rutin**: Buka menu **Pengaturan** (atau banner di **Weekly Review**) lalu klik **Export Data (JSON)**. File bernama `cyber-tracer-backup-YYYY-MM-DD.json` akan terunduh. Simpan file ini di Google Drive, folder lokal, atau USB.
- **Restore di browser/laptop baru**: Buka menu **Pengaturan** → pada bagian **Import Data dari File JSON**, pilih file `.json` hasil backup Anda. Data akan langsung divalidasi dan dipulihkan.

---

## Struktur Folder

```text
cyber-learning-tracer/
├── index.html              # Halaman utama & kerangka sidebar/konten
├── README.md               # Dokumentasi cara menjalankan, deploy, dan backup
├── css/
│   └── styles.css          # Sistem desain Dark/Light Mode, komponen UI, & responsif mobile
└── js/
    ├── app.js              # Router hash, toggle tema, navigasi mobile, notifikasi toast
    ├── store.js            # Manajemen localStorage, validasi skema, Export/Import JSON
    ├── seed.js             # Data awal Roadmap 12 bulan (11 fase, 37 task) & Skill Matrix
    ├── utils/
    │   ├── date.js         # Utilitas tanggal lokal, streak, & selisih hari
    │   ├── dom.js          # Escape HTML, validasi URL aman, generator ID
    │   ├── markdown.js     # Parser Markdown ringan dengan sanitasi anti-XSS
    │   └── charts.js       # Grafik batang & Radar Chart SVG murni
    └── views/
        ├── dashboard.js    # Ringkasan progres, streak, fokus minggu ini, pengingat >3 hari
        ├── roadmap.js      # CRUD Fase -> Minggu -> Task
        ├── dailyLog.js     # Catatan belajar harian & refleksi
        ├── labCtf.js       # Tracker Lab & CTF (anti-flag/password)
        ├── notes.js        # Catatan Markdown dengan pencarian & tag
        ├── portfolio.js    # Daftar write-up & proyek portofolio
        ├── certificates.js # Tracker sertifikat & badge
        ├── skillMatrix.js  # Penilaian 0-5 & Radar Chart perbandingan bulanan
        ├── weeklyReview.js # Refleksi mingguan + pengingat backup JSON
        ├── settings.js     # Pengaturan rencana, tema, Export/Import JSON, Reset
        └── about.js        # Halaman Tentang & Aturan Etika
```

---

## Aturan Etika

- **Latihan hanya di lingkungan milik sendiri atau platform legal** (VM pribadi, OverTheWire, TryHackMe, PortSwigger Academy, picoCTF, CyberDefenders).
- **Jangan mempublikasikan password, flag, atau jawaban level** dari platform CTF mana pun.
- **Hormati aturan tiap platform** (*Terms of Service* dan kebijakan write-up).
