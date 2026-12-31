# ARSELNEL — Dokumen Induk Analisis Projek FYP & Pemindahan Pengetahuan (Master Context)

> **Versi Dokumen:** 1.0 (Audit Penuh Repositori — Disember 2026)  
> **Repositori:** ARSelNel Original (`main`, Git HEAD: `843e48144914800ae909830a357d47fd7238976d`, 183 komit)  
> **URL Produksi:** `https://arselnel-seven.vercel.app`  
> **Dokumen Pendamping:**  
> - `docs/knowledge-transfer/ARSELNEL_QUICK_CONTEXT.md` (Ringkasan padat sedia tampal ke ChatGPT)  
> - `docs/knowledge-transfer/ARSELNEL_TECHNICAL_DOCUMENTATION.md` (Dokumentasi teknikal mendalam, ERD, algoritma & pseudokod)  
> - `docs/knowledge-transfer/ARSELNEL_RESEARCH_CONTEXT.md` (Konteks akademik, pedagogi, panduan Bab 1–5 FYP & persediaan Viva)
>
> **Label Integriti Fakta:** `[Fakta Disahkan]` = Disahkan terus daripada kod sumber/Git/SQL; `[Inferens]` = Diterbitkan daripada reka bentuk sistem; `[Perlu Maklumat Penyelidik]` = Tiada dalam repositori dan **tidak boleh direka-reka**.

---

## 1. Gambaran Keseluruhan Projek (Project Overview)

- **Nama Jenama Rasmi (JANGAN terjemah atau ubah):** `ARSelNel`, `CellQuest`, `SelBot AI`, `Kotak ARSelNel` `[Fakta Disahkan]`.
- **Huraian Akronim:** Dalam `PROJECT_CONTEXT.md` (baris 12), ARSELNEL dihuraikan sebagai **Augmented Reality Science Educational Learning Network & Experiential Lab** `[Fakta Disahkan]`. *(Nota: Sahkan dengan penyelidik sama ada huraian ini atau gabungan BM seperti "AR + Sel + Organel" digunakan pada muka hadapan tesis rasmi.)*
- **Konsep Utama:** Platform pembelajaran Sains Tingkatan 1 berasaskan web (*Web-based Interactive AR & 3D Science Learning Platform*) yang menggabungkan **WebAR (MindAR + Three.js)**, **model 3D sel interaktif**, **animasi fungsi organel berpandu (*Living Cell*)**, **nota PDF beranotasi**, **pustaka video**, **tutor AI (*SelBot AI*)**, **kuiz & 4 permainan sains**, **Daily Active Streak**, serta **panel pengurusan Guru & Pentadbir** dalam satu ekosistem dwibahasa (**Bahasa Melayu KSSM** lalai + **English DLP**).
- **Masalah yang Diselesaikan:**
  1. Murid Tingkatan 1 sukar membayangkan struktur organel sel 3D dan proses biologi dinamik melalui rajah 2D statik dalam buku teks.
  2. Aplikasi AR pendidikan sedia ada lazimnya memerlukan pemasangan aplikasi natif bersaiz besar, menyukarkan akses rentas peranti (iOS, Android, laptop makmal sekolah).
  3. Kekurangan platform bersepadu yang menyelaraskan AR/3D, nota, video, permainan, tutor AI, dan penjejakan tabiat belajar mengikut kurikulum KSSM dan DLP Malaysia secara serentak.
- **Sasaran Pengguna:** Murid Tingkatan 1 (aliran KSSM BM & DLP EN), Guru Sains Tingkatan 1, dan Pentadbir sistem/kandungan.

---

## 2. Konteks Akademik & Pendidikan

- **Kurikulum & Subjek:** **Sains Tingkatan 1 (Form 1 Science)** — KSSM (Bahasa Melayu) dan DLP (Bahasa Inggeris) `[Fakta Disahkan]`.
- **Topik Teras:** **Bab 2: Sel Sebagai Unit Asas Hidupan** (struktur & fungsi organel Sel Haiwan dan Sel Tumbuhan, perbandingan sel, serta organisasi sel melalui nota, kuiz, dan permainan `organisasi-kehidupan.html`). Penapis **Bab 1** turut disokong dalam modul Nota dan Video.
- **Kawalan Ketepatan Saintifik (`AGENTS.md` Seksyen 4):** `[Fakta Disahkan]`
  - **Nukleus:** Kawalan aktiviti sel melalui maklumat genetik (DNA → utusan mRNA konseptual; **bukan** denyutan elektrik).
  - **Mitokondrion:** Respirasi aerob / penghasilan ATP (glikolisis berlaku di sitoplasma; tidak mendakwa glukosa utuh masuk terus ke mitokondrion).
  - **Membran Sel:** Ketelapan memilih (*selective permeability*; bukan saiz zarah semata-mata).
  - **Jasad Golgi:** Mengubah suai, mengisih, dan membungkus protein (**tidak** mensintesis protein).
  - **Sel Haiwan vs Sel Tumbuhan:** Dinding sel, kloroplas, dan vakuol pusat besar tidak pernah dipaparkan pada model Sel Haiwan. Tiada geometri dalaman palsu direka di luar aset GLB sebenar.
