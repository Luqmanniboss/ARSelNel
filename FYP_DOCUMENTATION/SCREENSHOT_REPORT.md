# LAPORAN DOKUMENTASI TANGKAPAN SKRIN AKADEMIK FYP — ARSelNel

> **Projek:** Aplikasi Realiti Terimbuh (AR) Pendidikan Sains Tingkatan 1 bagi Topik Struktur, Fungsi dan Organisasi Sel (ARSelNel)  
> **Versi / Commit Git:** `main` — `843e48144914800ae909830a357d47fd7238976d` (`843e481`)  
> **Pautan Produksi Rujukan:** `https://arselnel-seven.vercel.app`  
> **Persekitaran Pengambilan:** Pelayan tempatan sepadan commit produksi `843e481` + Headless Chrome CDP (WebGL SwiftShader, `deviceScaleFactor: 2`)  
> **Tarikh Pengambilan:** 2026-12-26

## 1. Ringkasan Eksekutif

- **Jumlah Paparan Dirancang dalam Spesifikasi:** 39 item (Kumpulan A–G).
- **Item Berjaya Dirakam Secara Automatik:** **35 daripada 39 item** menghasilkan **46 fail PNG beresolusi Retina 2×** (Desktop `1440×900 @2x` dan Mobile `390×844 @2x`), dengan jumlah saiz `34.43 MB`.
- **Item Diasingkan untuk Pengambilan Manual Telefon Pintar:** **4 daripada 39 item** (**Item 7, 8, 9, dan 10** dalam `03_kotak_arselnel/`) kerana memerlukan kamera fizikal dan penjejakan penanda AR sebenar.
- **Keselamatan & Privasi:** Sifar kata laluan, token API, kunci rahsia, atau data peribadi (PII) murid sebenar dipaparkan. Semua sesi menggunakan akaun ujian sintetik (`Aina Sofea`, `1 Bestari`, `Cikgu Farah (Ujian)`, `Pentadbir Sistem (Ujian)`).
- **Integriti Kod Sumber:** Sifar perubahan terhadap kod sumber, reka bentuk, fungsi, atau konfigurasi produksi ARSelNel.

## 2. Taburan Tangkapan Skrin Mengikut Folder

| Folder | Bilangan Fail PNG | Catatan |
|---|:---:|---|
| `screenshots/01_authentication/` | **4** | Lengkap (Desktop @2x + Mobile @2x terpilih) |
| `screenshots/02_dashboard/` | **3** | Lengkap (Desktop @2x + Mobile @2x terpilih) |
| `screenshots/03_kotak_arselnel/` | **3** | Item 5 & 6 dirakam; Item 7–10 memerlukan telefon pintar fizikal |
| `screenshots/04_cellquest/` | **8** | Lengkap (Desktop @2x + Mobile @2x terpilih) |
| `screenshots/05_virtual_lab/` | **4** | Lengkap (Desktop @2x + Mobile @2x terpilih) |
| `screenshots/06_learning_materials/` | **6** | Lengkap (Desktop @2x + Mobile @2x terpilih) |
| `screenshots/07_selbot_ai/` | **2** | Lengkap (Desktop @2x + Mobile @2x terpilih) |
| `screenshots/08_quiz_games/` | **6** | Lengkap (Desktop @2x + Mobile @2x terpilih) |
| `screenshots/09_gamification/` | **3** | Lengkap (Desktop @2x + Mobile @2x terpilih) |
| `screenshots/10_profile/` | **4** | Lengkap (Desktop @2x + Mobile @2x terpilih) |
| `screenshots/11_admin_teacher/` | **3** | Lengkap (Desktop @2x + Mobile @2x terpilih) |

## 3. Senarai Tangkapan Skrin yang Memerlukan Pengambilan Manual (Telefon Pintar Fizikal)

| Item | Paparan Diperlukan | Cadangan Nama Fail (Selepas Diambil) | Arahan Pengambilan pada iPhone / Android HTTPS |
| :---: |---|---|---|
| **#7** | Paparan Sel Haiwan melalui WebAR | `03_kotak_arselnel/07_webar_animal_cell_phone.png` | Buka `https://arselnel-seven.vercel.app/kotak_arselnel/code.html`, imbas kad Muka 4 (Sel Haiwan 3D), tangkap skrin. |
| **#8** | Paparan Sel Tumbuhan melalui WebAR | `03_kotak_arselnel/08_webar_plant_cell_phone.png` | Imbas kad Muka 5 (Sel Tumbuhan 3D) dengan kamera fizikal, tangkap skrin. |
| **#9** | Mod imersif dan fungsi Alih Arah | `03_kotak_arselnel/09_webar_immersive_alih_arah_phone.png` | Kunci model 3D (3DoF POV Lock), aktifkan skala 150%–300% atau *Alih Arah*, tangkap skrin. |
| **#10** | Paparan berbilang modul selepas imbasan baharu | `03_kotak_arselnel/10_webar_multi_module_phone.png` | Tekan `+ Tambah Imbasan Baharu`, imbas modul kedua/ketiga sehingga bar berbilang modul kelihatan, tangkap skrin. |

## 4. Penafian Integriti Akademik & Pengujian

1. **Tangkapan skrin bukan bukti kelulusan ujian kefungsian penuh.** Status pengesahan fungsi bagi setiap item dalam `SCREENSHOT_MANIFEST.csv` merujuk secara ketat kepada keputusan audit pengujian kefungsian Sesi S02 (31 Lulus, 0 Gagal, 9 Terhalang, 8 Belum Diuji).
2. **Tiada data responden kajian, skor SUS/TAM, atau markah ujian pra-pasca** direka-reka dalam dokumen ini.
3. **Peringatan Repositori Git:** Folder `FYP_DOCUMENTATION/` dan fail `FYP_DOCUMENTATION.zip` disediakan untuk penulisan tesis dan pembentangan viva anda. **Jangan komit** folder/ZIP ini ke dalam Git supaya saiz repositori kekal di bawah had 330 MB (`AGENTS.md` Seksyen 8).
