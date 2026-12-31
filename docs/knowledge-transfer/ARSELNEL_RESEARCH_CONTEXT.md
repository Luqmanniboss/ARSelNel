# ARSELNEL — Konteks Penyelidikan Akademik, Pedagogi & Panduan Penulisan FYP

> **Status Dokumen:** Draf Rujukan Akademik & Pemindahan Pengetahuan (Knowledge Transfer)  
> **Tarikh Audit Repositori:** Disember 2026 (Git HEAD: `843e48144914800ae909830a357d47fd7238976d`)  
> **Piawaian Integriti Akademik:** Dokumen ini membezakan secara tegas antara **[Fakta Disahkan]** daripada kod sumber/dokumentasi repositori, **[Inferens]** berasaskan reka bentuk sistem, dan **[Tidak Diketahui / Perlu Maklumat Penyelidik]** yang **tidak boleh direka-reka** oleh AI.

---

## 1. Konteks Akademik & Pendidikan (KSSM & DLP)

### 1.1 Kurikulum, Subjek & Topik Sasaran `[Fakta Disahkan]`
- **Bidang:** Teknologi Pendidikan (*Educational Technology*), Pembelajaran Berasaskan WebAR (*Web-based Augmented Reality*), Visualisasi 3D Interaktif, Gamifikasi Pendidikan, dan Bantuan Tutor AI.
- **Subjek:** **Sains Tingkatan 1 (Form 1 Science)** mengikut **Kurikulum Standard Sekolah Menengah (KSSM)** Malaysia.
- **Sokongan Program Dwibahasa (DLP):** Sistem menyokong **Bahasa Melayu (BM)** sebagai bahasa lalai dan **English (EN)** secara langsung tanpa muat semula halaman (*live reload-free switching*) melalui `assets/js/i18n/arselnel-i18n.js` dan glosari istilah rasmi `assets/js/i18n/kssm-dlp-glossary.js`.
- **Topik Teras:** **Bab 2: Sel Sebagai Unit Asas Hidupan** (*Chapter 2: Cell as the Basic Unit of Life*), merangkumi:
  - Struktur dan fungsi organel **Sel Haiwan** (*Animal Cell*) dan **Sel Tumbuhan** (*Plant Cell*).
  - Perbandingan antara sel haiwan dan sel tumbuhan (kehadiran dinding sel, kloroplas, dan vakuol pusat besar pada sel tumbuhan sahaja).
  - Organisasi sel dalam organisma multisel (Sel → Tisu → Organ → Sistem → Organisma — disokong dalam Nota Interaktif, Kuiz, dan permainan `games/organisasi-kehidupan.html`).
  - Sokongan penapis bab tambahan bagi **Bab 1** dalam Pustaka Nota dan Pustaka Video (`nota_pembelajaran/code.html`, `perpustakaan_video/code.html`).

### 1.2 Ketepatan Saintifik & Garis Panduan Kurikulum `[Fakta Disahkan]`
Berdasarkan `AGENTS.md` (Seksyen 4) dan pelaksanaan `assets/js/immersive/ar-living-cell.js`, ARSelNel menerapkan kawalan ketepatan saintifik yang ketat supaya murid tidak membentuk salah konsep (*misconceptions*):
1. **Nukleus:** Mengawal aktiviti sel melalui maklumat genetik (DNA → utusan mRNA konseptual) — **tidak** digambarkan sebagai denyutan elektrik.
2. **Mitokondrion:** Tapak respirasi aerob / penghasilan tenaga ATP (dengan penjelasan bahawa glikolisis berlaku di sitoplasma; tidak mendakwa glukosa utuh masuk terus ke mitokondrion).
3. **Membran Sel:** Bersifat separa telap / telap memilih (*selective permeability*) — tidak mendakwa saiz zarah semata-mata menentukan ketelapan.
4. **Jasad Golgi:** Mengubah suai, mengisih, dan membungkus protein — **tidak** mendakwa ia mensintesis protein (sintesis dilakukan oleh ribosom pada Retikulum Endoplasma).
5. **Pemisahan Sel Haiwan vs Sel Tumbuhan:** Organel khusus tumbuhan (dinding sel, kloroplas, vakuol pusat besar) tidak pernah dipaparkan pada model sel haiwan. Struktur dalaman GLB tidak direka-reka sekiranya tiada dalam model asal (`models/animal_cell_final.glb` dan `models/plant_cell_arselnel.glb`), dan setiap animasi *Living Cell* melabelkan visual konseptual serta pengetahuan tambahan (*enrichment*) secara telus.

