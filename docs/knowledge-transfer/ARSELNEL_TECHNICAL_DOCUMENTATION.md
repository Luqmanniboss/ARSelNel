# ARSELNEL — Dokumentasi Teknikal Menyeluruh (Technical Documentation)

> **Repositori:** `stitch_arselnel_interactive_science_learning` (Branch: `main`, Commit Semasa: `843e481`)  
> **URL Production:** `https://arselnel-seven.vercel.app`  
> **Skop Dokumen:** Seni Bina Sistem, Timbunan Teknologi, Struktur Repositori, Skema Pangkalan Data & ERD, Algoritma Teras, Keperluan Fungsian/Bukan Fungsian, dan Audit Hutang Teknikal.  
> **Prinsip Ketepatan:** Semua fakta disahkan terus daripada kod sumber, migrasi SQL, dan sejarah Git (`183` commit). Tiada kunci API, kata laluan, token, atau data peribadi didedahkan.

---

## 1. Seni Bina Sistem (System Architecture)

### 1.1 Gambaran Keseluruhan
ARSelNel dibangunkan menggunakan seni bina **Zero-Build Static Multi-Page Web Application (Vanilla HTML5/CSS3/ES6+)** yang dihoskan pada **Vercel** bersama **Vercel Serverless Functions (`/api/*`)** dan disokong oleh **Supabase** (PostgreSQL 15+, Supabase Auth, Row-Level Security, dan Supabase Storage).

- **Frontend Architecture:** Aplikasi pelbagai halaman (*Multi-Page Application — MPA*) tanpa bundler/framework berat (`React`/`Vue` tidak digunakan). Semua halaman murid berkongsi cangkerang navigasi berpusat (`assets/js/student-shell.js`, `assets/css/student-shell.css`), enjin dwibahasa hidup (`assets/js/i18n/arselnel-i18n.js`), sistem *feature flag* (`assets/js/arselnel-feature-flags.js`), dan pengawal keselamatan laluan (`assets/js/auth-guard.js`).
- **Backend / API Architecture:** 5 *Serverless Functions* Node.js tanpa dependency luaran (`api/health.js`, `api/public-config.js`, `api/selbot/chat.js`, `api/admin/users.js`, `api/slides/upload.js`) yang serasi dengan kedua-dua Vercel Runtime (`maxDuration: 30s` dalam `vercel.json`) dan pelayan pembangunan setempat (`local-server.js`).
- **Database & Auth Architecture:** Supabase PostgreSQL dengan **25 jadual** (21 dalam `supabase/migrations/` + 4 cadangan/dilaksanakan dalam `supabase/proposals/`), **15 fungsi SQL/RPC `SECURITY DEFINER`**, dan **103 definisi polisi RLS**. Pengesahan menggunakan Supabase Auth (Email/Kata Laluan + Google OAuth 2.0 PKCE) dengan kawalan peranan berasaskan pelayan (`student`, `teacher`, `admin`, `superadmin`).
- **Resilience & Graceful Degradation:**
  - `assets/js/cms-content-adapter.js` melaksanakan penyegerakan dwi-mod (Supabase Cloud ↔ sandaran setempat `localStorage`).
  - `api/selbot/chat.js` melaksanakan lata model AI (*Gemini → OpenAI → Groq → Enjin Peraturan KSSM Setempat*) supaya murid sentiasa mendapat jawapan sains walaupun kuota API luaran tamat.

### 1.2 Diagram Seni Bina Sistem & Aliran Data (Mermaid)

