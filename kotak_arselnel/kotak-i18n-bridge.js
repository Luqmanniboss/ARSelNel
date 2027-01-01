/**
 * ARSelNel Phase 3.2 — Non-Invasive Bilingual Bridge for Kotak ARSelNel
 * Translates static & dynamic UI text nodes in-place (textContent only) on 'arselnel:langchange'
 * without EVER touching MindAR, camera streams, 3DoF POV Lock, video playback, PDF pages,
 * Immersive Mode transforms, 3D GLB orientation, or active event listeners.
 */
(function (global) {
  'use strict';

  // Exact BM -> EN phrase map (British English, strictly aligned with Phase 3.2 Section F)
  const PHRASE_MAP = [
    // Exact / longest phrases first
    ['KOTAK ARSELNEL • IMBAS & BELAJAR', 'ARSELNEL BOX • SCAN & LEARN'],
    ['Kembali ke ARSELNEL', 'Back to ARSelNel'],
    ['Kembali ke ARSelNel', 'Back to ARSelNel'],
    ['+ Tambah Imbasan Baharu', '+ Add New Scan'],
    ['Tambah Imbasan Baharu', 'Add New Scan'],
    ['Batal Imbasan', 'Cancel Scan'],
    ['Tutup Kamera', 'Turn Off Camera'],
    ['Buka Kamera', 'Turn On Camera'],
    ['Panduan Kotak ARSelNel', 'ARSelNel Box Guide'],
    ['PANDUAN PENGGUNA • SAINS TINGKATAN 1', 'USER GUIDE • FORM 1 SCIENCE (DLP)'],
    ['Panduan Interaktif', 'Interactive Guide'],
    ['Panduan Bergambar', 'Visual Guide'],
    ['Panduan Kad AR', 'AR Card Guide'],
    ['MOD DEMO — Tidak memerlukan imbasan kad AR.', 'DEMO MODE — No AR card scan required.'],
    ['Pandangan Dikunci! Pusingkan peranti untuk melihat panel dalam ruang 360°.', 'View Locked! Move or turn your device to view the panel in 360° space.'],
    ['Pandangan Belum Dikunci', 'View Unlocked'],
    ['Kad AR Dikesan', 'AR Card Detected'],
    ['Mengesan Sensor...', 'Detecting Sensors...'],
    ['Simulasi Desktop', 'Desktop Simulation'],
    ['Kunci Pandangan', 'Lock View'],
    ['Keluar Pandangan', 'Unlock View'],
    ['Letak di Arah Ini', 'Place Here'],
    ['Alih Arah', 'Reposition'],
    ['Batal', 'Cancel'],
    ['Mengesan sensor orientasi…', 'Detecting orientation sensor…'],
    ['Saiz Bebas', 'Custom Size'],
    ['Mod Imersif', 'Immersive Mode'],
    ['Pusatkan Panel', 'Centre Panel'],
    ['Reset Saiz', 'Reset Size'],
    ['2. NOTA INTERAKTIF • PANDANGAN 360°', '2. INTERACTIVE NOTES • 360° VIEW'],
    ['1. VIDEO PEMBELAJARAN • PANDANGAN 360°', '1. LEARNING VIDEOS • 360° VIEW'],
    ['PANDANGAN 360°', '360° VIEW'],
    ['Pustaka Nota Pembelajaran', 'Learning Notes Library'],
    ['Pustaka Video Pembelajaran', 'Learning Video Library'],
    ['Tapis mengikut bab atau cari tajuk nota tanpa menjejaskan Kunci Pandangan.', 'Filter by chapter or search note titles without affecting Lock View.'],
    ['Tapis mengikut bab atau cari tajuk video tanpa menjejaskan Kunci Pandangan.', 'Filter by chapter or search video titles without affecting Lock View.'],
    ['Pilih bahagian panduan interaktif di bawah. Setiap panduan menyorot butang sebenar tanpa menjejaskan kamera, kunci pandangan atau modul aktif anda.', 'Choose an interactive guide section below. Each guide highlights real controls without affecting your camera, Lock View, or active modules.'],
    ['Kebenaran kamera, cara mengimbas kad AR, Tambah Imbasan Baharu, bar modul aktif, Tutup/Buka Kamera dan menu Panduan.', 'Camera permissions, scanning AR cards, Add New Scan, active module bar, Turn Off/On Camera, and the Guide menu.'],
    ['Tapis bab, cari & pilih video 16:9, main/jeda, Tukar Video, saiz panel, Kunci Pandangan dan Keluar Pandangan.', 'Filter chapters, search & play 16:9 videos, play/pause, Switch Video, panel sizing, Lock View, and Unlock View.'],
    ['Bab 1 (biru) & Bab 2 (hijau), halaman & zum PDF, Saiz S/M/L, Saiz Bebas, Mod Imersif (150%–300%), Pusatkan Panel dan Reset Saiz.', 'Chapter 1 (blue) & Chapter 2 (green), PDF pages & zoom, S/M/L sizes, Custom Size, Immersive Mode (150%–300%), Centre Panel, and Reset Size.'],
    ['Bezakan penunjuk biru/hijau, sentuh organel, Kunci Pandangan, Alih Arah mengikut gerakan peranti dan kawalan bebas kedua-dua sel.', 'Distinguish blue/green pointers, tap organelles, Lock View, Reposition with device motion, and control both cells independently.'],
    ['Imbas dan kunci keempat-empat modul serentak (Video, Nota, Sel Haiwan, Sel Tumbuhan) serta kawal setiap satunya secara bebas.', 'Scan and lock all four modules simultaneously (Video, Notes, Animal Cell, Plant Cell) and control each independently.'],
    ['Nota Interaktif & Mod Imersif', 'Interactive Notes & Immersive Mode'],
    ['Mula Panduan →', 'Start Guide →'],
    ['Mula Panduan', 'Start Guide'],
    ['Semua', 'All'],
    ['1. VIDEO PEMBELAJARAN', '1. LEARNING VIDEOS'],
    ['2. NOTA INTERAKTIF', '2. INTERACTIVE NOTES'],
    ['Tukar Video', 'Switch Video'],
    ['Tukar Nota', 'Switch Notes'],
    ['Makmal Eksplorasi 3D Maya', 'Virtual 3D Exploration Lab'],
    ['Mula Jelajah 3D', 'Start 3D Exploration'],
    ['Buka Makmal Eksplorasi 3D Maya?', 'Open Virtual 3D Exploration Lab?'],
    ['Kekal di Kotak AR', 'Stay in ARSelNel Box'],
    ['SASARAN 5 • KAD AR JELAJAH 3D', 'TARGET 5 • 3D EXPLORATION AR CARD'],
    ['Terokai persekitaran makmal maya 3D dengan 8 stesen pembelajaran organel, kuiz interaktif dan Bilik Teras Sel.', 'Explore an interactive 3D virtual laboratory featuring 8 organelle learning stations, interactive quizzes, and the Cell Core Chamber.'],
    ['8 stesen pembelajaran organel', '8 organelle learning stations'],
    ['Kawalan kayu ria & pandangan 360°', 'Joystick controls & 360° view'],
    ['Kuiz organel, lencana & sijil', 'Organelle quizzes, badges & certificate'],
    ['Pintu & Bilik Teras Sel', 'Cell Core Door & Chamber'],
    ['Kamera AR dan paparan aktif semasa akan ditutup sebentar supaya Makmal Eksplorasi 3D Maya berjalan lancar. Anda boleh kembali ke Kotak ARSELNEL pada bila-bila masa.', 'The AR camera and active panels will pause so the Virtual 3D Exploration Lab runs smoothly. You can return to ARSelNel Box at any time.'],
    ['Sel Haiwan & Sel Tumbuhan 3D', '3D Animal Cell & Plant Cell'],
    ['Sel Haiwan 3D', '3D Animal Cell'],
    ['Sel Tumbuhan 3D', '3D Plant Cell'],
    ['Sel Haiwan', 'Animal Cell'],
    ['Sel Tumbuhan', 'Plant Cell'],
    ['Video Pembelajaran', 'Learning Videos'],
    ['Nota Interaktif & Mod Imersif', 'Interactive Notes & Immersive Mode'],
    ['Nota Interaktif', 'Interactive Notes'],
    ['Asas Kotak ARSelNel', 'ARSelNel Box Basics'],
    ['Pembelajaran Pelbagai Modul', 'Multi-Module Learning'],
    ['Bahagian A', 'Part A'],
    ['Bahagian B', 'Part B'],
    ['Bahagian C', 'Part C'],
    ['Bahagian D', 'Part D'],
    ['Bahagian E', 'Part E'],
    ['Mula Panduan →', 'Start Guide →'],
    ['✓ Selesai', '✓ Completed'],
    ['Tip Saintis Muda:', 'Young Scientist’s Tip:'],
    ['Tip Saintis Muda', 'Young Scientist’s Tip'],
    ['Jangan tunjuk lagi', 'Don’t show again'],
    ['Seterusnya →', 'Next →'],
    ['← Kembali', '← Back'],
    ['Seterusnya', 'Next'],
    ['Sebelum', 'Previous'],
    ['Langkau', 'Skip'],
    ['Faham! ✓', 'Got it! ✓'],
    ['Faham!', 'Got it!'],
    ['Kembali', 'Back'],
    ['Sedia untuk Mengimbas!', 'Ready to Scan!'],
    ['Halakan kamera ke arah kad AR dan tunggu sehingga kandungan muncul.', 'Point your camera at an AR card and wait for the learning module to appear.'],
    ['Pastikan kad tidak terlalu jauh.', 'Keep the card at a comfortable distance.'],
    ['Elakkan pantulan cahaya.', 'Avoid bright glare or reflections.'],
    ['Pastikan keseluruhan corak kad kelihatan.', 'Ensure the entire card pattern is visible.'],
    ['Pegang kamera dengan stabil.', 'Hold your device steady.'],
    ['SEDANG MENGAWAL:', 'CONTROLLING:'],
    ['SEDANG MENGAWAL', 'CONTROLLING'],
    ['Sentuh mana-mana organel untuk melihat fungsinya.', 'Tap any organelle to view its function.'],
    ['Semua Bab', 'All Chapters'],
    ['Bab 1', 'Chapter 1'],
    ['Bab 2', 'Chapter 2'],
    ['SAIZ:', 'SIZE:'],
    ['Saiz:', 'Size:'],
    ['saiz:', 'size:'],
    ['Menyediakan Kotak ARSELNEL', 'Preparing ARSelNel Box'],
    ['Memulakan kamera dan enjin pengesanan imej 3D MindAR…', 'Starting camera and 3D MindAR image tracking engine…'],
    ['Cetak Kad Terpilih', 'Print Selected Cards'],
    ['Cetak Semua Kad (5)', 'Print All Cards (5)'],
    ['Cetak Semua Kad', 'Print All Cards'],
    ['Muat Turun PDF A4', 'Download A4 PDF'],
    ['Cetak Kad Ini', 'Print This Card'],
    ['Buka Pengimbas AR', 'Open AR Scanner'],
    ['Buka Halaman Cetakan Kad AR', 'Open AR Card Print Page'],
    ['Muat Turun PDF A4 Rasmi (5 Kad)', 'Download Official A4 PDF (5 Cards)'],
    ['Sila pilih sekurang-kurangnya satu kad AR untuk dicetak.', 'Please select at least one AR card to print.'],

    // =========================================================================
    // PANDUAN INTERAKTIF BAHAGIAN A–E (22 STEPS: TITLES, DESCRIPTIONS, TIPS)
    // =========================================================================
    ['BAHAGIAN A • ASAS', 'PART A • BASICS'],
    ['BAHAGIAN B • VIDEO', 'PART B • VIDEO'],
    ['BAHAGIAN C • NOTA', 'PART C • NOTES'],
    ['BAHAGIAN D • SEL 3D', 'PART D • 3D CELLS'],
    ['BAHAGIAN E • MULTI-MODUL', 'PART E • MULTI-MODULE'],

    // Bahagian A
    ['Selamat Datang ke Kotak ARSelNel!', 'Welcome to ARSelNel Box!'],
    ['Benarkan akses kamera apabila diminta, kemudian halakan kamera ke mana-mana 5 kad AR rasmi untuk menghidupkan Video, Nota, Sel Haiwan 3D, Sel Tumbuhan 3D atau Makmal Sel.', 'Allow camera access when prompted, then point your camera at any of the 5 official AR cards to launch Videos, Notes, 3D Animal Cell, 3D Plant Cell, or the 3D Cell Lab.'],
    ['Pastikan pencahayaan bilik terang dan sekata supaya pengesanan kad AR pantas.', 'Ensure bright, even room lighting so AR card detection is fast and reliable.'],
    ['Cara Mengimbas Kad AR', 'How to Scan an AR Card'],
    ['Posisikan kad AR di dalam bingkai pengimbas pada jarak 20–40 cm. Elakkan pantulan lampu terus pada permukaan kad.', 'Position the AR card inside the scanner frame at a distance of 20–40 cm. Avoid direct glare or reflections on the card surface.'],
    ['Anda boleh mengimbas kad bercetak A4 atau paparan kad pada skrin lain.', 'You can scan printed A4 cards or a card displayed on another screen.'],
    ['Tambah Imbasan Baharu & Bar Modul Aktif', 'Add New Scan & Active Module Bar'],
    ['Selepas satu modul terbuka, gunakan bar ini untuk menambah imbasan kad AR baharu, bertukar antara modul aktif, atau menutup modul tertentu sahaja melalui butang ×.', 'Once a module is open, use this bar to add a new AR card scan, switch between active modules, or close a specific module using the × button.'],
    ['Modul yang telah dikunci pandangan kekal aktif di ruang 360° semasa anda mengimbas kad seterusnya.', 'Modules with Lock View enabled remain active in 360° space while you scan the next card.'],
    ['Tutup & Buka Kamera', 'Turn Off & Turn On Camera'],
    ['Ketik Tutup Kamera untuk menjimatkan bateri ketika membaca nota atau menonton video. Ketik Buka Kamera semula apabila mahu mengimbas kad baharu.', 'Tap Turn Off Camera to save battery while reading notes or watching videos. Tap Turn On Camera again whenever you want to scan a new card.'],
    ['Panel yang telah dikunci pandangan dan model sel 3D kekal berfungsi walaupun kamera ditutup.', 'Locked panels and 3D cell models continue working smoothly even when the camera is turned off.'],
    ['Buka Semula Menu Panduan', 'Reopen the Guide Menu'],
    ['Ketik butang Panduan pada bila-bila masa untuk memilih Panduan Interaktif mengikut modul, Panduan Bergambar, atau Panduan Kad AR.', 'Tap the Guide button at any time to choose the Interactive Guide by module, Visual Guide, or AR Card Guide.'],
    ['Anda boleh ulang mana-mana panduan tanpa menjejaskan modul yang sedang dibuka.', 'You can replay any guide without affecting your currently open modules.'],
    ['Selesai, Jom Imbas! ✓', 'Done, Let’s Scan! ✓'],
    ['Selesai, Jom Imbas!', 'Done, Let’s Scan!'],

    // Bahagian B
    ['Tapis Bab & Cari Video', 'Filter Chapters & Search Videos'],
    ['Gunakan tab Semua / Bab 1 / Bab 2 dan kotak carian untuk mencari video Sains Tingkatan 1 dengan pantas.', 'Use the All / Chapter 1 / Chapter 2 tabs and search box to quickly find Form 1 Science videos.'],
    ['Setiap bab mempunyai warna dan label bab tersendiri supaya mudah dibezakan.', 'Each chapter has its own colour and chapter label for easy recognition.'],
    ['Pilih Video daripada Pustaka', 'Choose a Video from the Library'],
    ['Setiap kad video memaparkan lakaran 16:9, tajuk penuh, kategori dan tempoh masa. Ketik mana-mana kad untuk mula memainkan video.', 'Each video card displays a 16:9 thumbnail, full title, category, and duration. Tap any card to start playing.'],
    ['Video hanya dimuatkan apabila anda memilihnya bagi menjimatkan data dan bateri.', 'Videos are loaded only when selected to save data and battery.'],
    ['Mainkan Video & Tukar Video', 'Play Video & Switch Video'],
    ['Mainkan atau jeda video terus di dalam panel AR. Ketik Tukar Video pada bila-bila masa untuk kembali ke pustaka tanpa perlu mengimbas semula kad.', 'Play or pause the video directly inside the AR panel. Tap Switch Video at any time to return to the library without rescanning the card.'],
    ['Pilihan bab dan carian terakhir anda dikekalkan apabila anda menekan Tukar Video.', 'Your last chapter filter and search query are preserved when you tap Switch Video.'],
    ['Kawalan Saiz Panel Video', 'Video Panel Size Controls'],
    ['Pilih saiz S, M, L, Saiz Bebas atau Mod Imersif untuk membesarkan panel video. Nisbah aspek 16:9 video kekal tepat tanpa herotan.', 'Choose S, M, L, Custom Size, or Immersive Mode to enlarge the video panel. The 16:9 aspect ratio remains accurate without distortion.'],
    ['Gunakan Pusatkan Panel atau Reset Saiz apabila mahu kembali ke paparan normal.', 'Use Centre Panel or Reset Size whenever you want to return to the normal view.'],
    ['Kunci Pandangan & Keluar Pandangan', 'Lock View & Unlock View'],
    ['Ketik Kunci Pandangan untuk meletakkan panel video pada arah ruang 360° pilihan anda. Ketik Keluar Pandangan untuk melepaskan kunci arah.', 'Tap Lock View to anchor the video panel in your chosen 360° direction. Tap Unlock View to release the directional lock.'],
    ['Anda boleh mengunci Video di sebelah kiri dan Nota di sebelah kanan serentak!', 'You can lock Video on the left and Notes on the right simultaneously!'],

    // Bahagian C
    ['Pilih Bab 1 atau Bab 2 & Cari Nota', 'Choose Chapter 1 or Chapter 2 & Search Notes'],
    ['Tapis nota mengikut bab menggunakan tab berwarna — biru untuk Bab 1 dan hijau untuk Bab 2 — atau taip tajuk di kotak carian.', 'Filter notes by chapter using the colour-coded tabs — blue for Chapter 1 and green for Chapter 2 — or type a title in the search box.'],
    ['Semua nota disusun mengikut urutan sukatan pelajaran KSSM (Topik 1, 2, 3 dan rumusan).', 'All notes are arranged in KSSM syllabus order (Topics 1, 2, 3, and summary).'],
    ['Buka Nota & Tukar Nota', 'Open Notes & Switch Notes'],
    ['Ketik kad nota untuk mula membaca. Gunakan butang Tukar Nota untuk kembali memilih nota lain tanpa membuka kunci pandangan.', 'Tap a note card to start reading. Use Switch Notes to pick another note without unlocking your view.'],
    ['Label "Sedang Dibuka" menandakan nota yang sedang aktif.', 'The "Currently Open" label indicates the active note.'],
    ['Halaman PDF & Zum Kandungan', 'PDF Pages & Content Zoom'],
    ['Gunakan Sebelum / Seterusnya untuk bertukar halaman, dan butang zum (+ / −) untuk membesarkan teks atau rajah di dalam nota.', 'Use Previous / Next to turn pages, and the zoom (+ / −) buttons to enlarge text or diagrams inside the notes.'],
    ['Zum PDF adalah berasingan daripada ubah saiz panel — menukar satu tidak menetapkan semula yang lain.', 'PDF zoom is independent of panel resizing — changing one never resets the other.'],
    ['Saiz S/M/L, Saiz Bebas & Mod Imersif', 'S/M/L Sizes, Custom Size & Immersive Mode'],
    ['Selain S, M dan L, aktifkan Saiz Bebas (tarik sisi/bucu panel) atau Mod Imersif (150%–300%) supaya panel menjadi lebih besar daripada skrin seperti skrin pawagam maya. Pusing atau dongakkan peranti untuk melihat bahagian lain panel!', 'Besides S, M, and L, activate Custom Size (drag panel edges/corners) or Immersive Mode (150%–300%) to enlarge the panel beyond the screen like a virtual cinema. Turn or tilt your device to view other parts of the panel!'],
    ['Gunakan Pusatkan Panel dan Reset Saiz pada bar atas atau bar kawalan bawah untuk kembali ke saiz asal.', 'Use Centre Panel and Reset Size on the top or bottom control bar to return to the original size.'],
    ['Kunci panel Nota pada arah ruang 360° pilihan anda supaya anda boleh merujuk nota sambil meneroka model sel 3D.', 'Lock the Notes panel in your chosen 360° direction so you can refer to notes while exploring 3D cell models.'],
    ['Ketik Keluar Pandangan pada bila-bila masa untuk melepaskan kunci arah.', 'Tap Unlock View at any time to release the directional lock.'],

    // Bahagian D
    ['Imbas & Bezakan Sel Haiwan dan Sel Tumbuhan', 'Scan & Compare Animal Cell and Plant Cell'],
    ['Imbas Muka 4 (Index 3) untuk Sel Haiwan (penunjuk biru) dan Muka 5 (Index 4) untuk Sel Tumbuhan (penunjuk hijau). Kedua-duanya boleh aktif serentak!', 'Scan Face 4 (Index 3) for the Animal Cell (blue pointer) and Face 5 (Index 4) for the Plant Cell (green pointer). Both can be active simultaneously!'],
    ['Pilih sel yang mahu dikawal menggunakan butang penukar Sel Haiwan / Sel Tumbuhan pada bar kawalan bawah.', 'Choose which cell to control using the Animal Cell / Plant Cell toggle on the bottom control bar.'],
    ['Sentuh Organel & Baca Maklumat', 'Tap Organelles & Read Information'],
    ['Ketik terus pada mana-mana organel pada model 3D (seperti nukleus, mitokondria atau kloroplas) untuk memaparkan nama dan fungsinya.', 'Tap directly on any organelle on the 3D model (such as the nucleus, mitochondria, or chloroplast) to view its name and function.'],
    ['Bandingkan kehadiran dinding sel, kloroplas dan vakuol pusat besar antara kedua-dua sel.', 'Compare the presence of the cell wall, chloroplasts, and large central vacuole between both cells.'],
    ['Kunci Pandangan, Alih Arah & Letak di Arah Ini', 'Lock View, Reposition & Place Here'],
    ['Ketik Kunci Pandangan untuk menambat sel di ruang 360°. Untuk memindahkan arah sel, ketik Alih Arah, halakan peranti ke arah baharu secara fizikal, kemudian tekan Letak di Arah Ini.', 'Tap Lock View to anchor the cell in 360° space. To move the cell, tap Reposition, physically point your device in the new direction, then tap Place Here.'],
    ['Tidak perlu menyeret model dengan jari — gerakkan sahaja peranti anda ke arah yang diinginkan.', 'No need to drag the model with your finger — simply move your device in the desired direction.'],
    ['Kawalan Bebas & Keluar Pandangan', 'Independent Controls & Unlock View'],
    ['Setiap sel mempunyai kawalan kunci arah yang bebas. Membuka kunci atau menutup Sel Haiwan tidak akan mengganggu Sel Tumbuhan.', 'Each cell has independent directional lock controls. Unlocking or closing the Animal Cell will not affect the Plant Cell.'],
    ['Ketik Keluar Pandangan untuk mengembalikan sel supaya mengikuti kad AR semula.', 'Tap Unlock View to return the cell to tracking the AR card.'],

    // Bahagian E
    ['Langkah 1: Imbas & Kunci Video + Nota', 'Step 1: Scan & Lock Video + Notes'],
    ['1) Imbas kad Video (Muka 1) dan tekan Kunci Pandangan. 2) Tekan + Tambah Imbasan Baharu, imbas kad Nota (Muka 2) dan kunci Nota pada arah berbeza.', '1) Scan the Video card (Face 1) and tap Lock View. 2) Tap + Add New Scan, scan the Notes card (Face 2), and lock Notes in a different direction.'],
    ['Letakkan Video di kiri dan Nota di kanan seperti meja belajar maya 360°!', 'Place Video on the left and Notes on the right like a 360° virtual study desk!'],
    ['Langkah 2: Tambah Sel Haiwan & Sel Tumbuhan 3D', 'Step 2: Add 3D Animal Cell & Plant Cell'],
    ['3) Imbas kad Sel Haiwan (Muka 4) dan kunci pandangannya. 4) Imbas kad Sel Tumbuhan (Muka 5) dan kunci secara berasingan.', '3) Scan the Animal Cell card (Face 4) and lock its view. 4) Scan the Plant Cell card (Face 5) and lock it independently.'],
    ['Keempat-empat modul (Video, Nota, Sel Haiwan, Sel Tumbuhan) boleh aktif serentak.', 'All four modules (Video, Notes, Animal Cell, Plant Cell) can be active simultaneously.'],
    ['Langkah 3: Teroka 360° & Urus Modul Secara Bebas', 'Step 3: Explore 360° & Manage Modules Independently'],
    ['Pusingkan telefon atau iPad anda untuk melihat setiap modul yang dikunci. Pilih, alih arah, atau tutup (×) modul tertentu sahaja daripada bar atas tanpa mengganggu modul lain.', 'Turn your phone or iPad to view each locked module. Select, reposition, or close (×) any specific module from the top bar without disturbing the others.'],
    ['Anda boleh menekan Tutup Kamera selepas semua modul dikunci untuk menjimatkan bateri.', 'You can tap Turn Off Camera after locking all modules to save battery.'],
    ['Siap Meneroka! ✓', 'Ready to Explore! ✓'],
    ['Siap Meneroka!', 'Ready to Explore!'],

    // =========================================================================
    // DEMO STAGE CONTROLS & ORGANELLE DEMO LABELS (kotak-panduan-demo.js)
    // =========================================================================
    ['Kamera ditutup untuk jimat bateri. Modul terkunci kekal aktif!', 'Camera turned off to save battery. Locked modules remain active!'],
    ['✓ Kad AR Dikesan! Modul sedia dibuka.', '✓ AR Card Detected! Module ready to open.'],
    ['Halakan kamera 20–40 cm ke Kad AR', 'Point camera 20–40 cm at the AR Card'],
    ['↺ Ulang Simulasi Imbasan', '↺ Replay Scan Simulation'],
    ['▶ Cuba Simulasi Imbas Kad', '▶ Try Simulated Card Scan'],
    ['5 Kad AR Rasmi MindAR:', '5 Official MindAR AR Cards:'],
    ['Tiada modul aktif', 'No active modules'],
    ['Makmal Sel', 'Cell Lab'],
    ['Panel Video Demo ditutup.', 'Demo Video Panel closed.'],
    ['↺ Buka Semula Panel Video Demo', '↺ Reopen Demo Video Panel'],
    ['Simulasi Arah Peranti (Kiri / Kanan):', 'Device Direction Simulation (Left / Right):'],
    ['Alih Arah Aktif — halakan peranti ke arah baharu (tanpa seret jari):', 'Reposition Active — point your device in the new direction (no finger drag):'],
    ['Simulasi Pusingan Peranti 360°:', '360° Device Rotation Simulation:'],
    ['Pusing Peranti 360° untuk Lihat Semua Modul:', 'Turn Device 360° to View All Modules:'],
    ['Teroka Panel Besar (Gerak Peranti):', 'Explore Large Panel (Move Device):'],
    ['Alih Arah (Gerak Peranti)', 'Reposition (Move Device)'],
    ['Sedang dimainkan...', 'Playing...'],
    ['Dijeda', 'Paused'],
    ['⏸ Jeda Video', '⏸ Pause Video'],
    ['▶ Main Video', '▶ Play Video'],
    ['Skala Imersif:', 'Immersive Scale:'],
    ['Sel ialah unit asas hidupan. Zum PDF membesarkan teks dokumen tanpa mengubah saiz panel AR.', 'Cells are the basic unit of life. PDF zoom enlarges document text without changing the AR panel size.'],
    ['↘ Tarik sisi/bucu untuk besarkan panel secara bebas', '↘ Drag edges/corners to resize the panel freely'],
    ['Menyerap tenaga cahaya untuk proses fotosintesis dalam sel tumbuhan.', 'Absorbs light energy for photosynthesis in plant cells.'],
    ['Memberi bentuk tetap dan sokongan mekanikal kepada sel tumbuhan.', 'Provides a fixed shape and mechanical support to plant cells.'],
    ['Mengawal semua aktiviti sel dan menyimpan maklumat genetik (DNA).', 'Controls all cell activities and stores genetic information (DNA).'],
    ['Menghasilkan tenaga melalui respirasi sel.', 'Produces energy through cellular respiration.'],
    ['Pandangan Dikunci', 'View Locked'],
    ['Dikunci Bebas', 'Independently Locked'],
    ['Dikunci 360°', 'Locked 360°'],
    ['Belum diimbas', 'Not scanned yet'],
    ['Ikut Kad AR', 'Tracking AR Card'],
    ['🔒 Terkunci (3DoF)', '🔒 Locked (3DoF)'],
    ['Terkunci (3DoF)', 'Locked (3DoF)'],
    ['🧭 Alih Arah...', '🧭 Repositioning…'],
    ['📍 Ikut Kad AR', '📍 Following AR Card'],
    ['Ikut Kad', 'Tracking Card'],
    ['Mod Normal', 'Normal Mode'],
    ['Dikunci', 'Locked'],
    ['Pusatkan', 'Centre'],
    ['Kloroplas', 'Chloroplast'],
    ['Dinding Sel', 'Cell Wall'],
    ['Mitokondria', 'Mitochondria'],
    ['Nukleus', 'Nucleus'],
    ['← Kiri', '← Left'],
    ['↑ Atas', '↑ Up'],
    ['◎ Tengah', '◎ Centre'],
    ['↓ Bawah', '↓ Down'],
    ['Kanan →', 'Right →'],

    // =========================================================================
    // PANDUAN BERGAMBAR & PANDUAN KAD AR (kotak-panduan.js)
    // =========================================================================
    ['Rujukan bergambar sebenar antaramuka terkini Kotak ARSelNel. Ketik mana-mana gambar untuk melihat paparan penuh.', 'Visual reference of the latest ARSelNel Box interface. Screenshots display original BM labels; the numbered callouts below explain each control in English. Tap any image to enlarge.'],
    ['Butang Kembali ke ARSELNEL untuk pulang ke papan pemuka pelajar.', 'Back to ARSelNel button (shown as "Kembali ke ARSELNEL" in screenshot) to return to the student dashboard.'],
    ['Butang Tutup Kamera / Buka Kamera global untuk menjimatkan bateri.', 'Global Turn Off Camera / Turn On Camera button ("Tutup/Buka Kamera") to save battery.'],
    ['Butang Panduan untuk membuka semula menu panduan pada bila-bila masa.', 'Guide button ("Panduan") to reopen the guide menu at any time.'],
    ['Kotak carian video dan tab tapis Bab (Semua / Bab 1 / Bab 2).', 'Video search box and Chapter filter tabs (All / Chapter 1 / Chapter 2).'],
    ['Kad video padat 16:9 dengan tajuk penuh, bab, kategori dan tempoh masa.', 'Compact 16:9 video cards with full title, chapter, category, and duration.'],
    ['Butang Tukar Video untuk kembali ke pustaka tanpa mengimbas semula kad.', 'Switch Video button ("Tukar Video") to return to the library without rescanning the card.'],
    ['Kawalan saiz panel (S, M, L, Saiz Bebas, Mod Imersif) tanpa herotan 16:9.', 'Panel size controls (S, M, L, Custom Size, Immersive Mode) without 16:9 distortion.'],
    ['Pemain video interaktif terus di dalam panel AR.', 'Interactive video player directly inside the AR panel.'],
    ['Butang Keluar Pandangan untuk melepaskan kunci arah 360°.', 'Unlock View button ("Keluar Pandangan") to release the 360° directional lock.'],
    ['Carian tajuk nota dan tab Bab 1 (biru) / Bab 2 (hijau) bersama bilangan nota.', 'Note title search and Chapter 1 (blue) / Chapter 2 (green) tabs with note counts.'],
    ['Kad nota tersusun mengikut urutan sukatan KSSM (Topik 1, 2, 3 dan rumusan).', 'Note cards ordered by the KSSM syllabus sequence (Topics 1, 2, 3, and summary).'],
    ['Butang Sebelum / Seterusnya untuk bertukar halaman slaid atau PDF.', 'Previous / Next buttons ("Sebelum / Seterusnya") to turn slide or PDF pages.'],
    ['Butang zum (+ / −) untuk membesarkan kandungan dokumen secara berasingan.', 'Zoom buttons (+ / −) to enlarge document content independently of panel size.'],
    ['Pilih Saiz Bebas atau Mod Imersif (150%, 200%, 300%) — panel boleh melebihi skrin; pusing/dongakkan peranti untuk melihat bahagian lain.', 'Choose Custom Size ("Saiz Bebas") or Immersive Mode ("Mod Imersif": 150%, 200%, 300%) — the panel can exceed screen bounds; turn or tilt your device to view other sections.'],
    ['Bar kawalan global sentiasa kelihatan (Pusatkan Panel, Reset Saiz, Keluar Pandangan) walaupun panel besar.', 'Global control bar remains visible (Centre Panel, Reset Size, Unlock View) even when the panel is enlarged.'],
    ['Halakan peranti ke arah pilihan dan tekan Letak di Arah Ini untuk mengunci panel.', 'Point your device in your preferred direction and tap Place Here ("Letak di Arah Ini") to lock the panel.'],
    ['Bar modul aktif membolehkan anda menambah imbasan baharu tanpa menutup panel terkunci.', 'The active module bar lets you add a new scan without closing locked panels.'],
    ['Model 3D Sel Haiwan muncul selepas mengimbas Muka 4 (Index 3).', 'The 3D Animal Cell model appears after scanning Face 4 (Index 3).'],
    ['Bar kawalan bawah dengan penunjuk biru, Alih Arah (gerakkan peranti secara fizikal) dan Kunci Pandangan.', 'Bottom control bar with blue indicator, Reposition ("Alih Arah" — move device physically), and Lock View ("Kunci Pandangan").'],
    ['Sentuh mana-mana organel pada model 3D Sel Tumbuhan (Muka 5, Index 4).', 'Tap any organelle on the 3D Plant Cell model (Face 5, Index 4).'],
    ['Kad maklumat organel memaparkan nama dan fungsi biologi dengan jelas.', 'The organelle info card clearly displays its name and biological function.'],
    ['Bar atas menunjukkan semua modul aktif (Video, Nota, Sel Haiwan, Sel Tumbuhan). Ketik untuk memilih atau × untuk menutup modul tertentu sahaja.', 'Top bar shows all active modules (Video, Notes, Animal Cell, Plant Cell). Tap to select or × to close a specific module only.'],
    ['Ketik Tutup Kamera untuk mematikan suapan kamera; tekan Buka Kamera semula apabila ingin mengimbas kad baharu.', 'Tap Turn Off Camera ("Tutup Kamera") to stop the camera feed; tap Turn On Camera ("Buka Kamera") again to scan a new card.'],
    ['Gunakan Cetak Kad Terpilih, Cetak Semua Kad, atau Muat Turun PDF A4.', 'Use Print Selected Cards, Print All Cards, or Download A4 PDF.'],
    ['Atau tekan Cetak Kad Ini pada mana-mana satu daripada 5 kad AR rasmi.', 'Or tap Print This Card ("Cetak Kad Ini") on any of the 5 official AR cards.'],
    ['Imbas Kad AR Muka 6 (Index 5) dan tekan Mula Jelajah 3D untuk terus masuk makmal. Tekan Kembali ke Kotak ARSELNEL bila-bila masa.', 'Scan AR Card Face 6 (Index 5) and tap Start 3D Exploration ("Mula Jelajah 3D") to enter the lab directly. Tap Back to ARSelNel Box at any time.'],
    ['Gunakan kayu ria (atau WASD di komputer) untuk berjalan ke 8 stesen organel, dan seret skrin atau guna giroskop untuk melihat sekeliling 360°.', 'Use the joystick (or WASD on desktop) to walk to all 8 organelle stations, and drag the screen or use the gyroscope to look around 360°.'],
    ['Selesaikan semua 8 stesen organel untuk membuka Pintu Teras Sel dan memasuki Bilik Teras Sel bagi mengaktifkan Kristal Teras Sel.', 'Complete all 8 organelle stations to unlock the Cell Core Door and enter the Cell Core Room to activate the Cell Core Crystal.'],
    ['Dekati dan ketik stesen untuk memutar model 3D organel, membaca nota KSSM dan mendengar penerangan.', 'Approach and tap a station to rotate the 3D organelle model, read KSSM notes, and listen to audio explanations.'],
    ['Pilih jawapan anda (anda boleh menukar pilihan) sebelum menekan Hantar Jawapan. Kemajuan disimpan automatik untuk disambung semula atau Mulakan Semula dengan pengesahan.', 'Select your answer (you may change your choice) before tapping Submit Answer ("Hantar Jawapan"). Progress autosaves so you can Resume Progress or Restart with confirmation.'],
    ['Asas & Kamera', 'Basics & Camera'],
    ['Video & Nota', 'Video & Notes'],
    ['Imersif & POV', 'Immersive & POV'],
    ['Sel 3D & Pelbagai Modul', '3D Cells & Multi-Module'],
    ['Cetak Kad AR (A4)', 'Print AR Cards (A4)'],
    ['Cetak Kad AR', 'Print AR Cards'],
    ['Muat Turun PDF Rasmi (5 Kad)', 'Download Official PDF (5 Cards)'],
    ['Besarkan', 'Enlarge'],
    ['Kotak ARSelNel menggunakan', 'ARSelNel Box uses'],
    ['5 kad marker rasmi MindAR', '5 official MindAR marker cards'],
    ['Gunakan kad asal yang dicetak pada kertas A4 (100% Actual Size) pada jarak 20–40 cm dalam pencahayaan terang.', 'Use original cards printed on A4 paper (100% Actual Size) at 20–40 cm in bright lighting.'],
    ['Membuka pustaka dan pemain video Sains Tingkatan 1 mengikut bab.', 'Opens the Form 1 Science video library and player by chapter.'],
    ['Membuka nota interaktif & PDF Bab 1/Bab 2 dengan Saiz Bebas dan Mod Imersif.', 'Opens Chapter 1/Chapter 2 interactive notes & PDFs with Custom Size and Immersive Mode.'],
    ['Memunculkan model 3D Sel Haiwan dengan penunjuk biru dan info organel.', 'Displays the 3D Animal Cell model with blue pointer and organelle info.'],
    ['Memunculkan model 3D Sel Tumbuhan dengan kloroplas, dinding sel dan penunjuk hijau.', 'Displays the 3D Plant Cell model with chloroplasts, cell wall, and green pointer.'],
    ['Membuka Makmal Eksplorasi 3D Maya dengan 8 stesen organel, kayu ria, pandangan 360°, kuiz Hantar Jawapan, autosave dan Bilik Teras Sel.', 'Opens the Virtual 3D Exploration Lab with 8 organelle stations, joystick, 360° view, Submit Answer quizzes, autosave, and the Cell Core Chamber.'],
    ['1. Skrin Imbasan Awal & Bar Kawalan Atas', '1. Initial Scan Screen & Top Control Bar'],
    ['2. Pustaka Video Mengikut Bab & Carian', '2. Video Library by Chapter & Search'],
    ['3. Pemain Video & Kunci Pandangan', '3. Video Player & Lock View'],
    ['4. Pustaka Nota Berwarna Mengikut Bab (Urutan KSSM)', '4. Colour-Coded Notes Library by Chapter (KSSM Order)'],
    ['5. Kawalan Bacaan Nota & Halaman PDF', '5. Notes Reading & PDF Page Controls'],
    ['6. Saiz Bebas, Mod Imersif (150%–300%) & Bar Global', '6. Custom Size, Immersive Mode (150%–300%) & Global Bar'],
    ['7. Kunci Pandangan 360° & Letak di Arah Ini', '7. 360° Lock View & Place Here'],
    ['8. Model 3D Sel Haiwan (Penunjuk Biru)', '8. 3D Animal Cell Model (Blue Pointer)'],
    ['9. Model 3D Sel Tumbuhan (Penunjuk Hijau) & Info Organel', '9. 3D Plant Cell Model (Green Pointer) & Organelle Info'],
    ['10. Pembelajaran Pelbagai Modul Serentak (4 Modul)', '10. Simultaneous Multi-Module Learning (4 Modules)'],
    ['11. Kawalan Kamera (Jimat Bateri Tanpa Henti POV)', '11. Camera Controls (Save Battery Without Stopping POV)'],
    ['12. Mencetak Kad AR & Muat Turun PDF A4', '12. Printing AR Cards & Downloading A4 PDF'],
    ['13. Makmal Eksplorasi 3D Maya (Kad AR Muka 6 / Index 5)', '13. Virtual 3D Exploration Lab (AR Card Face 6 / Index 5)'],
    ['14. Kuiz Stesen Organel, Hantar Jawapan & Sambung Kemajuan', '14. Organelle Station Quiz, Submit Answer & Resume Progress'],
    ['Panduan', 'Guide'],
    ['Nota', 'Notes'],
    ['Tutup', 'Close']
  ];

  // Always match longest phrases first so full sentences translate cleanly before short tokens
  PHRASE_MAP.sort((a, b) => b[0].length - a[0].length);

  // Store original BM text & attributes via WeakMap so switching BM -> EN -> BM is 100% lossless!
  const origNodeText = new WeakMap();
  const origPlaceholder = new WeakMap();
  const origTitle = new WeakMap();
  const origAria = new WeakMap();

  // Selectors that must NEVER be translated (WebGL, MindAR, PDF, video, user inputs, CMS titles, user names)
  const SKIP_ANCESTOR_SELECTOR = [
    '[data-ars-lang-btn]',
    '.kotak-lang-control',
    '.kotak-bm-content-badge',
    '[data-no-translate]',
    '[data-cms-content]',
    '[data-user-name]',
    '.video-card-title',
    '.video-card-desc',
    '.nota-card-title',
    '.nota-card-desc',
    '#video-title',
    '#video-description',
    '#nota-doc-title',
    '.mindar-ui-overlay',
    '#ar-scene',
    '.a-canvas',
    '#pdf-canvas',
    'canvas',
    'iframe',
    'video',
    'svg'
  ].join(', ');

  let isApplying = false;
  let activeObserver = null;
  let moTimer = null;
  let observerCount = 0;
  let applyCount = 0;

  function translateText(bmText, lang) {
    if (lang !== 'en') return bmText;
    let out = bmText;

    // 1. Exact & longest-first phrase replacement BEFORE generic regexes so full sentences match verbatim
    const trimmed = out.trim();
    for (const [bm, en] of PHRASE_MAP) {
      if (trimmed === bm) {
        return out.replace(bm, en);
      }
      if (bm.length >= 5 && out.includes(bm)) {
        out = out.split(bm).join(en);
      }
    }

    // 2. Dynamic numeric/template patterns
    out = out.replace(/(\d+)\s+Panel Aktif/g, (_, n) => `${n} Active Panel${n === '1' ? '' : 's'}`);
    out = out.replace(/(\d+)\s+Modul Aktif/g, (_, n) => `${n} Active Module${n === '1' ? '' : 's'}`);
    out = out.replace(/Semua\s*\((\d+)\)/g, 'All ($1)');
    out = out.replace(/Halaman\s+(\d+)\s*\/\s*(\d+)/g, 'Page $1 / $2');
    out = out.replace(/Slaid\s+(\d+):/g, 'Slide $1:');
    out = out.replace(/(\d+)\s+Minit/g, '$1 Mins');
    out = out.replace(/Pandangan Dikunci\s*\(([^)]+)\)/g, 'View Locked ($1)');
    out = out.replace(/Arah:\s*/g, 'Yaw: ');
    out = out.replace(/Dongak:\s*/g, 'Pitch: ');
    out = out.replace(/Muka\s+(\d+)/g, 'Face $1');
    return out;
  }

  function syncContentLanguageBadges(lang) {
    const targets = [
      { id: 'video-lib-controls', badgeId: 'kotak-video-bm-badge', text: 'BM Content • Videos are currently in Bahasa Melayu' },
      { id: 'pov-video-lib-controls', badgeId: 'kotak-pov-video-bm-badge', text: 'BM Content • Videos are currently in Bahasa Melayu' },
      { id: 'nota-lib-controls', badgeId: 'kotak-nota-bm-badge', text: 'BM Content • PDF notes are currently in Bahasa Melayu' },
      { id: 'pov-nota-lib-controls', badgeId: 'kotak-pov-nota-bm-badge', text: 'BM Content • PDF notes are currently in Bahasa Melayu' }
    ];
    targets.forEach((t) => {
      const host = document.getElementById(t.id);
      if (!host) return;
      let badge = document.getElementById(t.badgeId);
      if (!badge) {
        badge = document.createElement('div');
        badge.id = t.badgeId;
        badge.className = 'kotak-bm-content-badge hidden';
        badge.setAttribute('data-no-translate', 'true');
        badge.textContent = `ℹ️ ${t.text}`;
        host.appendChild(badge);
      }
      badge.classList.toggle('hidden', lang !== 'en');
    });
  }

  function walkAndTranslate(root, lang) {
    if (!root || isApplying) return;
    isApplying = true;
    applyCount++;
    // Pause observer while mutating DOM to guarantee zero infinite mutation loops
    if (activeObserver) activeObserver.disconnect();
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const p = node.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          const tag = p.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'CANVAS' || tag === 'IFRAME' || tag === 'VIDEO') {
            return NodeFilter.FILTER_REJECT;
          }
          if (p.classList.contains('material-symbols-outlined')) return NodeFilter.FILTER_REJECT;
          if (p.closest(SKIP_ANCESTOR_SELECTOR)) return NodeFilter.FILTER_REJECT;
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      let node;
      while ((node = walker.nextNode())) {
        if (!origNodeText.has(node)) {
          origNodeText.set(node, node.nodeValue);
        }
        const bmOrig = origNodeText.get(node);
        const nextVal = translateText(bmOrig, lang);
        if (node.nodeValue !== nextVal) {
          node.nodeValue = nextVal;
        }
      }

      // Translate input placeholders, tooltips (title), and aria-labels losslessly
      if (root.querySelectorAll) {
        root.querySelectorAll('input[placeholder]').forEach((inp) => {
          if (!origPlaceholder.has(inp)) origPlaceholder.set(inp, inp.getAttribute('placeholder') || '');
          const bmPh = origPlaceholder.get(inp);
          const nextPh = lang === 'en'
            ? bmPh.replace(/Cari tajuk video\.\.\.|Cari video\.\.\./i, 'Search video title...')
                  .replace(/Cari tajuk nota\.\.\.|Cari nota\.\.\./i, 'Search note title...')
            : bmPh;
          if (inp.getAttribute('placeholder') !== nextPh) inp.setAttribute('placeholder', nextPh);
        });

        root.querySelectorAll('[title]').forEach((el) => {
          if (el.closest(SKIP_ANCESTOR_SELECTOR)) return;
          if (!origTitle.has(el)) origTitle.set(el, el.getAttribute('title') || '');
          const bmT = origTitle.get(el);
          const nextT = translateText(bmT, lang);
          if (el.getAttribute('title') !== nextT) el.setAttribute('title', nextT);
        });

        root.querySelectorAll('[aria-label]').forEach((el) => {
          if (el.closest(SKIP_ANCESTOR_SELECTOR)) return;
          if (!origAria.has(el)) origAria.set(el, el.getAttribute('aria-label') || '');
          const bmA = origAria.get(el);
          const nextA = translateText(bmA, lang);
          if (el.getAttribute('aria-label') !== nextA) el.setAttribute('aria-label', nextA);
        });
      }

      syncContentLanguageBadges(lang);
    } finally {
      isApplying = false;
      if (activeObserver && document.body) {
        activeObserver.observe(document.body, { childList: true, subtree: true });
      }
    }
  }

  function applyKotakLanguage() {
    const lang = global.ArselnelI18n ? global.ArselnelI18n.getLang() : 'ms';
    if (global.ArselnelI18n) global.ArselnelI18n.applyDOM(document);
    walkAndTranslate(document.body, lang);
  }

  // Bind Kotak top-bar BM | EN switcher (synced with global ArselnelI18n)
  let switcherBound = false;
  function bindKotakLangSwitcher() {
    if (switcherBound) return;
    switcherBound = true;
    const mobileBtn = document.getElementById('kotak-lang-mobile-btn');
    const dropdown = document.getElementById('kotak-lang-dropdown');

    const closeDropdown = () => {
      if (!dropdown || !mobileBtn) return;
      dropdown.classList.add('hidden');
      mobileBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('ars-lang-open');
    };

    const positionDropdown = () => {
      if (!dropdown || !mobileBtn) return;
      // Portal to document.body once so ancestor overflow/z-index NEVER clips or traps it
      if (dropdown.parentNode !== document.body) {
        document.body.appendChild(dropdown);
      }
      const rect = mobileBtn.getBoundingClientRect();
      const vw = window.innerWidth || document.documentElement.clientWidth || 390;
      const dropW = Math.min(180, vw - 16);
      const top = Math.max(8, Math.round(rect.bottom + 8));
      const idealLeft = Math.round(rect.right - dropW);
      const clampedLeft = Math.max(8, Math.min(vw - dropW - 8, idealLeft));
      dropdown.style.position = 'fixed';
      dropdown.style.top = `${top}px`;
      dropdown.style.left = `${clampedLeft}px`;
      dropdown.style.right = 'auto';
      dropdown.style.width = `${dropW}px`;
    };

    if (mobileBtn && dropdown) {
      mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = dropdown.classList.contains('hidden');
        if (open) {
          positionDropdown();
          dropdown.classList.remove('hidden');
          mobileBtn.setAttribute('aria-expanded', 'true');
          document.body.classList.add('ars-lang-open');
        } else {
          closeDropdown();
        }
      });
      document.addEventListener('click', (e) => {
        if (!dropdown.classList.contains('hidden') && !dropdown.contains(e.target) && !mobileBtn.contains(e.target)) {
          closeDropdown();
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !dropdown.classList.contains('hidden')) {
          closeDropdown();
        }
      });
      window.addEventListener('resize', () => {
        if (!dropdown.classList.contains('hidden')) positionDropdown();
      }, { passive: true });
    }
    document.querySelectorAll('.kotak-lang-control [data-ars-lang-btn], #kotak-lang-dropdown [data-ars-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextLang = btn.getAttribute('data-ars-lang-btn');
        if (global.ArselnelI18n) global.ArselnelI18n.setLang(nextLang);
        closeDropdown();
      });
    });
  }

  // Singleton throttled MutationObserver (childList only; skips WebGL/MindAR/PDF/iframe mutations)
  function isRelevantMutation(m) {
    if (!m || m.type !== 'childList') return false;
    if (!m.addedNodes || m.addedNodes.length === 0) return false;
    const t = m.target;
    if (t && t.nodeType === 1 && t.closest && t.closest(SKIP_ANCESTOR_SELECTOR)) return false;
    for (let i = 0; i < m.addedNodes.length; i++) {
      const n = m.addedNodes[i];
      if (n.nodeType === 1) {
        const tag = n.tagName;
        if (tag === 'CANVAS' || tag === 'VIDEO' || tag === 'IFRAME' || tag === 'SCRIPT' || tag === 'STYLE') continue;
        return true;
      }
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) return true;
    }
    return false;
  }

  function startObserver() {
    if (activeObserver || !document.body || typeof MutationObserver === 'undefined') return;
    activeObserver = new MutationObserver((mutations) => {
      if (isApplying) return;
      const lang = global.ArselnelI18n ? global.ArselnelI18n.getLang() : 'ms';
      if (lang !== 'en') return;
      if (!mutations.some(isRelevantMutation)) return;
      if (moTimer) return;
      moTimer = setTimeout(() => {
        moTimer = null;
        walkAndTranslate(document.body, 'en');
      }, 80);
    });
    activeObserver.observe(document.body, { childList: true, subtree: true });
    observerCount = 1;
  }

  function destroy() {
    if (moTimer) {
      clearTimeout(moTimer);
      moTimer = null;
    }
    if (activeObserver) {
      activeObserver.disconnect();
      activeObserver = null;
      observerCount = 0;
    }
  }

  let booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    bindKotakLangSwitcher();
    applyKotakLanguage();
    startObserver();
    if (global.ArselnelI18n) {
      global.ArselnelI18n.onChange(() => applyKotakLanguage());
    }
    global.addEventListener('pagehide', destroy, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  global.KotakI18nBridge = {
    apply: applyKotakLanguage,
    destroy,
    getStats: () => ({ observerCount, applyCount, phraseCount: PHRASE_MAP.length })
  };
})(window);
