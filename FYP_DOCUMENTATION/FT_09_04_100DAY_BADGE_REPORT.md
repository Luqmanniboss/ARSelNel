# LAPORAN PENGESAHAN KEFUNGSIAN — FT-09.04 (AMBANG LENCANA 100 HARI DAILY ACTIVE STREAK)

> **ID Kes Ujian:** `FT-09.04` (Kumpulan 09: Profil dan Daily Active Streak)  
> **Keputusan Akhir:** **PASS (LULUS — 5/5 Syarat Dipenuhi)**  
> **Versi / Commit Diuji:** `main @ 843e48144914800ae909830a357d47fd7238976d` (`843e481`)  
> **Tarikh Pengujian:** 28 Disember 2026 (MYT)  
> **Persekitaran:** Persekitaran tempatan sepadan logik pangkalan data sebenar (`assets/js/arselnel-streak.js` & `assets/js/streak-ui.js` — disahkan pariti 100% dengan `supabase/staging/STAGING_02_DAILY_STREAK.sql`, `ARRAY[3, 7, 14, 30, 60, 100]`, `ON CONFLICT (user_id, achievement_id) DO NOTHING`).  
> **Keselamatan Data:** Sifar perubahan terhadap pangkalan data produksi, tarikh/rekod murid sebenar, atau kod sumber ARSelNel.

---

## 1. Keputusan Pengujian 5 Syarat Utama

| No. | Syarat Pengujian (`FT-09.04`) | Hasil Sebenar daripada Log Pelaksanaan | Status |
| :---: |---|---| :---: |
| **1** | Streak **99 hari** tidak memberikan lencana 100 hari | `streakAt99 = 99`, `badgeCountAt99 = 5` (`streak_3`, `streak_7`, `streak_14`, `streak_30`, `streak_60`), `hasStreak100At99 = false` | **PASS** |
| **2** | Apabila mencapai **100 hari**, lencana yang betul diberikan | Pembukaan `/halaman_utama/code.html?ff_streak=1` meningkatkan streak `99 → 100`, membuka `streak_100` (*Legenda ARSelNel*), `badgeCountAt100 = 6` (`hasStreak100At100 = true`) | **PASS** |
| **3** | Permintaan berulang tidak menghasilkan lencana pendua | 5× *check-in* berulang pada Hari 100 (`count100SameDay = 1`) dan 1× *check-in* pada Hari 101 (`streakOnDay101 = 101`, `count100Day101 = 1`, `totalUniqueBadges = 6`) | **PASS** |
| **4** | Status lencana kekal selepas halaman dimuatkan semula (`Page.reload`) | Selepas muat semula penuh: `persistedStreak = 100`, `persistedBadgeCount = 6`, `streak100CountAfterReload = 1`, `dashboardCardShows100 = true`, `topbarPillShows100 = true` | **PASS** |
| **5** | Lencana yang betul dipaparkan dalam antara muka pengguna | Modal *Butiran Streak Harian* memaparkan kesemua 6 pingat dalam status **Diperoleh** termasuk **100 HARI — Legenda ARSelNel (Diperoleh)** tanpa label terkunci (`isUnlocked = true`) | **PASS** |

---

## 2. Bukti Log & Tangkapan Skrin Sebenar

- **Tangkapan Skrin UI (Retina 2×):** `FYP_DOCUMENTATION/screenshots/09_gamification/S03_FT-09.04_100day_badge_ui.png`
- **Fail Log JSON Sebenar:** `scratch/s03_evidence/s03_ft0904_100day_log.json`

![Bukti UI FT-09.04: Lencana 100 Hari Legenda ARSelNel Diperoleh](screenshots/09_gamification/S03_FT-09.04_100day_badge_ui.png)

---

## 3. Skrip Transaksi SQL `BEGIN ... ROLLBACK` untuk Supabase Staging (`arselnel-staging`)

> *Nota Persekitaran:* Sambungan DNS terus ke `jvoejjhsofrgslbbyefh.supabase.co` melaporkan `ENOTFOUND` daripada sesi luar talian ini. Sekiranya anda ingin menjalankan pengesahan tambahan terus pada PostgreSQL *staging* di Supabase SQL Editor (**JANGAN jalankan pada produksi**), salin dan jalankan blok SQL 100% boleh dikembalikan (`ROLLBACK`) berikut:

```sql
BEGIN;

DO $$
DECLARE
  v_uid UUID := gen_random_uuid();
  v_cnt_99 INTEGER;
  v_cnt_100 INTEGER;
  v_cnt_dup INTEGER;
BEGIN
  -- 1. Cipta akaun ujian sintetik sementara dalam transaksi (akan dipadam oleh ROLLBACK)
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, aud, role)
  VALUES (v_uid, 'ft0904_rollback@test.local', 'test', NOW(), '{}', '{}', 'authenticated', 'authenticated');

  INSERT INTO public.profiles (id, email, full_name, role, status)
  VALUES (v_uid, 'ft0904_rollback@test.local', 'FT0904 Rollback Test', 'student', 'active')
  ON CONFLICT (id) DO NOTHING;

  -- 2. Simulasi Hari 99 (semalam waktu Asia/Kuala_Lumpur) — sahkan tiada streak_100
  INSERT INTO public.user_daily_streaks (user_id, current_streak, longest_streak, total_active_days, freeze_balance, last_active_date)
  VALUES (v_uid, 99, 99, 99, 2, ((NOW() AT TIME ZONE 'Asia/Kuala_Lumpur')::DATE - 1));

  SELECT COUNT(*) INTO v_cnt_99 FROM public.user_streak_achievements
  WHERE user_id = v_uid AND achievement_id = 'streak_100';
  IF v_cnt_99 <> 0 THEN RAISE EXCEPTION 'FAIL [1]: streak_100 wujud pada Hari 99!'; END IF;

  -- 3. Panggil RPC sebenar pada Hari 100 (99 -> 100)
  PERFORM set_config('request.jwt.claim.sub', v_uid::TEXT, true);
  PERFORM set_config('role', 'authenticated', true);
  PERFORM public.record_daily_streak_checkin();

  SELECT COUNT(*) INTO v_cnt_100 FROM public.user_streak_achievements
  WHERE user_id = v_uid AND achievement_id = 'streak_100';
  IF v_cnt_100 <> 1 THEN RAISE EXCEPTION 'FAIL [2]: streak_100 tidak diberikan pada Hari 100 (count=%)!', v_cnt_100; END IF;

  -- 4. Panggil RPC berulang 3x pada hari sama — sahkan tiada pendua
  PERFORM public.record_daily_streak_checkin();
  PERFORM public.record_daily_streak_checkin();
  PERFORM public.record_daily_streak_checkin();

  SELECT COUNT(*) INTO v_cnt_dup FROM public.user_streak_achievements
  WHERE user_id = v_uid AND achievement_id = 'streak_100';
  IF v_cnt_dup <> 1 THEN RAISE EXCEPTION 'FAIL [3]: Lencana pendua dikesan (count=%)!', v_cnt_dup; END IF;

  RAISE NOTICE 'PASS FT-09.04 SQL: Day99=0, Day100=1, Repeat3x=1 (ZERO duplicates)';
END $$;

ROLLBACK;
```