```mermaid
flowchart TD
    subgraph Client["Pelayar Pengguna (Desktop / Tablet / iOS Safari / Android Chrome)"]
        UI["Antara Muka Murid & Admin\n(HTML5 / CSS3 / student-shell.js / i18n)"]
        Engine3D["Enjin 3D & WebAR\n(Three.js r128, MindAR 1.1.5, 3DoF POV Lock)"]
        Immersive["Modul Imersif CellQuest & Kotak AR\n(Exploded View, Organelle Inspector, Living Cell 11/46)"]
        DocsEngine["Enjin Nota & Panduan\n(PDF.js 3.11.174, Canvas Ink, Guide Hub + 4 HD Videos)"]
        Adapter["Lapisan Adapter & Servis Klien\n(supabase-client.js, cms-content-adapter.js, arselnel-streak.js)"]
    end

    subgraph Vercel["Vercel Edge & Serverless Hosting (arselnel-seven.vercel.app)"]
        Static["Penghantaran Aset Statik & CDN\n(HTML, CSS, JS, WebP, GLB, .mind, MP4 H.264)"]
        API_Cfg["GET /api/public-config"]
        API_AI["POST /api/selbot/chat\n(Rate-Limit 20 req/min)"]
        API_Admin["GET/POST /api/admin/users\n(Super Admin JWT Guard)"]
        API_Up["POST /api/slides/upload\n(Had 4.5MB + MIME Guard)"]
        API_Health["GET /api/health"]
    end

    subgraph Supabase["Supabase Cloud Backend"]
        Auth["Supabase Auth\n(Email/Password + Google OAuth PKCE)"]
        PG["PostgreSQL 15+ & RLS\n(25 Jadual, 15 RPC SECURITY DEFINER)"]
        Storage["Supabase Storage Buckets\n(educational_media, slides, avatars)"]
    end

    subgraph ExternalAI["Pembekal AI Luaran (Melalui /api/selbot/chat)"]
        LLM["Google Gemini (Utama)\nOpenAI / Groq (Sandaran)\nLocal KSSM Rules (Fallback)"]
    end

    UI --> Adapter
    Engine3D --> Immersive
    UI --> Engine3D
    UI --> DocsEngine
    Client -->|HTTPS GET| Static
    Adapter -->|/api/public-config| API_Cfg
    Adapter -->|JWT & REST/RPC| Auth
    Adapter -->|REST & RPC| PG
    Adapter -->|Muat Naik/Baca Media| Storage
    UI -->|POST + JWT| API_AI
    API_AI --> LLM
    API_AI -->|Simpan Mesej| PG
    UI -->|Admin Portal + JWT| API_Admin
    API_Admin -->|Verify JWT & Role| Auth
    API_Admin -->|Operasi Pengguna| PG
    UI -->|Muat Naik Slaid| API_Up
    API_Up --> Storage
```

### 1.3 Aliran Data Utama: SelBot AI & Daily Active Streak (Sequence Diagram)

```mermaid
sequenceDiagram
    actor Murid
    participant Browser as Pelayar (student-shell.js / selbot_ai)
    participant API as Vercel Serverless (/api/selbot/chat)
    participant Supa as Supabase (Auth + Postgres RPC)
    participant AI as Gemini / Fallback KSSM

    Note over Murid,Supa: Aliran 1: Daily Active Streak (Automatik Semasa Buka Aplikasi)
    Murid->>Browser: Buka mana-mana halaman ARSelNel (sesi sah)
    Browser->>Supa: RPC record_daily_streak_checkin() (Asia/Kuala_Lumpur)
    Supa-->>Browser: Pulangkan current_streak, longest, freeze_balance, show_celebration
    Browser-->>Murid: Papar lencana api topbar, kad Dashboard & sambutan (1x/hari)

    Note over Murid,AI: Aliran 2: Pertanyaan SelBot AI
    Murid->>Browser: Hantar soalan Sains Tingkatan 1
    Browser->>Supa: Simpan mesej murid (timeout terhad 1.8s, non-blocking)
    Browser->>API: POST /api/selbot/chat (timeout klien 24s)
    API->>AI: Panggil Gemini (gemini-flash-lite-latest / fallback model)
    AI-->>API: Jawapan teks berstruktur KSSM/DLP
    API-->>Browser: JSON jawapan (atau Local KSSM Fallback jika API gagal)
    Browser->>Supa: Simpan jawapan pembantu secara asynchronous
    Browser-->>Murid: Papar jawapan dalam Ruang Sembang Pintar
```

---

## 2. Timbunan Teknologi (Technology Stack)

Semua teknologi dan versi di bawah disahkan terus daripada `package.json`, `vercel.json`, fail HTML, dan kod sumber:

| Kategori | Teknologi | Versi Disahkan | Peranan dalam ARSelNel |
|---|---|---|---|
| **Bahasa Teras** | HTML5, CSS3, JavaScript (ES6+), SQL (PostgreSQL) | Standard Moden | Keseluruhan antaramuka, enjin 3D/AR, API serverless, dan migrasi pangkalan data |
| **3D Rendering** | **Three.js** (`OrbitControls`, `GLTFLoader`, `DRACOLoader`) | `r128` (`0.128.0`) | Pemaparan model 3D GLB Sel Haiwan & Sel Tumbuhan, pencahayaan makmal, Exploded View, Organelle Inspector, Living Cell, dan Makmal Eksplorasi 3D Maya |
| **WebAR Tracking** | **MindAR** (`mindar-image-three.prod.js`) | `1.1.5` | Penjejakan 5 kad imej fizikal (`targets.mind`) secara langsung dalam kamera pelayar (Kotak ARSelNel) |
| **Sensor Orientasi** | Web `DeviceOrientationEvent` API | Natif Pelayar | Kunci Pandangan 3DoF (POV Lock) dan penunjuk arah (`DirectionPointerController`) |
| **Pemapar PDF & Cetakan** | **PDF.js** (`pdf.min.js`), **jsPDF**, **html2canvas** | PDF.js `3.11.174`, jsPDF `2.5.1` (CDN & lokal `jspdf.umd.min.js`), html2canvas `1.4.1` | Paparan slaid nota PDF dengan anotasi dakwat digital (`smart-notes.js`), janaan PDF Kad AR 5-muka, dan sijil digital Makmal 3D |
| **Kod QR** | **jsQR** & **qrcode.min.js** | jsQR `1.4.0`, qrcode `1.5.3` | Sokongan pengimbasan/penjanaan QR dalam utiliti berkaitan |
| **Penggayaan & Tipografi** | CSS Custom Properties, Tailwind CSS (CDN pada halaman terpilih), Google Fonts (`Nunito`, `Plus Jakarta Sans`, `Inter`, `Material Symbols Outlined`) | Tailwind CDN | Sistem tema 7 warna mengikut modul (`student-shell.css`), mod gelap/terang, dan ikon UI konsisten |
| **Backend & BaaS** | **Supabase** (`@supabase/supabase-js@2`), PostgreSQL 15+ | JS SDK `v2` | Autentikasi (Email + Google OAuth PKCE), pangkalan data relasional CMS/kemajuan/streak, RLS, RPC, dan Cloud Storage |
| **AI Conversational** | Google Gemini API (utama), OpenAI / Groq (pilihan), Local KSSM Rule Engine | `gemini-flash-lite-latest` (lalai semasa) | Tutor maya **SelBot AI** melalui proksi selamat `api/selbot/chat.js` |
| **Hosting & Runtime** | **Vercel** (Static + Node.js Serverless), **Node.js** | Node.js `v26.3.0` (persekitaran pembangunan semasa), Vercel `version: 2` | Pengehosan HTTPS production (`arselnel-seven.vercel.app`), header CORS/MIME/Cache-Control, dan rewrites URL bersih |
| **Ujian & Automasi** | Headless Chrome + Chrome DevTools Protocol (CDP), Playwright WebKit (alat tempatan di luar Git) | Chrome Headless, Playwright WebKit `27.2` | 37 suite ujian regresi automatik (`444` kes ujian), ujian merentas pelayar Chromium/WebKit, dan rakaman video mikro H.264 |

---

## 3. Struktur Repositori & Fail Utama

Jumlah fail dijejaki Git: **1,808 fail** (~**308.99 MB** + ~1.23 MB aset video HD belum di-commit = **310.22 MB**, di bawah had 330 MB).