### 1.3 Pendekatan Pedagogi & Teori Pembelajaran `[Inferens berasaskan Reka Bentuk Sistem]`
> *Nota Akademik: Nama teori di bawah tidak dinamakan secara eksplisit dalam kod sumber, tetapi ciri-ciri sistem yang dibina secara jelas mencerminkan prinsip-prinsip teori ini dan sangat sesuai dibincangkan dalam Bab 2 (Kajian Literatur).*

| Teori / Pendekatan Pedagogi | Justifikasi & Bukti Pelaksanaan dalam ARSelNel |
|---|---|
| **Teori Pembelajaran Multimedia Mayer (*Cognitive Theory of Multimedia Learning — CTML*)** | Gabungan visual 3D (*CellQuest 3D*, *Living Cell*), audio narasi (*Web Speech API*), label dinamik ringkas, video mikro 10 saat, dan teks penerangan berperingkat mengurangkan beban kognitif (*cognitive load*) dan memanfaatkan saluran visual-auditori secara serentak. |
| **Konstruktivisme & Pembelajaran Aktif (*Constructivism & Active Learning*)** | Murid meneroka sendiri model sel 3D (putar, zum, *Exploded View* 0–100%, *Terokai Organel* 360°), menjalankan *Makmal Eksplorasi 3D Maya* (8 stesen organel), dan membina pemahaman kendiri berbanding bacaan pasif buku teks 2D. |
| **Perancahan Pembelajaran (*Instructional Scaffolding — Vygotsky*)** | *Living Cell* menggunakan **Guided Mode** sebagai lalai (tiada *autoplay* tergesa-gesa; 46 langkah berstruktur menjawab 5 soalan: fungsi, bahan, proses, hasil, kepentingan). **SelBot AI** menyediakan butang tindakan pantas (*Permudahkan*, *Beri Analogi*, *Soalan KBAT*, *Kuiz Saya*) untuk membimbing murid mengikut tahap kefahaman. |
| **Pembelajaran Berasaskan Pengalaman (*Experiential Learning*)** | **Kotak ARSelNel** menghubungkan kad/kotak fizikal bercetak dengan 5 marker WebAR (Video, Nota, Sel Haiwan 3D, Sel Tumbuhan 3D, Makmal 3D) yang boleh dikunci dalam ruang nyata (*3DoF POV Lock*) dan diteroka serentak. |
| **Gamifikasi & Pembentukan Tabiat (*Gamification & Habit Loop*)** | **Daily Active Streak** (kiraan hari aktif Asia/Kuala_Lumpur, *Streak Freeze* 2/2, 6 lencana pingat sains SVG), 4 permainan sains interaktif (`games/*.html`), papan pendahulu (*leaderboard*), dan sijil digital Makmal 3D menyokong motivasi intrinsik dan ekstrinsik murid Tingkatan 1. |
| **Pembelajaran Terbeza & Sokongan Dwibahasa (DLP)** | Sokongan pertukaran BM/EN serta-merta membolehkan murid kelas aliran perdana (BM) dan kelas DLP (EN) menggunakan bahan visual 3D dan AR yang sama tanpa halangan bahasa. |

---

## 2. Metodologi Pembangunan Sistem

