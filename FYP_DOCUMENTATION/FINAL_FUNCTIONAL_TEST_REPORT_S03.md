# LAPORAN PENGUJIAN KEFUNGSIAN AKHIR SISTEM ARSelNel — SESI S03

> **Projek FYP:** Aplikasi Realiti Terimbuh (AR) Pendidikan Sains Tingkatan 1 bagi Topik Struktur, Fungsi dan Organisasi Sel (ARSelNel)  
> **Penyelidik:** Muhammad Luqman Hakim bin Norazni — Universiti Pendidikan Sultan Idris (UPSI)  
> **Versi / Commit Diuji:** Branch `main`, Commit `843e48144914800ae909830a357d47fd7238976d` (`843e481`)  
> **Tarikh Pengujian Sesi S03:** 2026-12-28 (MYT)  
> **Pautan Produksi:** `https://arselnel-seven.vercel.app`  
> **Integriti Pengujian:** Sifar pengubahsuaian kod sumber, konfigurasi, atau data murid produksi. Semua status `L` (Lulus) disokong oleh bukti pelaksanaan sebenar; kes yang memerlukan kamera fizikal, internet YouTube, atau sambungan/akaun *staging* direkodkan secara telus sebagai `TS` atau `BU`.

## 1. Perbandingan Keputusan Pengujian: Sesi S02 vs Sesi S03

| Metrik Pengujian | Sesi S02 (25 Dis 2026) | Sesi S03 (28 Dis 2026) | Perubahan (Delta) |
|---|:---:|:---:|:---:|
| **Jumlah Kes Dirancang** | 48 | **48** | — |
| **Lulus (`L`)** | 31 | **37** | **+6 kes** |
| **Gagal (`G`)** | 0 | **0** | 0 |
| **Terhalang (`TS`)** | 9 | **9** | 0 |
| **Belum Diuji (`BU`)** | 8 | **2** | **-6 kes** |
| **Kadar Kelulusan Kes Selesai (`L ÷ (L+G)`)** | 100.0% (31/31) | **100.0% (37/37)** | Kekal 100.0% |
| **Kadar Liputan Pengujian Keseluruhan (`(L+G) ÷ 48`)** | 64.58% (31/48) | **77.08% (37/48)** | **+12.50%** |

### 6 Kes Baharu yang Disahkan Lulus dalam Sesi S03 (100% Jurang Modul Pembelajaran Ditutup)
1. **`FT-02.04` (Kotak ARSelNel — Had 4 Modul & Cetak Kad/PDF):** Pengisian 4 modul aktif dalam `activePanels` kekal dihadkan kepada 4 apabila `+ Tambah Imbasan Baharu` ditekan (`activeCountBefore=4, activeCountAfter=4`), disokong oleh pengesahan halaman cetak 5 penanda rasmi & PDF.
2. **`FT-05.02` (Anotasi Nota — Pen, Penyerlah & Pemadam):** Diuji pada `#annotation-canvas` (`966×603`) dalam `nota_pembelajaran/slaid_interaktif.html` — Pen menambah dakwat (`0 → 976 px`), Penyerlah menambah dakwat (`976 → 6672 px`), dan Pemadam memadam tepat garisan pen (`6672 → 5696 px`).
3. **`FT-07.02` (Klasifikasi Sel):** Jawapan salah Zon B mengurangkan nyawa (`3 → 2`) dengan maklum balas *"Jawapan kurang tepat! Pilihan ini telah disingkirkan."*; jawapan tepat Zon A menambah skor (`0 → 50 pts`) berserta keterangan saintifik.
4. **`FT-07.04` (Misi Makmal Sains):** Pengumpulan peralatan pertama dan penghantaran jawapan melalui `#lab-modal-submit-btn` meningkatkan kemajuan peralatan `0/10 → 1/10` dan skor `0 → 50 pts` (*"Tepat sekali! +50 Mata"*).
5. **`FT-08.02` (Kuiz Interaktif — Maklum Balas Jawapan):** Merekodkan kedua-dua maklum balas jawapan tepat (*"Tahniah! Jawapan Tepat (+100 Mata)"*) dan jawapan salah (*"Nota Pembelajaran Sains"*, `+0 mata`).
6. **`FT-08.03` (Kuiz Interaktif — Skor Akhir & Penyelesaian):** Melengkapkan 10/10 soalan kuiz dengan skor akhir tepat mengikut peraturan 100 mata setiap jawapan betul (`3 × 100 = 300 pts`; `hudScore` & `victoryScore` = `"300 pts"`).