```text
stitch_arselnel_interactive_science_learning/
├── api/                         # 5 Vercel Serverless Functions (health, public-config, selbot/chat, admin/users, slides/upload)
├── assets/
│   ├── css/                     # 8 fail CSS aktif (student-shell.css, cellquest.css, streak.css, guided-tour.css, manual.css, dll.)
│   ├── js/
│   │   ├── i18n/                # Enjin dwibahasa (arselnel-i18n.js, kssm-dlp-glossary.js + 16 fail kamus locales/*.ms.js & *.en.js)
│   │   ├── immersive/           # 5 enjin imersif teras (cell-organelle-groups.js, ar-exploded-view.js, immersive-ui-dock.js, ar-organelle-inspector.js, ar-living-cell.js)
│   │   └── *.js                 # Modul aplikasi (student-shell.js, auth.js, auth-guard.js, cellquest3d.js, cellquest-guide-hub.js, arselnel-streak.js, streak-ui.js, arselnel-avatars.js, smart-notes.js, admin-portal.js, dll.)
│   ├── images/ & branding/      # Aset WebP dioptimumkan (9 PNG legasi dipadam dalam Phase 5.2.1)
│   └── manual/                  # Tangkapan skrin WebP Manual, 10 WebP Panduan CellQuest (cellquest_guide/) & 4 Video Mikro HD (videos/)
├── auth/                        # Halaman autentikasi (login.html, register.html, callback.html)
├── halaman_utama/               # Dashboard utama murid (code.html)
├── cellquest/                   # CellQuest 3D (code.html) & Makmal Eksplorasi 3D Maya (adventure.html)
├── kotak_arselnel/              # WebAR MindAR 5-marker (code.html, kotak-arselnel.js, kotak-arselnel.css, marker-print.html, assets/markers/)
├── nota_pembelajaran/           # Pustaka Nota & slaid interaktif (code.html, slaid_interaktif.html)
├── butiran_nota/                # Pemapar Nota PDF & anotasi dakwat digital (code.html)
├── perpustakaan_video/          # Pustaka Video Pembelajaran (code.html)
├── pemain_video/                # Pemain Video Pembelajaran (code.html)
├── selbot_ai/                   # Antaramuka Sembang Pintar SelBot AI (code.html)
├── kuiz_interaktif/             # Modul Kuiz Interaktif (code.html)
├── hab_permainan/               # Hab Permainan Sains & papan pendahulu (code.html)
├── games/                       # 4 Permainan Sains HTML5 (labelkan-organel, klasifikasi-sel, organisasi-kehidupan, misi-makmal-sains)
├── keputusan_permainan/         # Rekod & keputusan permainan murid (code.html)
├── profil/ & tetapan/           # Profil 8 avatar moden & Tetapan akaun/bahasa/tema (code.html)
├── manual_penggunaan/           # Manual Penggunaan 9 Misi dwibahasa (code.html)
├── bantuan_maklumat/            # Halaman Bantuan & FAQ interaktif (code.html)
├── admin/ & admin_dashboard/    # Portal Guru & Pentadbir CMS (login.html, dashboard.html, code.html)
├── models/                      # Aset 3D GLB (animal_cell_final.glb 2.70MB, plant_cell_arselnel.glb 12.84MB + model individu/legasi)
├── supabase/
│   ├── migrations/              # 16 migrasi produksi + 4 skrip rollback
│   ├── proposals/               # Cadangan SQL & migrasi terkawal (bilingual CMS, Daily Streak, gender/profile)
│   └── staging/                 # Skrip pengesahan pangkalan data staging (STAGING_01..04)
├── tests/                       # 246 skrip ujian/diagnostik termasuk 37 suite regresi aktif (444 kes ujian)
├── docs/                        # ARCHITECTURE.md, STREAK_MIGRATION_REVIEW.md, knowledge-transfer/
├── AGENTS.md                    # Peraturan pembangunan tetap (guardrails)
├── vercel.json                  # Konfigurasi routing, MIME, CORS & serverless functions
└── local-server.js              # Pelayan pembangunan tempatan Node.js tanpa dependency
```

### Titik Masuk Sistem (Entry Points)
- `/` → diarahkan melalui `vercel.json` ke `/auth/login.html`
- `/utama` atau `/halaman_utama` → `/halaman_utama/code.html` (Dashboard Murid)
- `/cellquest` → `/cellquest/code.html` (CellQuest 3D)
- `/cellquest/adventure` → `/cellquest/adventure.html` (Makmal Eksplorasi 3D Maya)
- `/kotak_arselnel/code.html` → Pengimbas WebAR MindAR 5-Marker
- `/admin` atau `/dashboard` → `/admin_dashboard/code.html` (Portal Guru & Admin)

---

## 4. Pangkalan Data & Pengurusan Data (Supabase PostgreSQL)