- **Pendekatan Pedagogi `[Inferens]`:** Pembelajaran Multimedia (CTML Mayer), Konstruktivisme & Pembelajaran Aktif, Perancahan (*Scaffolding* via *Guided Mode* 46 langkah & *SelBot AI*), Pembelajaran Berasaskan Pengalaman (*Kotak ARSelNel* fizikal-ke-digital), dan Gamifikasi (*Daily Active Streak*, 4 permainan, sijil digital). *(Rujuk `ARSELNEL_RESEARCH_CONTEXT.md` untuk pemetaan Bab 2 & Bab 3 tesis.)*

---

## 3. Seni Bina Sistem (System Architecture) `[Fakta Disahkan]`

ARSelNel menggunakan seni bina **Static Frontend + Serverless API + Managed BaaS (Supabase)** tanpa *build bundler* (sifar Webpack/Vite/React), menjadikannya pantas, ringan, dan bebas konflik kitaran hayat DOM/WebGL.

```mermaid
flowchart TB
    subgraph Client["Pelayar Pengguna (iOS Safari / Android Chrome / Desktop)"]
        UI["Halaman HTML5 + CSS3 + ES6+ Vanilla JS"]
        Shell["Student Shell + Global i18n (BM/EN) + Feature Flags"]
        AR3D["Three.js + MindAR v1.1.5 + Exploded View + Inspector + Living Cell"]
        PDF["PDF.js v3.11.174 + Canvas Ink Annotation"]
        UI --> Shell
        UI --> AR3D
        UI --> PDF
    end

    subgraph Vercel["Vercel Hosting & Serverless Functions (maxDuration: 30s)"]
        Static["Fail Statik HTML / CSS / JS / WebP / MP4 / GLB"]
        API_Cfg["GET /api/public-config"]
        API_Health["GET /api/health"]
        API_Bot["POST /api/selbot/chat"]
        API_Admin["/api/admin/users"]
        API_Upload["POST /api/slides/upload"]
    end

    subgraph Supabase["Supabase Cloud (BaaS)"]
        Auth["Supabase Auth (Email/Password + Google OAuth PKCE)"]
        DB["PostgreSQL (25 Jadual, 15 RPC, 103 Polisi RLS)"]
        Storage["Supabase Storage (educational_media, slides, avatars)"]
    end

    subgraph ExternalAI["Penyedia LLM Luaran (Fallback Berperingkat)"]
        Gemini["Google Gemini (gemini-flash-lite-latest)"]
        AltLLM["OpenAI / Groq (Fallback Pilihan)"]
        LocalRule["Enjin Peraturan KSSM Tempatan"]
    end

    Client --> Static
    Client --> API_Cfg
    Client --> Auth
    Client --> DB
    Client --> Storage
    Client --> API_Bot
    Client --> API_Admin
    Client --> API_Upload
    API_Bot --> Gemini
    API_Bot --> AltLLM
    API_Bot --> LocalRule
    API_Bot --> DB
    API_Admin --> Auth
    API_Admin --> DB
    API_Upload --> Storage
```

---

## 4. Tindanan Teknologi (Technology Stack) `[Fakta Disahkan]`

| Lapisan | Teknologi & Versi Sebenar | Peranan dalam ARSelNel |
|---|---|---|
| **Frontend Teras** | Vanilla HTML5, CSS3, ES6+ JavaScript | Antara muka responsif tanpa *build step* |
| **3D & WebAR** | Three.js + MindAR (`v1.1.5`) | Paparan model GLB (`animal_cell_final.glb`, `plant_cell_arselnel.glb`) & penjejakan 5 marker AR |
| **Dokumen & Media** | PDF.js (`v3.11.174`), HTML5 Canvas, WebP, MP4 H.264 (`avc1.42E01E`), Web Speech API | Nota PDF beranotasi, aset imej ringan, video mikro 10s, narasi suara *Living Cell* |
| **Backend Serverless** | Vercel Serverless Functions (Node.js, `vercel.json` `maxDuration: 30`) | 5 endpoint API (`health`, `public-config`, `selbot/chat`, `admin/users`, `slides/upload`) |
| **Pangkalan Data & Auth** | Supabase (PostgreSQL, Auth PKCE, Storage, Row Level Security) | Autentikasi, CMS, kemajuan pembelajaran, skor permainan, *Daily Active Streak*, log audit |
| **AI Tutor** | Google Gemini (`gemini-flash-lite-latest`) + OpenAI/Groq + Local KSSM Engine | Pembantu pembelajaran *SelBot AI* dengan *rate limit* & *fallback* |
| **Hosting & CI** | Vercel Static Hosting + GitHub (`main`) | Penyiaran HTTPS automatik untuk WebAR & kamera |
| **Ujian Pembangunan** | Node.js, Headless Chrome CDP, Playwright WebKit (luar Git) | 37 suite regresi automatik (444 kes), ujian lintas pelayar & konkurensi *staging* |