### 2.1 Bukti Proses Kejuruteraan Sebenar daripada Repositori `[Fakta Disahkan]`
Berdasarkan audit 183 komit Git pada branch `main`, sejarah fasa pembangunan (Fasa 2.9 hingga Fasa 5.2.8.7B.1), dan dokumen `AGENTS.md`:
1. **Pembangunan Berfasa & Iteratif (*Phased Iterative Prototyping*):** Sistem dibangunkan secara berperingkat melalui fasa kecil yang terkawal — bermula daripada teras platform pembelajaran & WebAR (Fasa 2.x), sistem dwibahasa global BM/EN (Fasa 3.0–3.6), pengalaman sel imersif 3D/AR (Fasa 4.1–4.2.8), pemantapan prestasi & aset (Fasa 5.0–5.2.1), sistem *Daily Active Streak* & profil fleksibel (Fasa 5.2.3–5.2.7.2), serta penyelarasan panduan interaktif & video mikro (Fasa 5.2.8–5.2.8.7B.1).
2. **Keputusan Berasaskan Ujian Fizikal & Maklum Balas Pengguna (*User-Feedback Driven Refinement*):** Beberapa ciri yang didapati tidak sesuai atau menjejaskan kejelasan pembelajaran selepas ujian peranti sebenar (seperti Fasa 4.3 *AR Cell Organisation* prosedural, Fasa 4.4 *Journey Inside the Cell*, dan Fasa 5.2.9 *Desktop AR Adaptive Controls*) telah dibatalkan dan digulung balik secara selektif (*selective rollback*) demi mengekalkan kualiti produk.
3. **Kejuruteraan Berpintu Regresi & Feature Flags (*Regression-Gated Delivery*):** Ciri baharu diperkenalkan di belakang `assets/js/arselnel-feature-flags.js` (lalai `false` semasa ujian pementasan, diaktifkan secara umum hanya selepas lulus ujian automatik, ujian pementasan Supabase *staging*, dan ujian fizikal HTTPS).
4. **Pengasingan Persekitaran Staging & Production:** Migrasi pangkalan data dan polisi RLS/RPC diuji pada projek Supabase *staging* berasingan (`arselnel-staging`) terlebih dahulu sebelum migrasi manual ke *production*.

### 2.2 Model Metodologi Rasmi FYP `[Tidak Diketahui / Perlu Maklumat Penyelidik]`
> **Peringatan Penting untuk ChatGPT & Penulis Tesis:** Kod repositori **tidak** mengandungi pengisytiharan rasmi sama ada projek FYP ini menggunakan model **ADDIE**, **Agile (Scrum/Kanban)**, **Prototyping Model**, **Waterfall**, atau **Design and Development Research (DDR)**. Penyelidik perlu mengesahkan model metodologi rasmi yang diluluskan oleh penyelia/fakulti sebelum menulis Bab 3 (Metodologi). *Cadangan keserasian:* Model **ADDIE** (untuk bidang Pendidikan/Teknologi Instruksional) atau **Iterative Prototyping / Agile** (untuk bidang Sains Komputer/Kejuruteraan Perisian) paling selari dengan bukti Git sebenar.

---

## 3. Pengujian & Penilaian Sistem

### 3.1 Pengujian Teknikal & Automasi yang Telah Dilaksanakan `[Fakta Disahkan]`
Repositori mempunyai bukti ujian teknikal yang meluas dalam folder `tests/` (246 skrip ujian & diagnostik):
1. **Ujian Regresi Automatik End-to-End (E2E):**
   - **37 suite regresi aktif** dengan **444 kes ujian lulus (444/444 PASS)** direkodkan sehingga Fasa 5.2.8.6/5.2.8.7.
   - Menggunakan Node.js + Headless Chrome (*Chrome DevTools Protocol / CDP*) dan **Playwright WebKit** (alat ujian tempatan di luar Git untuk mensimulasikan enjin Safari iOS).
2. **Ujian Responsif & Kebolehcapaian (Mobile-First & WCAG 2.2 AA):**
   - Diuji pada **7 saiz viewport piawai** (potret & landskap): `320×568`, `375×667`, `390×844`, `430×932`, `768×1024`, `1180×820`, dan `1440×900`.
   - Pengesahan sifar *horizontal overflow* (`scrollWidth <= innerWidth + 1`), sokongan `env(safe-area-inset-*)`, `:focus-visible`, `aria-label`, dan `prefers-reduced-motion`.
3. **Ujian Keselamatan Pangkalan Data, RLS & Konkurensi (PostgreSQL Sebenar):**
   - **14/14 semakan RLS & RPC PostgreSQL sebenar** lulus pada projek *staging* (`supabase/staging/STAGING_03_RLS_RPC_VALIDATION.sql`).
   - **25/25 ujian Supabase Auth, HTTP RPC & konkurensi berbilang sambungan** lulus (`tests/test_staging_streak_concurrency_MANUAL.js`), mengesahkan 5 *check-in* serentak hanya menghasilkan tepat 1 peningkatan *streak* dan pengasingan ketat antara akaun murid A dan murid B.
   - **9/9 ujian pendaftaran fleksibel, jantina & perlindungan peranan** lulus (mengesahkan cubaan menyuntik metadata `role=admin` semasa pendaftaran tetap menghasilkan `role=student`).