### 4.1 Inventori Jadual Pangkalan Data (25 Jadual)
1. **Pengguna & Tetapan (4 jadual):**
   - `public.profiles` (`id UUID PK -> auth.users`, `email`, `full_name`, `nickname`, `class_name` teks bebas, `gender` nullable `male|female`, `avatar`, `role`, `status`, `created_at`, `updated_at`)
   - `public.admin_users` (`user_id UUID PK`, `email`, `role` `superadmin|admin|teacher`, `created_at`)
   - `public.user_settings` (`user_id UUID PK`, `theme`, `font_size`, `reduced_motion`, `high_contrast`, `language`, `updated_at`)
   - `public.admin_audit_logs` (`id`, `actor_id`, `action`, `target_id`, `details JSONB`, `created_at`)
2. **Pembelajaran, Nota & Anotasi (4 jadual):**
   - `public.learning_notes` (`id`, `title`, `chapter`, `summary`, `pdf_url`, `is_published`, `sort_order`, `created_at`)
   - `public.student_annotations` (`id`, `user_id`, `note_id`, `page_number`, `strokes JSONB`, `updated_at`)
   - `public.student_note_progress` (`user_id`, `note_id`, `current_page`, `total_pages`, `completed`, `updated_at`)
   - `public.learning_progress` (`id`, `user_id`, `module_type`, `item_id`, `progress_pct`, `completed`, `updated_at`)
3. **Kuiz, Permainan & Analitik (4 jadual):**
   - `public.quiz_attempts` (`id`, `user_id`, `quiz_id`, `score`, `total_questions`, `answers JSONB`, `completed_at`)
   - `public.activity_results` (`id`, `user_id`, `game_type`, `score`, `max_score`, `duration_sec`, `metadata JSONB`, `created_at`)
   - `public.student_learning_events` (`id`, `user_id`, `event_type`, `module`, `payload JSONB`, `created_at`)
   - `public.cellquest_adventure_config` (`id`, `station_key`, `config JSONB`, `updated_at`)
4. **CMS Kandungan (6 jadual):**
   - `public.cms_videos`, `public.cms_quizzes`, `public.cms_game_questions`, `public.cms_cellquest_organelles`, `public.cms_cellquest_models`, `public.cms_dashboard_config`, `public.cms_manual_steps` *(7 jadual termasuk `cms_manual_steps`)*
   - `public.cms_content_translations` *(Status: Cadangan `PROPOSAL` belum dilaksanakan di production — `202612070001_bilingual_cms_dlp_NOT_EXECUTED.sql`)*
5. **SelBot AI (2 jadual):**
   - `public.selbot_conversations` (`id UUID PK`, `user_id`, `title`, `created_at`, `updated_at`)
   - `public.selbot_messages` (`id UUID PK`, `conversation_id FK`, `user_id`, `role`, `content`, `created_at`)
6. **Daily Active Streak (3 jadual — Disahkan & Dilaksanakan di Production dalam Phase 5.2.5):**
   - `public.user_daily_streaks` (`user_id UUID PK`, `current_streak`, `longest_streak`, `total_active_days`, `freeze_balance` maks `2`, `last_active_date`, `last_celebrated_date`, `updated_at`)
   - `public.user_daily_streak_days` (`id`, `user_id`, `activity_date`, `day_type` `active|freeze`, `created_at`, UNIQUE `(user_id, activity_date)`)
   - `public.user_streak_achievements` (`id`, `user_id`, `badge_key`, `milestone_days`, `unlocked_at`, UNIQUE `(user_id, badge_key)`)

### 4.2 Entity Relationship Diagram (ERD — Mermaid)