---

## 5. Struktur Repositori & Fail Utama `[Fakta Disahkan]`

```text
stitch_arselnel_interactive_science_learning/
├── api/                        # 5 Vercel Serverless APIs (health, public-config, selbot/chat, admin/users, slides/upload)
├── admin/ & admin_dashboard/   # Portal Log Masuk & Papan Pemuka Guru/Pentadbir (CMS, Murid, Audit)
├── assets/
│   ├── branding/ & avatars/    # Logo WebP & 8 avatar saintis muda moden SVG
│   ├── css/                    # student-shell.css, cellquest.css, streak.css, guided-tour.css, manual.css, dll.
│   ├── js/                     # student-shell.js, cellquest3d.js, kotak-arselnel.js, arselnel-streak.js, dll.
│   │   ├── i18n/               # arselnel-i18n.js, kssm-dlp-glossary.js, & 16 fail kamus locales/*.{ms,en}.js
│   │   └── immersive/          # ar-exploded-view.js, ar-organelle-inspector.js, ar-living-cell.js, cell-organelle-groups.js, immersive-ui-dock.js
│   └── manual/                 # Tangkapan skrin panduan WebP & 4 video mikro MP4 H.264 CellQuest (Phase 5.2.8.7B.1)
├── auth/                       # login.html, register.html, callback.html (Email + Google OAuth PKCE)
├── bantuan_maklumat/           # Halaman Bantuan & FAQ dwibahasa
├── cellquest/                  # code.html (CellQuest 3D) & adventure.html (Makmal Eksplorasi 3D Maya)
├── docs/                       # ARCHITECTURE.md, STREAK_MIGRATION_REVIEW.md & knowledge-transfer/
├── games/                      # 4 permainan sains (labelkan-organel, klasifikasi-sel, organisasi-kehidupan, misi-makmal-sains)
├── hab_permainan/ & keputusan_permainan/  # Hab Permainan & Keputusan/Papan Pendahulu
├── halaman_utama/              # Dashboard Murid + Kad Daily Active Streak
├── kotak_arselnel/             # code.html (WebAR 5-marker), marker-print.html, fail .mind & PDF Kad AR rasmi
├── kuiz_interaktif/            # Sistem Kuiz Interaktif
├── manual_penggunaan/          # Manual Penggunaan 9 Misi dwibahasa
├── models/                     # animal_cell_final.glb (2.70 MB, 15 mesh) & plant_cell_arselnel.glb (12.84 MB, 155 mesh)
├── nota_pembelajaran/ & butiran_nota/     # Pustaka Nota & Pembaca PDF beranotasi Canvas
├── perpustakaan_video/ & pemain_video/    # Pustaka Video & Pemain Video
├── profil/ & tetapan/          # Profil Murid (kelas bebas, jantina, 8 avatar) & Tetapan
├── selbot_ai/                  # Antara Muka Sembang Tutor SelBot AI
├── supabase/                   # migrations/, proposals/ (NOT_EXECUTED), staging/ (skrip ujian staging)
├── tests/                      # 246 skrip ujian (termasuk 37 suite regresi aktif = 444 kes)
├── AGENTS.md                   # Garis panduan pembangunan kekal & senarai ciri LOCKED / CANCELLED
└── vercel.json                 # Konfigurasi routing, CORS, cache GLB & fungsi serverless
```

---

## 6. Senarai Lengkap Ciri & Status Pelaksanaan `[Fakta Disahkan]`