4. **Ujian Kestabilan Memori WebGL & Prestasi:**
   - Pengesahan sifar kebocoran memori GPU (*0 GPU leak*) merentasi kitaran 20× buka/tutup inspektor organel dan *Living Cell*.
   - Pengoptimuman aset imej PNG kepada WebP mengurangkan saiz repositori daripada ~317.89 MB kepada ~310.22 MB dan mempercepat masa muatan (*Cold/Warm Load*).
5. **Ujian Peranti Fizikal (*Physical Device Smoke Testing*):**
   - Diuji secara manual oleh pembangun pada telefon pintar fizikal (**iPhone Safari** pada URL produksi HTTPS `https://arselnel-seven.vercel.app`) bagi Kotak ARSelNel (5 marker AR, POV Lock, dropdown bahasa, cetak Kad AR), CellQuest 3D, SelBot AI, Pustaka Video, dan Daily Active Streak (pengesahan pertambahan hari aktif 1 → 2 hari pada 15–16 Disember 2026).

### 3.2 Penilaian Akademik / Ujian Pengguna Sebenar `[Tidak Diketahui / Perlu Maklumat Penyelidik]`
> **AMARAN INTEGRITI AKADEMIK:** Tiada data responden murid sekolah, data soal selidik guru, skor **SUS (*System Usability Scale*)**, skor **TAM (*Technology Acceptance Model*)**, atau markah **Ujian Pra dan Pasca (*Pre-Test / Post-Test*)** wujud dalam repositori ini.  
> **Peraturan untuk ChatGPT:** JANGAN sesekali mencipta angka responden (contohnya "30 orang murid Tingkatan 1"), skor min, nilai *p-value*, atau peratusan peningkatan markah. Sediakan hanya **templat jadual, cadangan instrumen penilaian, dan panduan analisis** sehingga penyelidik membekalkan data kajian sebenar.

---

## 4. Rangka Panduan Penulisan Akademik & FYP (Bab 1 hingga Bab 5)

Bahagian ini memetakan bukti sebenar ARSelNel kepada struktur piawai tesis/laporan FYP supaya ChatGPT dapat membantu penyelidik menulis secara tepat dan konsisten.

### 4.1 Abstrak
- **Elemen Utama:** Masalah pemahaman konsep sel 3D yang abstrak dalam Sains Tingkatan 1 (Bab 2 KSSM/DLP) → Objektif pembangunan platform pembelajaran WebAR & 3D berasaskan pelayar (**ARSelNel**) → Metodologi pembangunan *[sahkan dengan penyelidik]* → Ciri teras (Kotak ARSelNel WebAR 5-marker, CellQuest 3D dengan Exploded View & Living Cell 11 organel / 46 langkah, Makmal Eksplorasi 3D Maya, SelBot AI, Nota/Video/Kuiz/Permainan, Dwibahasa BM/EN, Daily Active Streak) → Ringkasan keputusan pengujian teknikal (37 suite / 444 kes ujian automatik, ujian staging RLS/RPC) + *[masukkan hasil UAT/penilaian responden setelah dijalankan]*.

### 4.2 Bab 1: Pengenalan
- **Latar Belakang:** Cabaran murid Tingkatan 1 memvisualisasikan struktur sel mikroskopik (organel 3D) dan proses biologi dinamik melalui rajah buku teks 2D statik.
- **Pernyataan Masalah:**
  1. Bahan pembelajaran konvensional (2D) menyukarkan pemahaman kedudukan ruang (*spatial understanding*) dan fungsi dinamik organel.
  2. Kebanyakan aplikasi AR pendidikan memerlukan muat turun aplikasi mudah alih bersaiz besar (*native app*), menyukarkan penggunaan di sekolah atau peranti murid pelbagai sistem operasi (iOS/Android/Laptop).
  3. Kurangnya integrasi menyeluruh antara visualisasi AR/3D, nota interaktif, tutor AI yang menepati silibus KSSM/DLP, gamifikasi tabiat harian, dan sokongan dwibahasa (BM/EN) dalam satu platform tunggal.