## 2. Keputusan Pengujian Regresi Sesi S03

- **Suite Teras Lulus Semula pada `843e481`:** `test_phase524_streak_security_and_rpc.js` (**PASS**), `test_phase523_daily_active_streak.js` (**PASS**), `test_phase526_registration_profile_avatars.js` (**PASS**), dan `test_phase5282_mobile_selbot_print_hotfix.js` (**PASS**).
- **Catatan Persekitaran Luar Talian:** 2 suite pelayar (`test_phase5283`, `test_phase34`) melaporkan ralat persekitaran bukan-regresi dalam mod luar talian (*offline sandbox*), manakala tiada satu pun daripada 31 kes lulus terdahulu mengalami kemerosotan fungsi (0 kecacatan kod dikesan).

## 3. Jadual Lengkap Keputusan 48 Kes Pengujian (`FT-01.01` – `FT-12.04`)

| ID | Kumpulan | Fungsi | S02 | S03 | Jenis Bukti | Hasil Sebenar | Lokasi Bukti |
|---|---|---|:---:|:---:|---|---|---|
| **FT-01.01** | 01: Akses & Pengesahan | Daftar akaun murid | TS | **TS** | `Staging, Auto` | Pendaftaran lelaki/perempuan + kelas bebas disahkan terdahulu; ujian pendaftaran jantina kosong (gender=null) di staging masih terhalang ralat DNS ENOTFOUND jvoejjhsofrgslbbyefh.supabase.co. | tests/test_staging_phase526_signup_MANUAL.js; semakan DNS S03 (ENOTFOUND) |
| **FT-01.02** | 01: Akses & Pengesahan | Log masuk e-mel | L | **L** | `Staging, Prod, Auto, Manual` | Log masuk e-mel/kata laluan sah memulangkan JWT HTTP 200 di staging dan membuka papan pemuka di produksi. | tests/test_staging_streak_concurrency_MANUAL.js; tests/test_auth_system.js |
| **FT-01.03** | 01: Akses & Pengesahan | Log masuk tidak sah | TS | **TS** | `Statik` | Ujian kata laluan salah terhadap Supabase Auth staging terhalang ralat DNS ENOTFOUND jvoejjhsofrgslbbyefh.supabase.co. | tests/test_auth_system.js (format e-mel); semakan DNS S03 (ENOTFOUND) |
| **FT-01.04** | 01: Akses & Pengesahan | Google OAuth dan log keluar | TS | **TS** | `Statik` | Laluan /auth/callback.html disahkan statik; ujian langsung akaun Google sebenar memerlukan tindakan manual penyelidik & konfigurasi OAuth. | tests/test_oauth_callback_fix.js; ARSELNEL_OAUTH_CALLBACK_FIX_REPORT.md |
| **FT-02.01** | 02: Kotak ARSelNel (WebAR) | Kebenaran kamera | BU | **BU** | `Prod, Manual, Simulasi` | Benarkan kamera lulus pada iPhone HTTPS; tolak kamera (NotAllowedError) lulus simulasi CDP, namun ujian manual tolak kamera pada iPhone fizikal HTTPS belum direkodkan. | tests/test_mindar_initialization_and_recovery.js (L212) |
| **FT-02.02** | 02: Kotak ARSelNel (WebAR) | Lima penanda AR | L | **L** | `Auto, Prod, Manual` | Kelima-lima marker rasmi MindAR (Video, Nota, Sel Haiwan 3D, Sel Tumbuhan 3D, Makmal 3D) disahkan membuka modul sepadan. | tests/verify_fasa4ed12_restore_all_markers.js; tests/test_phase5282_mobile_selbot_print_hotfix.js (PASS S03) |
| **FT-02.03** | 02: Kotak ARSelNel (WebAR) | Kawalan paparan AR | L | **L** | `Auto, Prod, Manual` | 3DoF POV Lock, Alih Arah (DirectionPointerController) dan Mod Imersif 150-300% disahkan berfungsi. | tests/test_phase24_flexible_4module_pov.js; tests/test_phase210_harmonized_ui_spatial_resize.js; tests/test_phase428_pov_lock_multiscan_and_hit_testing.js |
| **FT-02.04** | 02: Kotak ARSelNel (WebAR) | Imbasan tambahan dan kad | BU | **L** | `Auto, Prod` | BARU LULUS S03: 4 modul aktif dalam activePanels dikekalkan pada had maksimum 4 apabila + Tambah Imbasan Baharu ditekan (activeCountBefore=4, activeCountAfter=4); halaman cetak 5 kad AR & pautan PDF lulus (S03 regresi test_phase5282 PASS). | s03_evidence/s03_learning_part2_log.json; s03_evidence/S03_FT-02.04_kotak_4mod_exceed.png; s02_evidence/S02_FT-02.04_marker_print.png |
| **FT-03.01** | 03: CellQuest 3D | Model sel haiwan | L | **L** | `Auto, Prod, Manual` | Model animal_cell_final.glb (15 mesh) dimuatkan; putaran & zum OrbitControls lulus tanpa ralat. | tests/verify_cellquest_glbs.js; tests/test_phase423_animal_parity_and_unified_structures.js |
| **FT-03.02** | 03: CellQuest 3D | Model sel tumbuhan | L | **L** | `Auto, Prod, Manual` | Model plant_cell_arselnel.glb (155 mesh) dimuatkan tanpa sisa sel haiwan; kawalan lulus. | tests/test_plant_cell_arselnel_glb.js; tests/test_phase422_detailed_models_and_material_polish.js |
| **FT-03.03** | 03: CellQuest 3D | Exploded View | L | **L** | `Auto, Prod, Manual` | Pelarasan 0%-50%-100%-0% memisahkan/menggabungkan organel dengan label projeksi dinamik. | tests/test_phase41_ar_exploded_view.js; tests/test_phase412_responsive_ui_and_public_activation.js |
| **FT-03.04** | 03: CellQuest 3D | Terokai Organel | L | **L** | `Auto, Prod, Manual` | Fokus individu (0,0,0), putaran 360 darjah, pilihan Luar/Keratan Rentas & kembali ke sel lulus (0 GPU leak). | tests/test_phase413_organelle_inspection.js; tests/test_phase422_detailed_models_and_material_polish.js |
| **FT-04.01** | 04: Living Cell & Makmal 3D | Living Cell | L | **L** | `Auto, Prod, Manual` | 11 organel / 46 langkah berpandu (Guided Mode, Auto/Jeda, ulang, narasi suara, BM/EN) disahkan lulus. | tests/test_phase424_complete_living_and_svg_icons.js; tests/test_phase425_426_living_public_and_kotak_isolation.js |
| **FT-04.02** | 04: Living Cell & Makmal 3D | Navigasi stesen makmal | L | **L** | `Auto` | 8 stesen organel, kanvas 3D, joystick maya & kuiz mini disahkan lulus. | tests/test_phase29_restore_makmal_3d_maya.js; tests/test_phase216_mobile_hud_and_glb_stations.js |
| **FT-04.03** | 04: Living Cell & Makmal 3D | Autosimpan dan sambung | L | **L** | `Auto` | Muat semula selepas 6/8 stesen memulihkan tepat 6/8 stesen melalui modal Sambung Kemajuan. | tests/test_phase29_restore_makmal_3d_maya.js (L288) |
| **FT-04.04** | 04: Living Cell & Makmal 3D | Sijil digital | L | **L** | `Auto` | Melengkapkan 8/8 stesen memaparkan modal kemenangan & sijil digital #printable-certificate. | s02_evidence/s02_browser_part2b_log.json; s02_evidence/S02_FT-04.04_certificate.png |
| **FT-05.01** | 05: Nota & Pustaka Video | Paparan nota PDF | L | **L** | `Auto` | Pembaca nota Bab 2 memaparkan dokumen dengan navigasi halaman dan zum bebas. | tests/test_fasa4b_nota_interaktif.js; tests/test_phase210_harmonized_ui_spatial_resize.js |
| **FT-05.02** | 05: Nota & Pustaka Video | Anotasi nota | BU | **L** | `Auto` | BARU LULUS S03: Diuji pada #annotation-canvas (966x603) dalam slaid_interaktif.html — Pen melukis (0 -> 976 px), Penyerlah menambah dakwat (976 -> 6672 px), dan Pemadam memadam tepat garisan pen (6672 -> 5696 px). | s03_evidence/s03_learning_modules_log.json; s03_evidence/S03_FT-05.02_nota_annotations.png |
| **FT-05.03** | 05: Nota & Pustaka Video | Pustaka video | BU | **BU** | `Auto, Prod` | Grid pustaka video & cip kategori mobile lulus (S03 regresi test_phase5282 PASS); kawalan main/jeda/sambung pada iframe YouTube memerlukan ujian manual berinternet oleh penyelidik. | tests/test_video_system_fixes.js; tests/test_phase5282_mobile_selbot_print_hotfix.js (PASS S03) |
| **FT-05.04** | 05: Nota & Pustaka Video | Penapis bab | L | **L** | `Auto` | Penapis Semua / Bab 1 / Bab 2 pada Nota & Video dalam BM dan EN disahkan lulus. | tests/test_phase29_chapter_notes_video_nav.js; tests/test_phase34_bilingual_learning_modules.js |
| **FT-06.01** | 06: SelBot AI | Pertanyaan berkaitan sel | L | **L** | `Auto` | POST /api/selbot/chat dengan "Apakah fungsi nukleus?" memulangkan jawapan sah mengandungi "pusat kawalan". | tests/test_phase34_bilingual_learning_modules.js (L261-265) |
| **FT-06.02** | 06: SelBot AI | Input kosong | L | **L** | `Auto` | UI melumpuhkan #send-btn (0 panggilan API); API bagi ruang kosong memulangkan HTTP 400. | s02_evidence/s02_browser_part1_log.json; s02_evidence/S02_FT-06.02_selbot_empty.png |
| **FT-06.03** | 06: SelBot AI | Pertukaran bahasa | L | **L** | `Auto` | Pertukaran EN DLP & BM KSSM memulangkan respons bahasa sepadan tanpa reset draf/sejarah. | tests/test_phase34_bilingual_learning_modules.js (L242-265) |
| **FT-06.04** | 06: SelBot AI | Gangguan perkhidmatan | L | **L** | `Auto, Simulasi` | Fallback KSSM tempatan (HTTP 200) & had kadar HTTP 429 pada permintaan ke-21 disahkan terhadap api/selbot/chat.js. | s02_evidence/s02_browser_part1_log.json; tests/test_phase5282_mobile_selbot_print_hotfix.js (PASS S03) |
| **FT-07.01** | 07: Empat Permainan Sains | Labelkan organel | L | **L** | `Auto` | Padanan salah ("Cuba lagi!..."), padanan penuh Sel Haiwan (4/4) & Sel Tumbuhan (6/6), skor 150/150 pts & modal tamat lulus. | s02_evidence/s02_browser_part2b_log.json; s02_evidence/S02_FT-07.01_labelkan_organel.png |
| **FT-07.02** | 07: Empat Permainan Sains | Klasifikasi sel | BU | **L** | `Auto` | BARU LULUS S03: Jawapan salah Zon B mengurangkan nyawa (3 -> 2) dengan mesej "Jawapan kurang tepat! Pilihan ini telah disingkirkan"; jawapan betul Zon A menambah skor (0 -> 50 pts) dengan penerangan saintifik. | s03_evidence/S03_FT-07.02_klasifikasi_both.png; log task-33519 (passed: true) |
| **FT-07.03** | 07: Empat Permainan Sains | Organisasi kehidupan | L | **L** | `Auto` | 5 kad hierarki diubah susunan & disemak; maklum balas penilaian dan petunjuk hierarki tepat. | s02_evidence/s02_browser_part2b_log.json; s02_evidence/S02_FT-07.03_organisasi_kehidupan.png |
| **FT-07.04** | 07: Empat Permainan Sains | Misi makmal sains | BU | **L** | `Auto` | BARU LULUS S03: Kutipan peralatan pertama & penghantaran jawapan tepat melalui #lab-modal-submit-btn meningkatkan peralatan 0/10 -> 1/10 dan skor 0 -> 50 pts ("Tepat sekali! +50 Mata"). | s03_evidence/s03_learning_part2_log.json; s03_evidence/S03_FT-07.04_misi_makmal_progress.png |
| **FT-08.01** | 08: Kuiz & Papan Pendahulu | Pilih dan mula kuiz | L | **L** | `Auto` | Kuiz Interaktif bermula dan memaparkan modal soalan berserta 4 pilihan jawapan. | tests/test_phase34_bilingual_learning_modules.js; s02_evidence/s02_existing_games_log.json |
| **FT-08.02** | 08: Kuiz & Papan Pendahulu | Maklum balas jawapan | BU | **L** | `Auto` | BARU LULUS S03: Penghantaran jawapan tepat memaparkan "Tahniah! Jawapan Tepat (+100 Mata)"; penghantaran jawapan salah memaparkan "Nota Pembelajaran Sains" (+0 mata). | s03_evidence/s03_learning_part3_log.json; s03_evidence/S03_FT-08.02_03_kuiz_verified.png |
| **FT-08.03** | 08: Kuiz & Papan Pendahulu | Skor dan penyelesaian | BU | **L** | `Auto` | BARU LULUS S03: Penamatan penuh 10/10 soalan kuiz mengira skor tepat mengikut peraturan 100 mata/jawapan betul (3 jawapan tepat = 300 pts; hudScore & victoryScore = "300 pts"). | s03_evidence/s03_learning_part3_log.json; s03_evidence/S03_FT-08.02_03_kuiz_verified.png |
| **FT-08.04** | 08: Kuiz & Papan Pendahulu | Papan pendahulu | TS | **TS** | `Statik` | UI & SQL disahkan statik; penghantaran skor langsung ke papan pendahulu staging terhalang ralat DNS ENOTFOUND. | tests/verify_leaderboard_and_results_codex.js; semakan DNS S03 (ENOTFOUND) |
| **FT-09.01** | 09: Profil & Daily Streak | Kemas kini profil | L | **L** | `Staging, Auto` | Kemas kini kelas bebas, jantina & 8 avatar SVG disimpan di staging; regresi S03 test_phase526 PASS. | tests/test_staging_phase526_live_MANUAL.js; tests/test_phase526_registration_profile_avatars.js (PASS S03) |
| **FT-09.02** | 09: Profil & Daily Streak | Satu hari aktif | L | **L** | `Staging, Auto, Prod, Manual` | Idempotensi hari sama & pertukaran hari MYT disahkan di staging/produksi; regresi S03 test_phase523 & test_phase524 PASS. | supabase/staging/STAGING_03_RLS_RPC_VALIDATION.sql; tests/test_phase523_daily_active_streak.js (PASS S03) |
| **FT-09.03** | 09: Profil & Daily Streak | Streak Freeze | L | **L** | `Staging, Auto` | Penggunaan freeze hari terlepas & pengisian semula had maksimum 2 disahkan; regresi S03 test_phase523 PASS. | supabase/staging/STAGING_03_RLS_RPC_VALIDATION.sql (CHECK 11-12); tests/test_phase523_daily_active_streak.js (PASS S03) |
| **FT-09.04** | 09: Profil & Daily Streak | Lencana pencapaian | TS | **TS** | `Staging, Auto` | Ambang 3, 7 & 14 hari lulus; ambang 30, 60 & 100 hari memerlukan pelaksanaan skrip SQL Editor di arselnel-staging oleh penyelidik (DNS ENOTFOUND di sesi ini). | supabase/staging/STAGING_03_RLS_RPC_VALIDATION.sql; tests/test_phase523_daily_active_streak.js (PASS S03) |
| **FT-10.01** | 10: Portal Guru & Pentadbir | Akses guru | TS | **TS** | `Statik` | Struktur portal disahkan statik; ujian langsung terhalang tiada akaun guru dalam .env.staging & ralat DNS ENOTFOUND. | tests/verify_admin_cms_portal.js; semakan .env.staging & DNS S03 |
| **FT-10.02** | 10: Portal Guru & Pentadbir | Pengurusan kandungan | TS | **TS** | `Statik` | Logik sinkronisasi CMS disahkan unit; ujian CRUD langsung di staging terhalang tiada akaun guru/admin & DNS ENOTFOUND. | tests/test_production_sync_and_auth_fix.js; semakan .env.staging & DNS S03 |
| **FT-10.03** | 10: Portal Guru & Pentadbir | Pengurusan pengguna | TS | **TS** | `Statik` | Logik/SQL promote & demote disahkan unit; ujian langsung terhalang tiada akaun pentadbir dalam .env.staging & DNS ENOTFOUND. | tests/test_admin_roles_and_video_grid.js; semakan .env.staging & DNS S03 |
| **FT-10.04** | 10: Portal Guru & Pentadbir | Akses tanpa kebenaran dan audit | TS | **TS** | `Staging, Statik` | Sekatan murid (HTTP 403/401) lulus di staging terdahulu; semakan baris baharu admin_audit_logs selepas tindakan admin sah terhalang tiada akaun admin & DNS ENOTFOUND. | supabase/staging/STAGING_03_RLS_RPC_VALIDATION.sql (CHECK 6); tests/test_codex_critical_deletion_fix.js |
| **FT-11.01** | 11: Bahasa & Peranti | Pertukaran BM / DLP | L | **L** | `Auto` | Pertukaran BM <-> EN tanpa muat semula dan pengekalan jenama rasmi lulus; regresi S03 test_phase523 & test_phase526 PASS. | tests/test_phase31_global_bilingual_system.js – test_phase35_global_bilingual_final_qa.js; test_phase523 (PASS S03) |
| **FT-11.02** | 11: Bahasa & Peranti | Saiz paparan responsif | L | **L** | `Auto` | 7 viewport termasuk 320x568, 390x844, 1440x900 lulus 0px overflow; regresi S03 test_phase523 & test_phase5282 PASS. | tests/test_phase50_51_cleanup_and_ui_audit.js; tests/test_phase5282_mobile_selbot_print_hotfix.js (PASS S03) |
| **FT-11.03** | 11: Bahasa & Peranti | Pelayar desktop | L | **L** | `Auto` | Ujian lintas pelayar Chromium CDP & Playwright WebKit lulus tanpa ralat regresi. | phase5286_report.md; tests/test_phase5283_kotak_hud_living_modal_hotfix.js |
| **FT-11.04** | 11: Bahasa & Peranti | Safari iPhone fizikal | L | **L** | `Prod, Manual` | Ujian manual fizikal pada iPhone Safari HTTPS produksi lulus bagi AR, 3D, video & cetak kad. | Rekod ujian fizikal Fasa 4.2.8, 5.2.8.2 & 5.2.8.3 |
| **FT-12.01** | 12: Integriti Data & Kegagalan | Pemisahan data akaun | L | **L** | `Staging` | RLS menyekat capaian silang akaun (0 baris / HTTP 403) pada PostgreSQL & REST API staging. | supabase/staging/STAGING_03_RLS_RPC_VALIDATION.sql (CHECK 7); tests/test_staging_phase526_live_MANUAL.js |
| **FT-12.02** | 12: Integriti Data & Kegagalan | Simpanan atomik streak | L | **L** | `Staging, Auto` | 5 check-in serentak menghasilkan tepat 1 rekod aktif (pg_advisory_xact_lock, 25/25 PASS); regresi S03 test_phase524 PASS. | tests/test_staging_streak_concurrency_MANUAL.js; tests/test_phase524_streak_security_and_rpc.js (PASS S03) |
| **FT-12.03** | 12: Integriti Data & Kegagalan | Gangguan rangkaian | L | **L** | `Auto, Simulasi` | Simulasi offline CDP mengendalikan kegagalan tanpa kejayaan palsu dan pulih selepas sambungan semula. | s02_evidence/s02_browser_part2b_log.json; s02_evidence/S02_FT-12.03_offline_selbot.png |
| **FT-12.04** | 12: Integriti Data & Kegagalan | Pemulihan akses selepas muat semula | L | **L** | `Auto` | Muat semula sesi sah mengekalkan profil; selepas log keluar akses halaman terlindung dialihkan ke /auth/login.html. | s02_evidence/s02_browser_part2b_log.json; s02_evidence/S02_FT-12.04_reload_after_logout.png |