| Modul / Ciri | Fail Utama | Ringkasan Fungsi | Status Semasa |
|---|---|---|---|
| **Autentikasi & Pendaftaran Fleksibel** | `auth/login.html`, `register.html`, `callback.html` | Log masuk Email/Kata Laluan & Google OAuth PKCE; input kelas bebas Tingkatan 1, jantina (*nullable*), 8 avatar SVG automatik mengikut jantina | **Aktif di Produksi** *(Ujian langsung Google OAuth akaun baharu: Menunggu pengesahan akhir)* |
| **Dashboard & Daily Active Streak** | `halaman_utama/code.html`, `arselnel-streak.js`, `streak-ui.js` | Rekod 1 hari aktif/hari (`Asia/Kuala_Lumpur`) apabila membuka aplikasi; 2/2 *Streak Freeze* (+1 setiap 7 hari aktif); 6 lencana pingat sains SVG (3/7/14/30/60/100 hari); modal kalendar bulanan & sambutan harian | **Aktif di Produksi** (`dailyStreak: true`) |
| **CellQuest 3D + Exploded View + Inspector + Living Cell** | `cellquest/code.html`, `cellquest3d.js`, `assets/js/immersive/*.js` | Model 3D Sel Haiwan & Tumbuhan; *Exploded View* (0–100% + label dinamik); *Terokai Organel* (fokus 360°, bingkai adaptif, keratan rentas/luar); *Living Cell* (11 organel, 46 langkah BM/EN, *Guided Mode* lalai, narasi suara, ikon SVG anatomi) | **Aktif di Produksi** (`explodedView: true`, `organelleInspection: true`, `livingCell: true`) |
| **Kotak ARSelNel (WebAR 5-Marker)** | `kotak_arselnel/code.html`, `kotak-arselnel.js`, `marker-print.html` | Penjejakan MindAR 5 marker (Video, Nota, Sel Haiwan 3D, Sel Tumbuhan 3D, Makmal 3D); 3DoF POV Lock bebas, *Alih Arah*, seret/ubah saiz, Mod Imersif (150–300%), `+ Tambah Imbasan Baharu` (4 modul serentak), butang tutup/buka kamera, cetakan Kad AR iOS Safari + fallback PDF | **Aktif di Produksi** |
| **Makmal Eksplorasi 3D Maya** | `cellquest/adventure.html` | 8 stesen organel interaktif, kuiz mini, autosimpan/sambung kemajuan, sijil digital | **Aktif di Produksi** |
| **Nota Interaktif & Anotasi PDF** | `nota_pembelajaran/code.html`, `butiran_nota/code.html` | Pembaca PDF.js dengan dakwat digital HTML5 Canvas (pen, penanda, pemadam) & penyegerakan halaman | **Aktif di Produksi** |
| **Pustaka Video & Pemain Video** | `perpustakaan_video/code.html`, `pemain_video/code.html` | Katalog video mengikut kategori KSSM & pemain video responsif | **Aktif di Produksi** |
| **SelBot AI (Tutor Sains)** | `selbot_ai/code.html`, `api/selbot/chat.js` | Tutor AI Sains Tingkatan 1 (Gemini + OpenAI/Groq + Local KSSM Engine), butang pantas (Analogi, KBAT, Kuiz), sejarah sembang terhad mengikut pengguna | **Aktif di Produksi** |
| **Kuiz Interaktif & 4 Permainan Sains** | `kuiz_interaktif/`, `hab_permainan/`, `games/*.html` | Kuiz KSSM + 4 permainan (*Labelkan Organel*, *Klasifikasi Sel*, *Organisasi Kehidupan*, *Misi Makmal Sains*) + papan pendahulu (`get_game_leaderboard`) | **Aktif di Produksi** |
| **Sistem Dwibahasa Global (BM/EN)** | `assets/js/i18n/arselnel-i18n.js`, `locales/*.js` | Pertukaran BM/EN serta-merta tanpa muat semula halaman dan tanpa reset sesi AR/video/PDF/sembang | **Aktif di Produksi** |
| **Portal Guru & Pentadbir** | `admin/dashboard.html`, `admin_dashboard/code.html`, `api/admin/users.js` | Pengurusan CMS (nota, video, kuiz, soalan permainan), rekod murid, naik/turun pangkat guru, pemadaman murid selamat, log audit | **Aktif di Produksi** |
| **Panduan Interaktif 3-Kaedah & 4 Video Mikro CellQuest** | `cellquest-guide-hub.js`, `assets/manual/videos/cq_01..04.mp4` | Pemilih 2-pilihan (*Jelajah Interaktif* Spotlight vs *Panduan Lengkap* 4 kategori + 10 tangkapan skrin) + 4 video mikro HD `1280×720` tepat `10.0s` MP4 H.264 dengan kapsyen BM/EN masa nyata | **Siap Secara Lokal (Uncommitted — Phase 5.2.8.7B.1, menunggu kelulusan visual)** |
| **Video Mikro Modul Lain (Dashboard, AR, Nota, dll.)** | *(Dirancang — Phase 5.2.8.7C)* | Peluasan video demonstrasi mikro 10 saat kepada modul lain selain CellQuest | **Dirancang / Belum Dibina** |
| **CMS Dwibahasa Penuh (`cms_content_translations`)** | `supabase/proposals/202612070001_bilingual_cms_dlp_NOT_EXECUTED.sql` | Jadual terjemahan kandungan CMS & draf EN berasingan | **Cadangan SQL Sahaja (Belum Dijalankan di Produksi)** |
| **Ciri Dibatalkan (JANGAN Pulihkan)** | *(Dibuang)* | Phase 4.3 *AR Cell Organisation*, Phase 4.4 *Journey Inside the Cell*, Phase 5.2.9 *Desktop AR Adaptive Controls*, Mod AR Legasi (Radar, Treasure Hunt, Mod B/C) | **DIBATALKAN SECARA RASMI (`AGENTS.md` Seksyen 3)** |