- **Objektif Projek (Cadangan selari dengan implementasi sebenar — perlu diselaraskan dengan proposal rasmi penyelidik):**
  1. Merekabentuk dan membangunkan platform pembelajaran Sains Tingkatan 1 berasaskan web (WebAR & 3D) yang menyokong kurikulum KSSM (BM) dan DLP (EN).
  2. Mengintegrasikan modul pembelajaran interaktif merangkumi *Kotak ARSelNel* (WebAR 5-marker), *CellQuest 3D* (*Exploded View*, *Terokai Organel*, *Living Cell*), *Makmal Eksplorasi 3D Maya*, *Nota Interaktif*, *Pustaka Video*, *SelBot AI*, *Kuiz & Permainan*, serta *Daily Active Streak*.
  3. Menguji kefungsian, keselamatan pangkalan data, keserasian merentas peranti, serta *[menilai kebolehgunaan / keberkesanan pembelajaran — jika termasuk dalam skop penyelidik]*.
- **Skop Projek:** Fokus kepada subjek Sains Tingkatan 1 (Bab 2: Sel Sebagai Unit Asas Hidupan), 3 peranan pengguna (Murid, Guru, Pentadbir), akses melalui pelayar web moden (tanpa pemasangan aplikasi natif).

### 4.3 Bab 2: Kajian Literatur
- **Tema Utama yang Disyorkan:**
  1. Realiti Terimbuh Berasaskan Web (*WebAR*) vs AR Natif dalam Pendidikan STEM.
  2. Visualisasi 3D & Animasi Saintifik Berpandu (*Exploded View*, *Cutaway Anatomy*, CTML Mayer) bagi topik Biologi/Sel.
  3. Tutor Kecerdasan Buatan (*AI Tutoring*) & Pengawalan Halusinasi Kurikulum (berkaitan seni bina *fallback* KSSM pada SelBot AI).
  4. Gamifikasi Pendidikan (*Daily Streak*, *Streak Freeze*, Lencana, Papan Pendahulu) terhadap pengekalan (*retention*) murid sekolah menengah.
  5. Perbandingan Sistem Sedia Ada (*Comparative Study*): Bandingkan ARSelNel dengan aplikasi/platform seperti *Merge Cube*, *Visible Biology*, *Sketchfab*, atau buku teks AR KPM dari aspek: tiada muat turun aplikasi (WebAR), sokongan dwibahasa BM/EN DLP, 4 modul AR serentak dengan 3DoF POV Lock, integrasi AI KSSM, dan CMS guru.

### 4.4 Bab 3: Metodologi
- Terangkan model metodologi rasmi *[sahkan dengan penyelidik]* dan kaitkan fasa-fasanya dengan sejarah pembangunan sebenar ARSelNel.
- Sertakan Rajah Seni Bina Sistem, Rajah Kes Penggunaan (*Use Case*), Rajah Aliran Data/Jujukan (*Sequence*), Reka Bentuk Pangkalan Data (ERD Supabase), Reka Bentuk Antara Muka (Sistem 7 Tema Warna & Mobile-First), serta Pelan Pengujian (Unit/Regresi Automatik, Keselamatan RLS, Keserasian Pelayar, dan UAT). *(Semua rajah Mermaid teknikal tersedia dalam `ARSELNEL_TECHNICAL_DOCUMENTATION.md` dan `ARSELNEL_MASTER_CONTEXT.md`.)*

### 4.5 Bab 4: Pembangunan, Pengujian & Keputusan
- Perincikan setiap modul yang berjaya dibina dengan bukti tangkapan skrin, struktur fail, logik algoritma teras (POV Lock 3DoF, Exploded View & Adaptive Framing, Living Cell 46 langkah, SelBot Multi-Provider Fallback, Streak RPC Atomik), dan sistem keselamatan RLS Supabase.
- Bentangkan jadual keputusan ujian teknikal yang disahkan:
  - 37 suite regresi automatik (444/444 lulus).
  - 14/14 ujian PostgreSQL RLS/RPC + 25/25 ujian konkurensi & Auth.
  - Pengoptimuman prestasi imej PNG → WebP (~10 MB penjimatan).
  - Ujian lintas pelayar (Chromium & WebKit) pada 7 viewport.
  - *[Ruangan khas untuk keputusan UAT / SUS / Ujian Pra-Pasca daripada penyelidik.]*