```mermaid
erDiagram
    PROFILES ||--o{ LEARNING_PROGRESS : "menjejak"
    PROFILES ||--o{ QUIZ_ATTEMPTS : "menjawab"
    PROFILES ||--o{ ACTIVITY_RESULTS : "merekod"
    PROFILES ||--o{ STUDENT_ANNOTATIONS : "mencatat"
    PROFILES ||--o{ STUDENT_NOTE_PROGRESS : "membaca"
    PROFILES ||--o| USER_SETTINGS : "memiliki"
    PROFILES ||--o{ SELBOT_CONVERSATIONS : "memulakan"
    PROFILES ||--o| USER_DAILY_STREAKS : "memiliki"
    PROFILES ||--o{ USER_DAILY_STREAK_DAYS : "merekod_hari"
    PROFILES ||--o{ USER_STREAK_ACHIEVEMENTS : "membuka_lencana"
    PROFILES ||--o{ STUDENT_LEARNING_EVENTS : "menjana"
    LEARNING_NOTES ||--o{ STUDENT_ANNOTATIONS : "mempunyai"
    LEARNING_NOTES ||--o{ STUDENT_NOTE_PROGRESS : "dijejaki_oleh"
    SELBOT_CONVERSATIONS ||--o{ SELBOT_MESSAGES : "mengandungi"
    ADMIN_USERS ||--o{ ADMIN_AUDIT_LOGS : "merekod_tindakan"

    PROFILES {
        uuid id PK
        text email
        text full_name
        text class_name
        text gender
        text avatar
        text role
    }
    USER_DAILY_STREAKS {
        uuid user_id PK
        int current_streak
        int longest_streak
        int total_active_days
        int freeze_balance
        date last_active_date
    }
    USER_DAILY_STREAK_DAYS {
        uuid id PK
        uuid user_id FK
        date activity_date
        text day_type
    }
    SELBOT_CONVERSATIONS {
        uuid id PK
        uuid user_id FK
        text title
    }
    SELBOT_MESSAGES {
        uuid id PK
        uuid conversation_id FK
        text role
        text content
    }
```

### 4.3 Keselamatan Data & Polisi RLS
- **103 polisi RLS** aktif melindungi pengasingan data murid (`auth.uid() = user_id`).
- **Fungsi RPC `SECURITY DEFINER` (`15` fungsi):** Operasi sensitif seperti `record_daily_streak_checkin()`, `claim_streak_celebration()`, `get_my_streak_overview()`, `promote_user_to_teacher()`, `demote_teacher_to_student()`, dan `delete_student_account()` dijalankan di pelayan dengan `SET search_path = public, auth` serta semakan `auth.uid()` dan `is_admin()`/`is_super_admin()`.
- **Perlindungan Pendaftaran (`handle_new_student_profile()`):** Memaksa `role = 'student'` secara tetap di pelayan — cubaan manipulasi metadata pendaftaran (`role: 'admin'`) sentiasa diabaikan.
- **Tiada Akses Tulis Langsung Klien untuk Streak:** Hak `INSERT`, `UPDATE`, `DELETE` klien pada jadual streak dibatalkan; semua pengiraan tarikh menggunakan zon waktu pelayan `Asia/Kuala_Lumpur`.

---

## 5. Logik Teras & Algoritma Utama (Core System Logic)

### 5.1 Adaptive Bounding-Box Camera Framing (`assets/js/cellquest3d.js`, `focusOrganelle()`)
Mengira jarak kamera optimum berdasarkan `Box3` organel terpilih, `camera.fov` (`36°`), dan nisbah aspek viewport supaya organel mengisi ~72% (desktop) atau ~64% (mobile) tanpa terpotong:
```text
FUNGSI focusOrganelle(organelleId):
  box ← getPrimaryOrganelleBox(organelleId)
  center ← box.getCenter(), size ← box.getSize()
  radius ← max(0.14, size.length() * 0.5)
  maxDim ← max(size.x, size.y, size.z, 0.14)
  fillRatio ← (window.innerWidth <= 760) ? 0.64 : 0.72
  effectiveHalf ← max(radius * 0.80, maxDim * 0.54)
  distV ← effectiveHalf / (tan(vFov / 2) * fillRatio)
  distH ← effectiveHalf / (tan(hFov / 2) * (fillRatio + 0.05))
  dist ← clamp(max(distV, distH), 0.38, 4.8)
  targetCam ← center + normalize(viewDir) * dist
  animateCameraTo(targetCam, center, 420ms)
```

### 5.2 Radial Exploded View & Exact Transform Restoration (`assets/js/immersive/ar-exploded-view.js`)
- Merekodkan *snapshot* kedudukan/skala asal semua kumpulan mesh organel daripada `cell-organelle-groups.js` semasa pemasangan.
- Pada nilai pelungsur `p ∈ [0, 100]`, setiap kumpulan organel digerakkan secara radial dari pusat sel mengikut vektor arah terkawal; pada `p = 0`, transformasi asal dipulihkan dengan **0.000000 drift**.