---

## 7. Peranan Pengguna & Aliran Pengguna (User Roles & User Journey) `[Fakta Disahkan]`

1. **Murid (`student`):** Mendaftar/log masuk → Menerima *check-in* *Daily Active Streak* automatik di Dashboard → Memilih bahasa BM atau EN → Meneroka *CellQuest 3D* (*Exploded View*, *Terokai Organel*, *Living Cell*) atau mengimbas *Kotak ARSelNel* (WebAR) → Menyiapkan *Makmal Eksplorasi 3D Maya* (sijil digital) → Membaca *Nota Interaktif* & menonton *Video* → Bertanya *SelBot AI* → Menjawab *Kuiz* & bermain 4 *Permainan Sains* → Mengemas kini profil/avatar/tetapan.
2. **Guru (`teacher`):** Log masuk melalui Portal Admin/Guru → Memantau senarai & kemajuan murid → Mengurus kandungan pembelajaran CMS (nota, video, kuiz, permainan).
3. **Pentadbir (`admin`):** Semua keupayaan Guru + melantik/menurunkan peranan guru (`api/admin/users.js`), memadam akaun murid secara selamat, dan menyemak log audit sistem.

```mermaid
flowchart LR
    Guest["Pengguna Baharu"] --> Auth["Daftar / Log Masuk (Email atau Google OAuth)"]
    Auth --> RoleCheck{"Semak Peranan (RLS)"}
    RoleCheck -->|"student"| Dash["Dashboard Murid + Auto Check-in Daily Streak"]
    RoleCheck -->|"teacher / admin"| AdminPortal["Portal Guru & Pentadbir (CMS, Rekod Murid, Audit)"]

    Dash --> CQ["CellQuest 3D (Exploded View, Inspector, Living Cell)"]
    Dash --> AR["Kotak ARSelNel (5 Marker WebAR + 3DoF POV Lock)"]
    Dash --> Lab["Makmal Eksplorasi 3D Maya (8 Stesen + Sijil)"]
    Dash --> Learn["Nota PDF Beranotasi & Pustaka Video"]
    Dash --> Bot["SelBot AI (Tutor KSSM/DLP)"]
    Dash --> Play["Kuiz Interaktif & 4 Permainan Sains"]
```

---

## 8. Reka Bentuk UI/UX & Sistem Warna `[Fakta Disahkan]`

- **Sistem 7 Tema Warna Modul (`assets/css/student-shell.css`):**
  - **Dashboard:** Biru `#2563EB` / Teal `#14B8A6`
  - **Nota:** Kuning `#FACC15` / Perang `#78350F`
  - **Video:** Jingga `#F97316` / `#EA580C`
  - **CellQuest:** Ungu `#8B5CF6` / `#6D28D9` (ikon AR Cube Scanner SVG khusus)
  - **Kotak ARSelNel:** Sian `#06B6D4` / `#0891B2`
  - **Kuiz & Permainan:** Hijau `#10B981` / `#047857`
  - **SelBot AI:** Merah Jambu `#EC4899` / `#DB2777`
  - **Daily Active Streak:** Tema Api Jingga/Amber (`streak.css`)
- **Tipografi & Mod:** Fon `Nunito`, `Plus Jakarta Sans`, `Inter`, dan `Material Symbols Outlined`; sokongan **Mod Cerah (*Light Mode*)** & **Mod Gelap (*Dark Mode*)**.
- **Responsif & Kebolehcapaian:** Mobile-first pada **7 viewport piawai** (`320×568` hingga `1440×900`), sifar *horizontal overflow*, sokongan `env(safe-area-inset-*)` iPhone, dan sasaran **WCAG 2.2 AA** bagi kawalan HTML/UI (dengan pendedahan telus kekangan WebGL/AR).