### 4.6 Bab 5: Perbincangan, Kekangan & Kesimpulan
- **Ringkasan Pencapaian:** Pemetaan semula kepada setiap objektif Bab 1.
- **Kekangan Sebenar Sistem `[Fakta Disahkan]`:**
  1. **Kebolehcapaian WebGL/AR:** Kanvas 3D dan kamera AR mempunyai kekangan semula jadi bagi pengguna pembaca skrin penuh (telah didedahkan secara telus mengikut garis panduan WCAG 2.2 AA, dengan panel senarai organel HTML dan narasi suara sebagai sokongan alternatif).
  2. **Kebergantungan Kamera & Pencahayaan Fizikal:** Penjejakan imej MindAR memerlukan pencahayaan yang mencukupi dan cetakan kad marker yang jelas.
  3. **Had Storan & Repositori Statik:** Model GLB beresolusi tinggi (`plant_cell_arselnel.glb` 12.84 MB) memerlukan muat turun awal yang baik; saiz repositori dikawal ketat di bawah 330 MB.
  4. **Kandungan CMS Dwibahasa & Google OAuth:** Migrasi terjemahan kandungan CMS penuh (`cms_content_translations`) masih pada peringkat cadangan SQL (belum dijalankan pada *production*), dan ujian langsung Google OAuth akaun baharu masih menunggu pengesahan akhir.
- **Cadangan Penambahbaikan Masa Hadapan:** Melengkapkan video mikro 10 saat bagi modul selain CellQuest (Fasa 5.2.8.7C), mengaktifkan CMS dwibahasa penuh pada *production*, menambah bab Sains Tingkatan 1 yang lain, dan menjalankan kajian kuasi-eksperimen skala lebih besar di sekolah.

---

## 5. Inovasi, Keunikan & Sumbangan Projek `[Fakta Disahkan]`

1. **Zero-Install WebAR Multi-Modul dengan 3DoF POV Lock:** Murid hanya mengimbas *Kotak ARSelNel* melalui pelayar web (tanpa pasang aplikasi), dan boleh mengunci hingga **4 modul AR serentak** (Video, Nota, Sel Haiwan 3D, Sel Tumbuhan 3D) di ruang sekeliling menggunakan 3DoF POV Lock serta *Alih Arah*.
2. **Enjin Visualisasi *Living Cell* Berpandu (11 Organel, 46 Langkah):** Bukan sekadar model 3D statik atau animasi zarah tanpa konteks — setiap animasi menjawab 5 persoalan saintifik secara berperingkat (*Guided Mode*) dengan pematuhan ketat ketepatan biologi KSSM/DLP, ikon anatomi SVG seragam, dan pemilihan model keratan rentas (*cutaway*) automatik untuk nukleus, mitokondrion, dan kloroplas.
3. **Pertukaran Dwibahasa BM/EN Masa Nyata Tanpa Reset Sesi:** Menukar bahasa antara KSSM (BM) dan DLP (EN) tidak mengganggu kamera AR, penjejakan MindAR, kunci POV 3DoF, masa mainan video, halaman PDF, atau sejarah sembang SelBot AI.
4. **Tutor AI KSSM Berdaya Tahan (*Resilient Multi-Provider Fallback*):** `api/selbot/chat.js` menggabungkan Gemini + fallback OpenAI/Groq + Enjin Peraturan KSSM tempatan dengan kawalan had kadar (20 permintaan/minit) dan *timeout* berhad (`1.8s` untuk pangkalan data, `24s` untuk klien) agar perkhidmatan kekal responsif walaupun API luaran sibuk.
5. **Gamifikasi Tabiat Harian Selamat Konkurensi:** Sistem *Daily Active Streak* menggunakan RPC PostgreSQL `SECURITY DEFINER` berzon masa `Asia/Kuala_Lumpur` yang tahan *race condition* (disahkan 5 *check-in* serentak) serta polisi RLS ketat.

---

## 6. Persediaan Pembentangan, Poster & Soalan Viva