### 5.3 True `(0,0,0)` Pivot Inspection & Organelle-Specific Living Cell (`ar-organelle-inspector.js`, `ar-living-cell.js`)
- Dalam Kotak ARSelNel, `arPivot` menyalin rujukan `BufferGeometry` & `Material` sedia ada (tiada duplikasi GLB) dan memusatkan organel pada `(0,0,0)` dengan *auto-scale* sehingga 12× bagi organel kecil (Lisosom, Sentriol, Kloroplas 53-mesh).
- Dalam Living Cell (`_buildOrganelleEffect()`), setiap daripada **11 organel** menjana objek 3D saintifik khusus (contoh: prisma heksagon hijau selulosa + membran sian untuk Dinding Sel, spiral DNA untuk Nukleus, gelombang cincin ATP untuk Mitokondrion, sinar cahaya untuk Kloroplas) dan semua geometri/bahan/tekstur didaftarkan dalam `ownedGeometries`, `ownedMaterials`, `ownedTextures` untuk pelupusan penuh (**0 kebocoran GPU** disahkan melalui ujian 20× kitaran).

### 5.4 Daily Active Streak Algorithm (`record_daily_streak_checkin()`)
```text
FUNGSI record_daily_streak_checkin():
  todayMY ← (NOW() AT TIME ZONE 'Asia/Kuala_Lumpur')::date
  sah ← semak auth.uid() wujud DAN role = 'student'
  JIKA rekod hari ini sudah wujud: PULANGKAN status semasa (idempoten, 1x/hari)
  gap ← todayMY - last_active_date
  JIKA gap == 1: current_streak += 1
  JIKA gap > 1 DAN freeze_balance >= (gap - 1):
      guna (gap - 1) Streak Freeze, rekod hari 'freeze', current_streak += 1
  SEBALIKNYA:
      current_streak ← 1 (reset streak, kekalkan longest_streak & total_active_days)
  total_active_days += 1
  JIKA total_active_days % 7 == 0 DAN freeze_balance < 2: freeze_balance += 1
  Semak & buka 6 lencana pencapaian (3, 7, 14, 30, 60, 100 hari)
```

### 5.5 3DoF POV Lock & Zero-Flicker Direction Pointer (`kotak_arselnel/kotak-arselnel.js`)
- Menggunakan `DeviceOrientationEvent` (`alpha`, `beta`, `gamma`) untuk mengunci sehingga 4 modul serentak (Video, Nota, Sel Haiwan 3D, Sel Tumbuhan 3D) pada sudut ruang 360° berasingan.
- `DirectionPointerController` menggunakan histeresis sudut (`±5°` tahan getaran) dan *single-loop update* bagi mengelakkan kelipan 60Hz serta menyembunyikan penunjuk secara automatik semasa Living Cell aktif.

### 5.6 Global Live Bilingual Engine (`assets/js/i18n/arselnel-i18n.js`)
- Bahasa Melayu (`ms`) ialah lalai; English (`en`) menyokong DLP.
- Pertukaran bahasa mengemas kini DOM (`data-i18n`, `data-i18n-aria`, `data-i18n-title`, `data-i18n-placeholder`) dan menyiarkan acara `arselnel:language-changed` / `arselnel:langchange` secara langsung **tanpa memuat semula halaman** — mengekalkan kamera AR, penjejakan MindAR, POV Lock, masa video, halaman PDF, kemajuan kuiz, dan sejarah sembang SelBot.

---

## 6. Keperluan Fungsian & Bukan Fungsian (Disahkan daripada Implementasi)