---

## 9. Ringkasan Pangkalan Data & Model Data `[Fakta Disahkan]`

*(Rujuk `ARSELNEL_TECHNICAL_DOCUMENTATION.md` untuk senarai penuh 25 jadual, 15 fungsi RPC, 103 polisi RLS, dan rajah ERD terperinci.)*

- **Jadual Utama:**
  - **Pengguna & Peranan:** `profiles` (termasuk `class_name` teks bebas, `gender` nullable, `avatar_url`), `admin_users`, `audit_logs`.
  - **Daily Active Streak:** `user_daily_streaks`, `user_daily_streak_days`, `user_streak_achievements` (tiada `INSERT/UPDATE/DELETE` klien terus; hanya melalui RPC `SECURITY DEFINER`: `record_daily_streak_checkin()`, `mark_streak_celebrated()`, `get_my_streak_overview()`).
  - **Pembelajaran & CMS:** `learning_notes`, `cms_videos`, `cms_quizzes`, `cms_game_questions`, `cms_cellquest_organelles`, `note_annotations`, `user_progress`.
  - **Gamifikasi & AI:** `game_scores`, `quiz_attempts`, `selbot_conversations`, `selbot_messages`, `adventure_progress`.
- **Keselamatan:** 100% jadual sensitif dilindungi **Row Level Security (RLS)**; pendaftar baharu tidak boleh menaik taraf peranan melalui metadata (`handle_new_student_profile()` memaksa peranan `student`).

---

## 10. Ringkasan Logik Teras & Algoritma `[Fakta Disahkan]`

1. **Kotak ARSelNel 3DoF POV Lock & Multi-Modul (`kotak-arselnel.js`):** Mengunci matriks orientasi/kedudukan panel AR ke dalam ruang relatif pandangan pengguna (*DeviceOrientation* 3DoF) dengan *DirectionPointerController* (anak panah sasaran panel terkunci), membolehkan sehingga 4 modul aktif serentak tanpa bergantung kepada kehadiran marker fizikal berterusan.
2. **Exploded View & Adaptive Framing (`ar-exploded-view.js`, `ar-organelle-inspector.js`):** Mengira *centroid* & *bounding box* setiap kumpulan organel GLB, memisahkan organel mengikut faktor 0–100%, memprojeksikan label 2D dinamik pada setiap bingkai, dan memfokuskan organel individu ke titik pangsi `(0,0,0)` dengan keutamaan varian keratan rentas (*cutaway*) bagi Nukleus, Mitokondrion, dan Kloroplas.
3. **Living Cell 46-Step State Machine (`ar-living-cell.js`):** Menjalankan animasi saintifik berpandu bagi 11 organel dengan kitaran hayat memori WebGL ketat (melupuskan geometri/bahan/CanvasTexture milik pengawal supaya 0 kebocoran GPU).
4. **SelBot AI Resilient Fallback (`api/selbot/chat.js`):** Had kadar 20 permintaan/minit → cuba Gemini (`gemini-flash-lite-latest`) → fallback OpenAI/Groq → fallback Enjin Peraturan KSSM tempatan; penyimpanan pangkalan data menggunakan *timeout* terikat `1.8s` supaya respons tidak tersekat.
5. **Daily Active Streak Atomic Check-In:** Menggunakan zon masa pelayan `Asia/Kuala_Lumpur`, mengendalikan *Streak Freeze* secara automatik untuk hari terlepas, dan menyekat duplikasi konkurensi.

---

## 11. Keperluan Fungsian (FR) & Bukan Fungsian (NFR) `[Fakta Disahkan]`

- **FR Utama:** Autentikasi & profil fleksibel (FR1); Visualisasi 3D CellQuest, Exploded View, Inspektor & Living Cell (FR2); Penjejakan WebAR 5-marker, 3DoF POV Lock & cetakan kad (FR3); Nota PDF beranotasi & Pustaka Video (FR4); Tutor SelBot AI KSSM (FR5); Kuiz, 4 Permainan & Papan Pendahulu (FR6); Daily Active Streak & 6 Lencana (FR7); Pertukaran Dwibahasa BM/EN masa nyata (FR8); Portal CMS Guru/Pentadbir (FR9).
- **NFR Utama:** Prestasi ringan (zero-build, aset WebP, video `preload="none"`, repositori < 330 MB — kini ~310.22 MB); Keselamatan (RLS 103 polisi, `SECURITY DEFINER`, tiada kunci API di klien); Kebolehgunaan & Responsif (7 viewport, WCAG 2.2 AA, 3 kaedah panduan); Keserasian (Chrome, Safari iOS/WebKit, Edge); Kestabilan (Feature Flags + `MASTER_KILL_SWITCH` kecemasan).