### 6.1 Struktur Disyorkan untuk Slide Pembentangan & Poster FYP
- **Poster (A1/A0):** Tajuk & Logo ARSelNel → Pernyataan Masalah & Objektif → Seni Bina Sistem (Ringkas) → Galeri Antara Muka (Kotak ARSelNel, CellQuest Living Cell, Daily Streak, SelBot AI) → Metodologi & Keputusan Ujian (37 Suite / 444 Kes, 14/14 RLS, 25/25 Konkurensi + *[Data UAT]*) → Impak & Kod QR Demo (`https://arselnel-seven.vercel.app`).
- **Demo Langsung Viva (5–7 minit disyorkan):**
  1. Tunjukkan Dashboard + *Daily Active Streak* + tukar bahasa BM ↔ EN secara langsung.
  2. Buka *CellQuest 3D*: tunjukkan *Exploded View* → klik Mitokondrion/Kloroplas (*Terokai Organel* keratan rentas) → mainkan *Living Cell* (Guided Mode + narasi).
  3. Buka *Kotak ARSelNel* pada telefon pintar: imbas 1–2 marker Kad AR, kunci dengan 3DoF POV Lock, tunjukkan *Tambah Imbasan Baharu*.
  4. Tunjukkan *SelBot AI* (tanya soalan KBAT) dan *Panel Admin/Guru* secara ringkas.

### 6.2 Bank Soalan Viva & Cadangan Jawapan Berasaskan Bukti

| No. | Soalan Lazim Panel Penilai Viva | Cadangan Jawapan Berasaskan Bukti Sebenar ARSelNel |
|---|---|---|
| 1 | **Mengapa guna WebAR (MindAR + Three.js) dan bukan aplikasi natif (Unity/ARCore/ARKit)?** | Untuk sekolah di Malaysia, murid menggunakan pelbagai peranti (Android, iPhone, laptop makmal). WebAR membolehkan akses terus melalui URL (`https://arselnel-seven.vercel.app`) tanpa muat turun APK/App Store yang besar, menjimatkan storan telefon murid, dan memudahkan kemas kini kurikulum serta-merta melalui Vercel. |
| 2 | **Mengapa tidak guna framework berat seperti React/Next.js atau Unity WebGL?** | Seni bina *Vanilla HTML5/CSS3/ES6+* dengan *zero-build pipeline* mengurangkan beban saiz muat turun pada rangkaian internet sekolah yang sederhana, mengelakkan konflik kitaran hayat DOM dengan kanvas WebGL/MindAR, dan memastikan kepantasan *Cold Load* yang tinggi pada telefon pintar spesifikasi rendah. |
| 3 | **Bagaimana anda memastikan ketepatan saintifik animasi 3D dan jawapan SelBot AI?** | Pertama, semua 46 langkah *Living Cell* disemak mengikut DSKP Sains Tingkatan 1 KSSM/DLP dengan kawalan salah konsep yang didokumentasikan dalam `AGENTS.md` (contoh: nukleus menggunakan mRNA bukan denyutan elektrik; Jasad Golgi tidak mensintesis protein). Kedua, *SelBot AI* menggunakan *system prompt* terkawal silibus Tingkatan 1 dan mempunyai enjin peraturan KSSM tempatan sebagai *fallback*. |
| 4 | **Bagaimana keselamatan data murid dan integriti *Daily Streak* dijamin?** | Semua jadual Supabase mengaktifkan **Row Level Security (RLS)** (103 polisi). Murid tidak mempunyai kebenaran `INSERT/UPDATE/DELETE` langsung ke atas jadual *streak*; perubahan hanya dibenarkan melalui fungsi RPC `SECURITY DEFINER` (`record_daily_streak_checkin()`) yang mengesahkan `auth.uid()`, menyemak peranan murid, menggunakan zon masa pelayan `Asia/Kuala_Lumpur`, dan telah lulus ujian konkurensi 5 sambungan serentak. Selain itu, pendaftaran murid baharu tidak boleh memanipulasi metadata untuk mendapatkan peranan `admin`. |
| 5 | **Apakah masalah teknikal paling mencabar semasa pembangunan dan bagaimana anda menyelesaikannya?** | *(Contoh kukuh dari sejarah sebenar)*: (a) Kebocoran klik/pertindihan lapisan gestur pada *Kotak ARSelNel* telefon pintar yang menyekat butang POV Lock dan *Add New Scan* — diselesaikan dengan seni bina *z-index* berstruktur, pematikan `pointer-events` segera, dan ujian *hit-test* `elementFromPoint`; (b) Cetakan Kad AR iOS Safari menghasilkan halaman A4 kosong — diselesaikan dengan dokumen cetakan kendiri + fallback PDF rasmi 5-marker; (c) Prestasi muatan imej PNG bersaiz >10 MB — dioptimumkan kepada format WebP. |
| 6 | **Mengapa beberapa ciri (seperti AR Organisasi Sel 3D prosedural) dibuang semasa pembangunan?** | Berdasarkan ujian fizikal dan prinsip reka bentuk berpusatkan pengguna, model prosedural tersebut didapati kurang tepat secara visual berbanding model GLB sebenar dan bertindih dengan modul nota/permainan organisasi sel sedia ada. Menggugurkannya melalui *selective rollback* memastikan kualiti saintifik dan kestabilan platform kekal pada tahap tertinggi. |
| 7 | **Bagaimana anda menguji sistem ini secara menyeluruh?** | Kami menjalankan 37 suite ujian regresi automatik (444 kes ujian lulus) menggunakan Headless Chrome CDP dan Playwright WebKit merentasi 7 viewport peranti, 14 semakan RLS/RPC PostgreSQL sebenar + 25 ujian konkurensi pada Supabase *staging*, serta ujian fizikal pada iPhone Safari di persekitaran produksi HTTPS. *(Tambahkan keputusan UAT/responden anda di sini apabila tersedia.)* |