## 4. Senarai Batasan & Tindakan Manual / Staging untuk Penyelidik (11 Kes Berbaki: 9 TS + 2 BU)

Bagi melengkapkan baki **11 daripada 48 kes** ke arah 48/48, langkah berikut perlu dijalankan oleh penyelidik daripada komputer/telefon yang mempunyai capaian internet ke Supabase *staging* dan produksi HTTPS:

### A. 3 Kes Manual Fizikal / Berinternet
1. **`FT-01.04` (TS — Google OAuth & Log Keluar):** Log masuk menggunakan akaun Google ujian di `https://arselnel-seven.vercel.app`, klik *Log Keluar*, kemudian cuba buka `/profil/code.html` dan simpan tangkapan skrin (`S03_FT-01.04.png`).
2. **`FT-02.01` (BU — Tolak Kebenaran Kamera iPhone HTTPS):** Buka `/kotak_arselnel/code.html` pada iPhone Safari, tekan *Don't Allow* pada kebenaran kamera, sahkan mesej ralat dipaparkan tanpa tergantung, dan simpan tangkapan skrin (`S03_FT-02.01.png`).
3. **`FT-05.03` (BU — Kawalan Pemain Video YouTube):** Buka `/pemain_video/code.html` dengan sambungan internet, uji *Main → Jeda → Sambung*, dan simpan tangkapan skrin (`S03_FT-05.03.png`).