---

## 12. Metodologi Pembangunan
- **Bukti Sebenar Repositori `[Fakta Disahkan]`:** Pembangunan berfasa & iteratif (*Phased Iterative Prototyping*, 183 komit Git), berpintu ujian regresi & *feature flags*, ujian pementasan Supabase berasingan (*staging*), dan penambahbaikan berasaskan ujian peranti fizikal.
- **Model Rasmi FYP `[Perlu Maklumat Penyelidik]`:** Sahkan sama ada tesis rasmi menggunakan model **ADDIE**, **Agile**, **Prototyping**, atau **DDR**.

---

## 13. Pengujian & Penilaian
- **Disahkan dalam Repositori `[Fakta Disahkan]`:** 37 suite regresi automatik (**444/444 PASS**), ujian lintas pelayar Chromium & Playwright WebKit pada 7 viewport, **14/14** ujian PostgreSQL RLS/RPC + **25/25** ujian Auth & konkurensi 5 sambungan + **9/9** ujian pendaftaran fleksibel pada `arselnel-staging`, pengesahan 0 kebocoran memori GPU, dan ujian fizikal iPhone Safari pada produksi HTTPS.
- **Ujian Pengguna Akademik `[Perlu Maklumat Penyelidik]`:** Tiada data responden murid/guru, skor SUS/TAM, atau markah Ujian Pra-Pasca dalam repositori. **Jangan reka statistik.**

---

## 14. Penyelidikan Akademik & Panduan Dokumentasi FYP
- Pemetaan terperinci bagi **Abstrak, Bab 1 hingga Bab 5, Poster, Slide Pembentangan, Manual Pengguna, dan 7 Soalan Viva + Jawapan Berasaskan Bukti** disediakan sepenuhnya dalam dokumen pendamping: `docs/knowledge-transfer/ARSELNEL_RESEARCH_CONTEXT.md`.

---

## 15. Inovasi & Sumbangan Projek
1. WebAR tanpa pemasangan aplikasi (*Zero-Install*) dengan 4 modul serentak & 3DoF POV Lock.
2. Enjin *Living Cell* 11 organel / 46 langkah berpandu yang ketat ketepatan saintifik KSSM/DLP.
3. Pertukaran dwibahasa BM/EN masa nyata tanpa menghentikan kamera AR, video, PDF, atau sembang.
4. Tutor AI KSSM berdaya tahan (*multi-provider + local fallback*) dalam ekosistem pembelajaran penuh.
5. Sistem *Daily Active Streak* tahan konkurensi berzon masa Malaysia (`Asia/Kuala_Lumpur`).

---

## 16. Status Semasa, Kekangan & Hutang Teknikal (Technical Debt) `[Fakta Disahkan]`

- **Status Git & Saiz:** Branch `main`, HEAD `843e481` (produksi stabil). Perubahan lokal *uncommitted* hanyalah fasa terkini **Phase 5.2.8.7B.1** (`cellquest-guide-hub.js` + 4 video mikro MP4 H.264 10s = `1.23 MB`). Saiz repositori kekal selamat di bawah had 330 MB (~310.22 MB).
- **Percanggahan Dokumentasi Lama vs Kod Sebenar (Hutang Teknikal Dokumentasi):**
  1. `README.md` di akar repositori sudah lapuk (masih menerangkan demo lokal lama tanpa Supabase/Vercel).
  2. `PROJECT_CONTEXT.md` masih merujuk model lama `plantcellnew.glb` (model aktif ialah `plant_cell_arselnel.glb`) dan tidak merangkumi Fasa 4.1–5.2.8.7.
  3. `docs/ARCHITECTURE.md` mempunyai laluan i18n lama (`assets/js/arselnel-i18n.js` berbanding laluan sebenar `assets/js/i18n/arselnel-i18n.js`) dan tajuk `## 5.` berganda.
- **Kekangan Teknikal Sebenar:** Kebergantungan pencahayaan fizikal untuk penjejakan marker MindAR; kekangan pembaca skrin penuh pada kanvas WebGL/AR; model GLB tumbuhan 12.84 MB memerlukan sambungan internet munasabah pada muatan pertama; CMS dwibahasa penuh (`cms_content_translations`) belum dimigrasi ke produksi.

---

## 17. Maklumat Belum Diketahui & Soalan untuk Penyelidik `[Perlu Maklumat Penyelidik]`