---

## 7. Maklumat Belum Diketahui & Soalan untuk Penyelidik (Seksyen 17)

Untuk membolehkan ChatGPT melengkapkan penulisan tesis, abstrak, Bab 1–5, dan slaid pembentangan tanpa sebarang andaian palsu, penyelidik perlu menjawab soalan berikut dan memberikannya kepada ChatGPT:

1. **Identiti Akademik & Pentadbiran FYP:**
   - Apakah nama penuh universiti, fakulti, program pengajian, dan kod kursus FYP anda?
   - Siapakah nama penuh anda (penyelidik) dan nama penyelia (*supervisor*)?
   - Apakah tajuk rasmi FYP yang didaftarkan (dalam BM dan/atau EN)?
   - Apakah huraian akronim rasmi **ARSELNEL** pada muka hadapan tesis anda? *(Repositori merekodkan "Augmented Reality Science Educational Learning Network & Experiential Lab" dalam `PROJECT_CONTEXT.md`, namun ada kemungkinan anda menggunakan takrifan BM seperti "AR + Sel + Organel" — sila sahkan.)*
2. **Metodologi Kajian Rasmi:**
   - Apakah model metodologi pembangunan yang diluluskan dalam Bab 3 anda (contoh: ADDIE, Agile, Prototyping, DDR, atau Waterfall)?
3. **Pengujian Pengguna & Penilaian Akademik (UAT / Kajian Lapangan):**
   - Adakah anda telah menjalankan ujian pengguna bersama murid Tingkatan 1 atau guru Sains? Jika ya, di sekolah manakah (atau tanpa nama/anonim), berapakah bilangan sampel responden (`n = ?`), dan bagaimana kaedah persampelan?
   - Apakah instrumen kajian yang digunakan (contoh: SUS, TAM, soal selidik Skala Likert, temu bual guru, atau Ujian Pra & Pasca)?
   - Apakah hasil statistik sebenar (skor min, sisihan piawai, peratusan, ujian-t, atau maklum balas kualitatif)?
   - Adakah kelulusan etika penyelidikan / kebenaran KPM / JPN / sekolah diperlukan dan telah diperoleh?
4. **Sasaran Akhir Projek:**
   - Adakah projek ini turut disasarkan untuk pertandingan inovasi (contoh: MTE, ITEX, i-ENVEX, pertandingan inovasi fakulti) atau penerbitan kertas kerja jurnal/persidangan?
   - Apakah format templat tesis yang digunakan (contoh: APA edisi ke-7, IEEE, gaya UTM/UPM/UPSI/UiTM/UKM)?