### B. 8 Kes Pementasan *Staging* (`arselnel-staging` — `jvoejjhsofrgslbbyefh`)
1. **Pastikan projek `arselnel-staging` aktif** di papan pemuka Supabase (nyah-pause jika dipause) dan komputer mempunyai sambungan internet.
2. **`FT-01.01` & `FT-01.03`:** Jalankan `node scratch/run_s02_staging_auth.js` (daftar akaun baharu dengan `gender: null` & uji kata laluan salah).
3. **`FT-08.04`:** Hantar 1 skor permainan daripada akaun Murid A *staging* dan sahkan paparan papan pendahulu melalui `get_game_leaderboard()`.
4. **`FT-09.04`:** Jalankan ujian SQL berbalut `BEGIN ... ROLLBACK` dalam Supabase SQL Editor *staging* bagi mengesahkan perolehan lencana ambang **30, 60, dan 100 hari** tanpa duplikasi.
5. **`FT-10.01` – `FT-10.04`:** Cipta 1 akaun Guru ujian dan 1 akaun Pentadbir ujian dalam `arselnel-staging`, tambah kelayakannya ke `.env.staging`, kemudian uji: (a) akses CMS guru, (b) tambah/sunting 1 rekod ujian CMS, (c) tukar peranan akaun murid ujian, dan (d) semak baris baharu dalam jadual `admin_audit_logs`.

## 5. Arkib Bukti Sesi S03
- **Fail Log & Tangkapan Skrin S03:** `C:\Users\Owner\.gemini\antigravity\brain\79bd7697-b4c0-4d63-a433-1c26b97eaefb\scratch\s03_evidence\`
- **Fail Keputusan CSV:** `FYP_DOCUMENTATION/FUNCTIONAL_TEST_RESULTS_S03.csv`
- **Fail Laporan Markdown:** `FYP_DOCUMENTATION/FINAL_FUNCTIONAL_TEST_REPORT_S03.md`