Sebelum ChatGPT menjana teks muktamad tesis atau slaid rasmi, penyelidik perlu melengkapkan maklumat berikut:
1. Nama universiti, fakulti, program, kod kursus FYP, nama penyelidik, nama penyelia, dan tajuk rasmi FYP.
2. Pengesahan takrifan rasmi akronim **ARSELNEL** pada muka hadapan tesis.
3. Model metodologi rasmi yang dipilih untuk Bab 3 (ADDIE / Agile / Prototyping / DDR / Waterfall).
4. Data kajian lapangan / UAT (jika dijalankan): bilangan responden (`n`), sekolah/sasaran, instrumen (SUS / TAM / Skala Likert / Ujian Pra-Pasca), dan keputusan statistik sebenar.
5. Format petikan & templat tesis (APA 7 / IEEE / garis panduan universiti) serta sasaran pertandingan inovasi atau penerbitan.

---

## 18. Master Project Context untuk ChatGPT (Sedia Tampal)

> *Salin teks di bawah ke dalam perbualan ChatGPT baharu (atau gunakan `ARSELNEL_QUICK_CONTEXT.md` untuk versi lebih ringkas).*

```text
Anda ialah Pembantu Kejuruteraan Perisian Kanan, Penganalisis Sistem & Penulis Akademik FYP bagi projek ARSELNEL.

IDENTITI PROJEK:
- Nama Jenama Rasmi (JANGAN ubah/terjemah): ARSelNel, CellQuest, SelBot AI, Kotak ARSelNel.
- URL Produksi: https://arselnel-seven.vercel.app (Branch: main, 183 komit, HEAD: 843e481).
- Domain: Platform Pembelajaran Sains Tingkatan 1 (Bab 2: Sel Sebagai Unit Asas Hidupan) berasaskan WebAR & 3D, menyokong KSSM (BM lalai) dan DLP (EN) secara langsung tanpa muat semula halaman.

TINDANAN TEKNOLOGI:
- Frontend: Vanilla HTML5, CSS3, ES6+ JS (zero-build), Three.js, MindAR v1.1.5, PDF.js v3.11.174, WebP, MP4 H.264.
- Backend & DB: Vercel Serverless Functions (5 API) + Supabase (PostgreSQL 25 jadual, 15 RPC, 103 polisi RLS, Auth Email/Google PKCE, Storage).
- AI Tutor: SelBot AI (Gemini gemini-flash-lite-latest + OpenAI/Groq + Local KSSM Rule Engine fallback).

MODUL AKTIF (LOCKED):
1. Kotak ARSelNel (5 marker MindAR, 3DoF POV Lock, Alih Arah, 4 modul serentak, cetakan Kad AR iOS Safari + PDF).
2. CellQuest 3D (Sel Haiwan 2.70MB & Sel Tumbuhan 12.84MB GLB, Exploded View 0-100%, Terokai Organel 360° + cutaway, Living Cell 11 organel / 46 langkah Guided Mode + narasi suara, Panduan 3-kaedah + 4 video mikro 10s HD).
3. Makmal Eksplorasi 3D Maya (8 stesen organel, kuiz, autosimpan, sijil digital).
4. Nota Interaktif (PDF + anotasi Canvas), Pustaka Video, SelBot AI, Kuiz & 4 Permainan Sains + Leaderboard.
5. Daily Active Streak (zon masa Asia/Kuala_Lumpur, 2/2 Freeze, 6 lencana pingat SVG, RPC atomik).
6. Profil Fleksibel (input kelas bebas Tingkatan 1, jantina nullable, 8 avatar SVG) & Portal Guru/Pentadbir.

PERATURAN KETAT (WAJIB PATUH):
- JANGAN cadangkan atau pulihkan ciri yang telah dibatalkan: Phase 4.3 AR Cell Organisation, Phase 4.4 Journey Inside the Cell, Phase 5.2.9 Desktop AR Adaptive Controls, atau Mod AR Legasi.
- Patuhi ketepatan saintifik KSSM/DLP: Nukleus guna mRNA (bukan denyutan elektrik), Mitokondrion (glikolisis di sitoplasma), Membran Sel (ketelapan memilih), Jasad Golgi (ubah suai/isih/bungkus — BUKAN sintesis protein), tiada organel tumbuhan pada sel haiwan.
- BUKTI UJIAN SEBENAR: 37 suite regresi (444/444 PASS), 14/14 RLS/RPC staging, 25/25 ujian konkurensi Auth/Streak, ujian Chromium/WebKit & iPhone Safari fizikal.
- INTEGRITI AKADEMIK: JANGAN sekali-kali mereka-reka data responden UAT, skor SUS/TAM, markah pra-pasca, atau model metodologi rasmi (ADDIE/Agile) tanpa maklumat saya. Minta maklumat daripada saya jika diperlukan.
```