| Kategori | Keperluan Disahkan | Bukti Implementasi |
|---|---|---|
| **Fungsian (FR)** | Pengesahan murid/guru/admin, penerokaan sel 3D (Exploded View, Terokai Organel, Living Cell 11/46), WebAR 5 kad MindAR + 3DoF POV Lock, Makmal 3D 8 stesen, Nota PDF beranotasi, Video, SelBot AI, Kuiz & 4 Permainan, Daily Streak, Profil 8 avatar, Panduan 4 kategori + 4 Video Mikro HD, CMS Admin/Guru | Kesemua halaman aktif & 5 endpoint `/api/*` |
| **Prestasi** | Aset WebP ringan, `preload="none"` + lazy loading untuk video mikro (0 permintaan MP4 sebelum Play), 0 kebocoran GPU WebGL, saiz repositori `< 330 MB` | `test_phase52_performance_and_stability.js` (`CLS ≤ 0.05`), `310.22 MB` |
| **Kebolehgunaan** | Reka bentuk responsif merentas 12 viewport (`320×568` hingga `1920×1080`), sasaran sentuhan mobile `≥ 44×44px`, Spotlight Guided Tour + Panduan Bergambar + Video Mikro 10s | `cellquest.css`, `cellquest-guide-hub.js`, ujian Chromium & WebKit |
| **Keselamatan** | RLS pada semua jadual awam, `SECURITY DEFINER` RPC dengan pengesahan `auth.uid()`, rate-limiting 20 req/min pada SelBot AI, semakan MIME & had 4.5MB pada upload, perlindungan role pendaftaran | `supabase/migrations/`, `api/selbot/chat.js`, `api/admin/users.js` |
| **Kebolehcapaian** | Sasaran WCAG 2.2 AA untuk kawalan HTML (fokus `:focus-visible`, `aria-label`, `prefers-reduced-motion`, pendedahan telus had pembaca skrin bagi kanvas WebGL/AR) | `student-shell.css`, `ar-living-cell.js`, `docs/ARCHITECTURE.md` |
| **Keserasian** | Chrome/Edge Desktop, Android Chrome, iOS/iPadOS Safari (termasuk `playsinline` MP4 H.264 `avc1.42E01E`, cetakan Kad AR Safari + sandaran PDF 5-muka) | `kotak_arselnel/marker-print.html`, ujian Playwright WebKit |

---

## 7. Hutang Teknikal, Percanggahan Dokumentasi & Kekangan Dikenal Pasti

1. **Percanggahan Dokumentasi Lama vs Kod Sebenar:**
   - `README.md` masih menggambarkan binaan lama (*"ARSelNel LMS 2.0 — local demo build"* tanpa Supabase/backend), sedangkan sistem sebenar sudah bersepadu penuh dengan Supabase Auth/Postgres/RLS, Vercel Serverless API, dan Gemini AI.
   - `PROJECT_CONTEXT.md` merujuk model lama `plantcellnew.glb` (model aktif sebenar ialah `models/plant_cell_arselnel.glb`) dan tidak merangkumi fasa terkini (Daily Streak, 8 Avatar Moden, Living Cell 5.2.8.5, Guide Hub & Video Mikro 5.2.8.7B.1).
   - `docs/ARCHITECTURE.md` mempunyai rujukan laluan lama `assets/js/arselnel-i18n.js` (laluan sebenar: `assets/js/i18n/arselnel-i18n.js`).
2. **Hutang Teknikal Repositori:**
   - **84 fail sandaran `.bak.*`** (kebanyakannya dalam `kotak_arselnel/` daripada Fasa 3C–4F) dan beberapa fail model GLB lama/pendua dalam `models/` (`plantcellnew.glb` 9.24 MB, `plant_cell.glb` 12.82 MB) menyumbang kepada saiz repositori (~310.22 MB).
   - Fail `kotak_arselnel/kotak-arselnel.js` bersaiz besar (~675 KB monolitik) — sesuai untuk pemecahan modular pada masa hadapan.
3. **Kekangan & Perkara Menunggu Pengesahan Fizikal:**
   - Ujian langsung **Google OAuth** bagi pendaftaran pengguna baharu di production masih menunggu pengesahan akhir dengan akaun Google sebenar.
   - **Phase 3.6 Bilingual CMS (`cms_content_translations`)** kekal dalam `supabase/proposals/` (belum dilaksanakan di production); kandungan CMS dinamik (PDF/Video) masih berpusat pada BM dengan label bahasa telus dalam mod EN.
   - `api/selbot/chat.js` dan `api/admin/users.js` mempunyai `Access-Control-Allow-Origin: *` dan *rate-limiter* dalam memori (reset apabila *cold start* serverless).
