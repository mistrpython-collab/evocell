/*
 * ═══════════════════════════════════════════════════════════════
 *  EVOCELL — CELL DODGER (Misi 3 · Prokaryotic)
 *  js/scenes/cell-dodger-scene.js
 * ═══════════════════════════════════════════════════════════════
 *
 *  🎮 GAMEPLAY
 *  • Gerak      : Pointer follow (mouse + touch). TANPA WASD/joystick.
 *  • Mode       : Endless survival. maxHP = 500, playerHP = 500 (asli).
 *  • Musuh      : 5 jenis bakteri jatuh dari atas.
 *                 66% tanpa tameng · 20% tameng 1 lapis ·
 *                 10% tameng 2 lapis · 4% tameng 3 lapis.
 *  • Pickup     : DNA coin, +10 per koin.
 *  • Damage     : 1 HP per tabrakan (jika tameng player habis).
 *
 *  🛡️ PROGRESI TAMENG PLAYER (4 LAPISAN)
 *  DNA  20  →  Tameng 1 : Cyan          (1 HP)
 *  DNA  40  →  Tameng 2 : Kuning pucat  (1 HP)
 *  DNA  60  →  Tameng 3 : Hijau terang  (1 HP)
 *  DNA 100  →  Tameng 4 : UNGU TERANG   (2 HP)
 *
 *  🔫 PROGRESI TEMBAKAN PLAYER (6 SISTEM)
 *  DNA  80            →  Tembakan 1 : 1 peluru lurus ke atas (tier: 1.0s → 0.5s → 0.3s)
 *  DNA 250 + 25 kill  →  Tembakan 2 : 2 peluru diagonal / 2.5s
 *  DNA 250 + 35 kill  →  Tembakan 3 : 2 peluru diagonal / 1.5s
 *  DNA 250 + 60 kill  →  Tembakan 4 : 4 peluru fan-spread / 1.0s
 *  DNA 250 + 90 kill  →  Tembakan 5 : 1 peluru kuning lurus / 0.5s
 *  DNA 250 + 100 kill →  Tembakan 6 : 1 peluru lurus ke BELAKANG (bawah) / 0.5s
 *
 *  🛡️ TAMENG BAKTERI MUSUH (BERLAPIS, MERAH TERANG)
 *  • Peluang: 20% 1 lapis, 10% 2 lapis, 4% 3 lapis, 66% tanpa tameng.
 *  • Visual : Outline MERAH TERANG. Lapis luar = lingkaran lebih besar.
 *  • Mekanik: Tiap tembakan hancurkan 1 lapis, bakteri TETAP HIDUP.
 *             Bakteri mati hanya setelah semua lapis habis + 1 tembakan lagi.
 *
 *  💀 KILL COUNTER
 *  • Naik HANYA saat bakteri benar-benar mati (bukan saat tameng pecah).
 *  • Duplikat boss mati = +5 kill count (setara 5 musuh biasa).
 *  • RESUME : kill TETAP terkumpul.
 *  • EXIT   : kill RESET ke 0.
 *
 *  ⏸️ PAUSE & GAME OVER — FREEZE TOTAL
 *  • Tombol pause (kanan atas) + ESC + P.
 *  • ✅ pause/game-over membekukan physics (velocity) DAN tween (patrol boss
 *    ikut diam). Resume melanjutkan keduanya (this.tweens.pauseAll/resumeAll).
 *
 *  🗂️ STATUS ARSIP — BOSS FIGHT (MIMIVIRUS)
 *  • Mimivirus (Boss 1) DIARSIPKAN sebagai template multi-boss.
 *    - Class MimivirusBoss & VirusDuplicate: UTUH (tidak diubah).
 *    - TRIGGER SPAWN: DIKOMENTARI → boss tidak muncul otomatis.
 *
 *  🗂️ STATUS ARSIP — BOSS FIGHT (THIOMARGARITA)
 *  • Thiomargarita (Boss 2) DIARSIPKAN sebagai template multi-boss.
 *    - Class ThiomargaritaBoss & semua fungsi sulfur ring: UTUH.
 *    - TRIGGER SPAWN + pemanggilan update(): DIKOMENTARI.
 *
 *  🗂️ STATUS ARSIP — BOSS FIGHT (PANDORAVIRUS)
 *  • Pandoravirus (Boss 3) DIARSIPKAN sebagai template multi-boss.
 *    - Class PandoravirusBoss & semua fungsi turret/rotasi/fase: UTUH.
 *    - TRIGGER SPAWN + 6 pemanggilan update(): DIKOMENTARI.
 *  • Mekanik (dokumentasi template, TIDAK aktif):
 *    - Spawn dari atas (y = -150) → tween turun ke tengah layar → DIAM total.
 *    - 🛑 Tidak patrol, tidak ngejar lokasi, tidak growth. Hanya ROTASI BADAN.
 *    - 🔄 Rotasi badan PELAN mengikuti player (ujung runcing = "mulut").
 *      Player gerak cepat bikin mulut KETINGGALAN = celah hidup.
 *    - 🔫 MULUT (runcing, ikut rotasi): MACHINE GUN 3 barel paralel (±18px)
 *      tiap 0.5s selama ~3.5s → RELOAD 7s (diam) → ulang.
 *      Siklus: charging(telegraf ungu 0.5s) → streaming(3.5s) → reloading(7s).
 *    - 🟣 TELEGRAF: seluruh badan tint UNGU 0.5s sebelum stream mulut.
 *    - 🔫 SAMPING KIRI + KANAN (independen rotasi): aimed/MENGEJAR player.
 *      Origin sisi badan dunia-tetap. Interval per fase HP.
 *    - 📊 2 FASE HP (threshold ≤ 40 → fase 2):
 *        fase 1: rotasi 0.45 rad/s, kiri 1s, kanan 2s.
 *        fase 2: rotasi 0.70 rad/s (lebih cepat tapi masih telat),
 *                kiri 0.5s, kanan 1s. Machine gun tetap 0.5s.
 *    - 💥 DAMAGE: peluru ungu kena player = -1 tameng / -1 HP. Cooldown 500ms.
 *    - ❤️ HP = 80 (testing). 💥 Blink MERAH saat kena (telegraf ungu tetap).
 *    - ⚠️ Key texture = 'bossPandoravirus' (pandoravirus.png 381×578).
 *    - 🆚 Orisinal: tidak ulang Boss 1 (minion homing) / Boss 2 (shotgun radial
 *      + growth + patrol).
 *
 *  🦈 BOSS 4 — EPULO POOL (AKTIF: WAVE 2 EPULO, MATI=PERMANEN, FASE BISA SELESAI)
 *  • EKOLOGI TERPISAH: Epulo TIDAK masuk group obstacles, TIDAK menambah
 *    bacteriaKillCount, TIDAK ikut gating spawn bakteri (bossActive cek hanya
 *    Boss 1–3 arsip). Kode Epulo self-contained (epuloSlots + epuloWaveComplete).
 *  • Kapasitas wave: maxEpulo = 2 (epuloSlots). Gate awal: epuloKillThreshold (2)
 *    kill → slot 0 langsung, slot 1 stagger +cooldown.
 *  • 🎲 Spawn sisi ACAK (kiri/kanan/atas/bawah), OFF-SCREEN → crossing MENYEBERANG
 *    LURUS (tween linear, rotation = arah gerak → trail di belakang). Scale 0.7.
 *  • 🔁 DUA JALUR EXIT:
 *      (a) KELUAR LAYAR alami (losos) → handleEpuloExit → respawn sisi acak.
 *      (b) MATI KENA TEMBAKAN (hp<=0) → slot.defeated = true → PERMANEN, TIDAK
 *          respawn. Tween di-kill lebih dulu agar onComplete (a) tidak terpicu.
 *  • 🏁 SELESI FASE: kedua slot defeated → epuloWaveComplete = true → tak spawn
 *    lagi → ARENA BERSIH, kembali main biasa. Reset di doContinue / scene restart.
 *  • 💥 DAMAGE KE PLAYER (body-pierce, TEMBUS TAMENG): kontak badan = -1 HP
 *    LANGSUNG, cooldown 500ms + blink merah. Badan TIDAK hilang saat menyentuh player.
 *  • 🔫 DAMAGE KE EPULO: peluru kena = -1 HP Epulo + flash MERAH 120ms (setTint
 *    multiply → clearTint; sprite selalu tekstur asli). HP = 7 (NILAI TES).
 *    🛡️ Bullet-collision pakai SNAPSHOT array (.getChildren().slice()) sebelum
 *       destroy → hindari mutate-while-iterate Group (crash "reading 'cut'").
 *  • 🎨 WARNA PEMBEDA SLOT (tekstur TETAP ASLI di kedua slot — detail hijau utuh):
 *      slot 0 (Epulo 1) = hijau polos, TANPA aura.
 *      slot 1 (Epulo 2) = hijau + AURA UNGU SEMI-TRANSPARAN digambar DI BELAKANG
 *        sprite (depth 19, sprite 20). Aura = elips ungu (texture 'epuloAura')
 *        di-setDisplaySize sedikit lebih besar dari badan → rim ungu mengintip di
 *        tepi sebagai pembeda, TANPA mengaburkan tekstur. Rotasi konstan (crossing
 *        lurus) → per-frame cuma sync x,y (dilakukan drawEpuloHitbox, selalu jalan).
 *        Aura ikut dibuang via override destroy() saat mati/losos/continue.
 *  • 🎯 HITBOX = ELLIPS ROTASI-SADAR (epuloEllipseHit) untuk KEDUA arah. Ukuran via
 *    epuloHitWidthMul / epuloHitHeightMul (default 1.0 = PAS visual).
 *  • 👁️ DEBUG OVERLAY: epuloShowHitbox=true → elips ungu muda SEMI-TRANSPARAN
 *    (alpha 0.35) mengikuti tiap Epulo. Set false setelah puas.
 *  • ⏸️ Freeze: gerak via TWEEN → ikut pauseAll/resumeAll. Damage manual-check →
 *    early-return saat paused/gameOver.
 *  • ⚠️ Key texture = 'epulo' (epulo.png 612×181, boot-scene.js baris 64). Placeholder
 *    hijau otomatis jika key belum di-preload (anti-crash); boot SUDAH load → dilewati.
 *  • 🆚 Orisinal: Boss 1 minion homing · Boss 2 shotgun radial+growth+patrol ·
 *    Boss 3 diam+machine gun · Boss 4 = WAVE crossing random-edge x2, mati permanen.
 *
 *  📏 HIERARKI UKURAN BOSS (mengikuti sains dunia nyata):
 *    Mimivirus        → 0.4  (paling kecil) — DIARSIPKAN
 *    Thiomargarita    → 0.22 → 0.40 → 0.55 — DIARSIPKAN
 *    Pandoravirus     → 0.45 (Boss 3 — DIARSIPKAN, ukuran tetap)
 *    Epulo            → 0.7  (paling besar) — (Boss 4 — AKTIF wave x2, mati permanen)
 * ═══════════════════════════════════════════════════════════════
 */

import { fullscreenManager } from '../utils/fullscreen.js';
import { getLang, getCurrentLang } from '../utils/translations.js';

export default class CellDodgerScene extends Phaser.Scene {
    constructor() {
        super("CellDodgerScene");
        this.fullscreenBtn = null;
    }

    init(data) {
        // ✅ KONFIGURASI ENDLESS MODE
        this.maxHP = 500;
        this.playerHP = 500;
        this.dna = 0;
        this.survivalTime = 0;
        this.isGameOver = false;
        this.hasContinued = false;
        this.lastHitTime = 0;

        // ✅ Label bahasa
        const isID = getCurrentLang() === 'id';
        this.isID = isID;
        this.lblTime = isID ? 'Waktu' : 'Time';
        this.lblQuitHint = isID ? 'Untuk keluar: Pause → Exit' : 'To quit: Pause → Exit';

        // ==========================================
        // ✅ VARIABEL TAMENG BERLAPIS PLAYER (4 LEVEL)
        // ==========================================
        this.shieldLevel = 0;
        this.shieldGraphics = null;
        this.nextShieldMilestone = 20;
        this.shield4HP = 0;

        // ✅ POINTER FOLLOW (mouse + touch)
        this.targetX = null;
        this.targetY = null;
        this.followSpeed = 8;
        this.maxFollowSpeed = 400;
        this.deadZone = 5;

        // ==========================================
        // ✅ VARIABEL PENEMBAKAN UTAMA (1 ARAH KE ATAS)
        // ==========================================
        this.hasShootingUpgrade = false;
        this.shootUnlockDNA = 80;
        this.lastShootTime = 0;
        this.shootTiers = [1000, 500, 300];
        this.shootTierIndex = 0;
        this.shootInterval = 1000;
        this.killsInCurrentTier = 0;
        this.killsNeededForNextTier = [2, 3];

        // ==========================================
        // ✅ VARIABEL PENEMBAKAN KE-2 (DUA ARAH DIAGONAL)
        // ==========================================
        this.hasDualShotUpgrade = false;
        this.dualShotUnlockDNA = 250;
        this.dualShotUnlockKills = 25;
        this.lastDualShotTime = 0;
        this.dualShotInterval = 2500;

        // ==========================================
        // ✅ VARIABEL PENEMBAKAN KE-3 (DUA ARAH DIAGONAL, LEBIH CEPAT)
        // ==========================================
        this.hasAdvancedShotUpgrade = false;
        this.advancedShotUnlockDNA = 250;
        this.advancedShotUnlockKills = 35;
        this.lastAdvancedShotTime = 0;
        this.advancedShotInterval = 1500;

        // ==========================================
        // ✅ VARIABEL PENEMBAKAN KE-4 (EMPAT ARAH DIAGONAL LEBAR)
        // ==========================================
        this.hasQuadShotUpgrade = false;
        this.quadShotUnlockDNA = 250;
        this.quadShotUnlockKills = 60;
        this.lastQuadShotTime = 0;
        this.quadShotInterval = 1000;

        // ==========================================
        // ✅ VARIABEL PENEMBAKAN KE-5 (1 PELURU KUNING LURUS, 0.5s)
        // ==========================================
        this.hasPentaShotUpgrade = false;
        this.pentaShotUnlockDNA = 250;
        this.pentaShotUnlockKills = 90;
        this.lastPentaShotTime = 0;
        this.pentaShotInterval = 500;

        // ==========================================
        // ✅ VARIABEL PENEMBAKAN KE-6 (1 PELURU KUNING LURUS KE BELAKANG, 0.5s)
        // ==========================================
        this.hasSixthShotUpgrade = false;
        this.sixthShotUnlockDNA = 250;
        this.sixthShotUnlockKills = 100;
        this.lastSixthShotTime = 0;
        this.sixthShotInterval = 500;

        // ==========================================
        // ✅ KILL COUNTER
        // ==========================================
        this.bacteriaKillCount = 0;

        // ==========================================
        // 🗂️ BOSS FIGHT — MIMIVIRUS (DIARSIPKAN)
        // ==========================================
        this.bossKillThreshold = 2;        // 🗂️ DIARSIPKAN (template Boss 1)
        this.bossSpawned = false;          // 🗂️ DIARSIPKAN
        this.boss = null;                  // 🗂️ DIARSIPKAN
        this.virusDuplicates = [];         // 🗂️ DIARSIPKAN
        this.lastVirusSpawnTime = 0;       // 🗂️ DIARSIPKAN
        this.virusSpawnInterval = 1200;    // 🗂️ DIARSIPKAN
        this.maxVirusDuplicates = 15;      // 🗂️ DIARSIPKAN
        this.bossEnrageTriggered = false;  // 🗂️ DIARSIPKAN

        // ==========================================
        // 🗂️ BOSS FIGHT — THIOMARGARITA (DIARSIPKAN)
        // ==========================================
        this.boss2KillThreshold = 2;       // 🗂️ DIARSIPKAN (template Boss 2)
        this.boss2Spawned = false;         // 🗂️ DIARSIPKAN
        this.boss2 = null;                 // 🗂️ DIARSIPKAN

        // ==========================================
        // 📈 BOSS 2 — GROWTH BERDASARKAN HP (ARSIP)
        // ==========================================
        this.boss2GrowthPhases = [
            { scale: 0.22, orbRadius: 90,  shotgunBursts: 1 },   // fase 0
            { scale: 0.40, orbRadius: 150, shotgunBursts: 2 },   // fase 1
            { scale: 0.55, orbRadius: 210, shotgunBursts: 3 }    // fase 2
        ];
        this.boss2PhaseIndex = 0;             // 🗂️ DIARSIPKAN
        this.boss2ScaleMultiplier = 1;        // 🗂️ DIARSIPKAN

        // ==========================================
        // 🟣 SULFUR RING — STATE MACHINE (ARSIP Boss 2)
        // ==========================================
        this.sulfurOrbs = [];              // 🗂️ DIARSIPKAN
        this.lastSulfurSpawnTime = 0;      // 🗂️ DIARSIPKAN
        this.sulfurSpawnInterval = 1000;   // 🗂️ DIARSIPKAN
        this.maxSulfurOrbs = 10;           // 🗂️ DIARSIPKAN
        this.sulfurOrbRadius = 90;         // 🗂️ DIARSIPKAN
        this.sulfurOrbGlobalAngle = 0;     // 🗂️ DIARSIPKAN
        this.sulfurOrbSpinSpeed = (Math.PI * 2) / 5000; // 🗂️ DIARSIPKAN

        this.sulfurPhase = 'spawning';     // 🗂️ DIARSIPKAN
        this.sulfurPhaseTimer = 0;         // 🗂️ DIARSIPKAN
        this.sulfurPhaseDurations = {
            orbit: 5000,
            gather: 600,
            hold: 2000,
            shotgun: 300,
            cooldown: 1000
        };
        this.sulfurCluster = [];           // 🗂️ DIARSIPKAN
        this.shotgunPellets = [];          // 🗂️ DIARSIPKAN

        this.shotgunPelletCount = 25;      // 🗂️ DIARSIPKAN
        this.shotgunSpreadDeg = 35;        // 🗂️ DIARSIPKAN
        this.shotgunDistance = 780;        // 🗂️ DIARSIPKAN
        this.shotgunSpeed = 320;           // 🗂️ DIARSIPKAN

        this.shotgunBurstInterval = 2000;  // 🗂️ DIARSIPKAN
        this.shotgunShotsFired = 0;        // 🗂️ DIARSIPKAN

        this.lastSulfurHitTime = 0;        // 🗂️ DIARSIPKAN
        this.sulfurHitCooldown = 500;      // 🗂️ DIARSIPKAN

        // ==========================================
        // 🗂️ BOSS 3 — PANDORAVIRUS (DIARSIPKAN: template Boss 3)
        //    Diameter tetap 0.45, DIAM di tengah, hanya BADAN berputar PELAN
        //    mengikuti player (rotasi lambat = celah hidup).
        //    MULUT (runcing): MACHINE GUN 3 barel tiap 0.5s saat streaming,
        //      lalu RELOAD 7 detik (diam) → ulang. Telegraf ungu 0.5s sebelum stream.
        //    SAMPING: KIRI aimed, KANAN aimed, INDEPENDEN dari rotasi badan.
        //    📊 ESKALASI 2 FASE HP (threshold HP ≤ 40 → fase 2):
        //      fase 1: rotasi 0.45 rad/s, kiri 1s, kanan 2s.
        //      fase 2: rotasi 0.70 rad/s (lebih cepat tapi masih telat),
        //              kiri 0.5s, kanan 1s. Machine gun tetap 0.5s.
        //    ⚠️ TRIGGER SPAWN + 6 pemanggilan update(): DIKOMENTARI → tidak muncul.
        // ==========================================
        this.boss3KillThreshold = 2;       // 🗂️ DIARSIPKAN (template Boss 3)
        this.boss3Spawned = false;         // 🗂️ DIARSIPKAN
        this.boss3 = null;                 // 🗂️ DIARSIPKAN

        this.pandoraPellets = [];          // 🗂️ DIARSIPKAN
        this.pandoraRotAngle = 0;          // 🗂️ DIARSIPKAN
        this.pandoraTrackSpeed = 0.45;     // 🗂️ DIARSIPKAN
        this.pelletSpeed = 350;            // 🗂️ DIARSIPKAN

        // 🔫 MULUT — machine gun + reload (interval machine gun TETAP 0.5s semua fase)
        this.mainBurstInterval = 500;      // 🗂️ DIARSIPKAN
        this.mainBurstBarelOffset = 18;    // 🗂️ DIARSIPKAN
        this.streamDuration = 3500;        // 🗂️ DIARSIPKAN
        this.reloadDuration = 7000;        // 🗂️ DIARSIPKAN

        // 🔫 SAMPING — independen, aimed ke player (interval DI-OVERRIDE per fase)
        this.sideLeftInterval = 1000;      // 🗂️ DIARSIPKAN
        this.sideRightInterval = 2000;     // 🗂️ DIARSIPKAN

        // 🟣 Telegraf mulut (ungu 0.5s sebelum stream)
        this.pandoraTelegrafOn = false;    // 🗂️ DIARSIPKAN
        this.pandoraTelegrafLead = 500;    // 🗂️ DIARSIPKAN

        // State machine mulut: idle|charging|streaming|reloading
        this.pandoraState = 'idle';        // 🗂️ DIARSIPKAN
        this.pandoraStateTimer = 0;        // 🗂️ DIARSIPKAN
        this.lastMainBurstTime = 0;        // 🗂️ DIARSIPKAN
        this.lastSideLeftTime = 0;         // 🗂️ DIARSIPKAN
        this.lastSideRightTime = 0;        // 🗂️ DIARSIPKAN

        // ⏱️ Cooldown damage peluru ungu boss 3
        this.lastPandoraHitTime = 0;       // 🗂️ DIARSIPKAN
        this.pandoraHitCooldown = 500;     // 🗂️ DIARSIPKAN

        // 📊 BOSS 3 — FASE BERDASARKAN HP (eskalisasi)
        //    Fase 1 (HP 80–41): rotasi 0.45 rad/s, kiri 1s, kanan 2s.
        //    Fase 2 (HP ≤ 40) : rotasi 0.70 rad/s (lebih cepat tapi masih telat),
        //                       kiri 0.5s, kanan 1s. Machine gun tetap 0.5s.
        this.boss3PhaseIndex = 0;          // 🗂️ DIARSIPKAN
        this.boss3PhaseThreshold = 40;     // 🗂️ DIARSIPKAN
        this.boss3Phases = [
            { trackSpeed: 0.45, sideLeftInterval: 1000, sideRightInterval: 2000 },  // fase 1
            { trackSpeed: 0.70, sideLeftInterval: 500,  sideRightInterval: 1000 }   // fase 2
        ];

        // ==========================================
        // 🦈 BOSS 4 — EPULO POOL (AKTIF: WAVE 2 EPULO, MATI=PERMANEN, FASE BISA SELESAI)
        //    Self-contained: TIDAK masuk obstacles, TIDAK tambah kill count, TIDAK
        //    ikut gating spawn bakteri. Tiap slot: { sprite, nextSpawnTime, defeated }.
        //    Gate awal: epuloKillThreshold (2) kill → slot 0 langsung, slot 1 stagger.
        //    🏁 epuloWaveComplete: true saat KEDUA slot defeated → tak spawn lagi →
        //       kembali main biasa. Reset di doContinue / scene restart.
        //    🎨 slot 0 = hijau polos; slot 1 = hijau + AURA UNGU semi-transparan di
        //       BELAKANG sprite (texture 'epuloAura', depth 19). Tekstur asli tetap utuh.
        // ==========================================
        this.epuloKillThreshold = 2;       // ✅ gate awal: pool aktif setelah 2 kill
        this.maxEpulo = 2;                 // ✅ 2 Epulo sekaligus (naikkan → 3 utk lebih ramai)
        this.epuloSpeed = 260;             // px/detik kecepatan berenang menyeberang
        this.epuloRespawnCooldown = 2500;  // ms jeda respawn per slot setelah LOSOS (keluar layar)
        this.epuloWaveComplete = false;    // 🏁 true = kedua Epulo dikalahkan → fase selesai

        // Pool slot. defeated=false → masih berhak spawn (hidup/losos). sprite=null →
        // kosong. nextSpawnTime stagger: slot 0 = 0 (langsung), slot 1 = cooldown.
        this.epuloSlots = [
            { sprite: null, nextSpawnTime: 0,                        defeated: false },
            { sprite: null, nextSpawnTime: this.epuloRespawnCooldown, defeated: false }
        ];

        // 💥 DAMAGE KE PLAYER (body-pierce, TEMBUS TAMENG — identitas Epulo)
        this.epuloHitDamage = 1;           // HP player yang hilang per kontak badan
        this.lastEpuloHitTime = 0;         // cooldown global antar-kontak (anti instant-drain)
        this.epuloHitCooldown = 500;       // ms

        // 🎯 HITBOX ELLIPTICAL (rotasi-sadar). 2 konstanta pengali untuk TWEAK ukuran:
        //    WidthMul = sepanjang badan (sumbu lokal X), HeightMul = tebal badan (sumbu Y).
        //    Default 1.0 = PAS visual. Turunkan (mis 0.6) = hitbox lebih kecil dari gambar;
        //    naikkan (mis 1.3) = lebih besar. INI cara "tahu seberapa besar".
        this.epuloHitWidthMul = 1.0;
        this.epuloHitHeightMul = 1.0;

        // 👁️ DEBUG OVERLAY hitbox (tahap tes). true = gambar elips ungu muda SEMI-
        //    TRANSPARAN mengikuti tiap Epulo (rotasi-sadar) supaya bentuk & ukuran terlihat.
        //    Set false setelah puas.
        this.epuloShowHitbox = true;
    }

    create(data){
        const mainMenuMusic = this.sound.get('mainMenuMusic');
        if (mainMenuMusic) {
            mainMenuMusic.stop();
        }
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const bg = this.add.image(width / 2, height / 2, "bgGameplay");
        bg.setAngle(-90);
        bg.setScale(1.8);
        bg.setDepth(-1);

        this.player = this.physics.add.sprite(width / 2, height - 100, "prokaryotic");
        this.player.setScale(2);
        this.player.setCollideWorldBounds(true);
        this.player.setDepth(5);

        this.targetX = this.player.x;
        this.targetY = this.player.y;

        this.bacteriaTypes = [
            'bacteria',
            'bacteriaBatang',
            'bacteriaSpiral',
            'bakteriRantai',
            'bakteriBulat'
        ];

        this.obstacles = this.physics.add.group();
        this.dnaItems = this.physics.add.group();
        this.projectiles = this.physics.add.group();

        const bulletGraphics = this.add.graphics();
        bulletGraphics.lineStyle(3, 0x00ff00, 1);
        bulletGraphics.fillStyle(0xffff00, 1);
        bulletGraphics.fillCircle(10, 10, 10);
        bulletGraphics.strokeCircle(10, 10, 10);
        bulletGraphics.generateTexture('bulletYellowGreen', 20, 20);
        bulletGraphics.destroy();

        const dualGraphics = this.add.graphics();
        dualGraphics.lineStyle(3, 0x0066ff, 1);
        dualGraphics.fillStyle(0x00ffff, 1);
        dualGraphics.fillCircle(10, 10, 10);
        dualGraphics.strokeCircle(10, 10, 10);
        dualGraphics.generateTexture('bulletCyanBlue', 20, 20);
        dualGraphics.destroy();

        // 🟣 Texture orb sulfur UNGU TERANG (arsip Boss 2)
        const sulfurGraphics = this.add.graphics();
        sulfurGraphics.lineStyle(3, 0xff88ff, 1);   // outline ungu muda terang
        sulfurGraphics.fillStyle(0xff44ff, 1);       // isi ungu terang
        sulfurGraphics.fillCircle(11, 11, 11);
        sulfurGraphics.strokeCircle(11, 11, 11);
        sulfurGraphics.generateTexture('sulfurOrb', 22, 22);
        sulfurGraphics.destroy();

        // 📦 Texture peluru Pandoravirus (bola ungu, BEDA dari sulfurOrb Boss 2)
        const pandoraGraphics = this.add.graphics();
        pandoraGraphics.lineStyle(3, 0xff88ff, 1);   // outline ungu muda
        pandoraGraphics.fillStyle(0xbb33ff, 1);       // isi ungu terang khas pandora
        pandoraGraphics.fillCircle(9, 9, 9);
        pandoraGraphics.strokeCircle(9, 9, 9);
        pandoraGraphics.generateTexture('pandoraPellet', 18, 18);
        pandoraGraphics.destroy();

        // 🟣 Texture AURA UNGU untuk pembeda Epulo slot 1 (elips solid; transparansi
        //    diatur via image.setAlpha saat dipasang, supaya satu angka mudah di-tweak).
        //    Digambar DI BELAKANG sprite (depth 19) → tekstur hijau asli tetap utuh.
        const auraGraphics = this.add.graphics();
        auraGraphics.fillStyle(0x9933ff, 1);          // ungu (alpha via setAlpha nanti)
        auraGraphics.fillEllipse(50, 50, 100, 100);   // elips unit (distrretch via setDisplaySize)
        auraGraphics.generateTexture('epuloAura', 100, 100);
        auraGraphics.destroy();

        // 🦈 Placeholder tekstur Epulo (ANTI-CRASH). Hanya dibuat JIKA key
        //    'epulo' belum di-preload boot-scene.js. Karena boot SUDAH load
        //    'epulo' (baris 64), blok ini otomatis DILEWATI → sprite ASLI
        //    epulo.png (612×181) yang dipakai. Ellips hijau + garis trail kiri.
        if (!this.textures.exists('epulo')) {
            const epuloPh = this.add.graphics();
            epuloPh.lineStyle(4, 0x00ff88, 1);          // outline hijau terang
            epuloPh.fillStyle(0x00cc66, 0.9);           // isi hijau
            epuloPh.fillEllipse(150, 45, 280, 80);      // badan spindle
            epuloPh.fillStyle(0x8844ff, 0.8);           // bintik nukleoid ungu
            epuloPh.fillCircle(120, 45, 10);
            epuloPh.fillCircle(170, 50, 8);
            epuloPh.lineStyle(2, 0x00ff88, 0.7);        // garis trail (kiri)
            for (let i = 0; i < 6; i++) {
                epuloPh.lineBetween(20 - i * 3, 30 + i * 6, 60, 30 + i * 6);
            }
            epuloPh.generateTexture('epulo', 300, 90);
            epuloPh.destroy();
            console.log('🦈 epulo belum di-preload → placeholder dibuat (tambahkan epulo.png di boot-scene.js untuk sprite asli)');
        }

        // 👁️ Graphics overlay debug hitbox Epulo (elips ungu muda SEMI-TRANSPARAN,
        //    rotasi-sadar). Digambar ulang tiap frame oleh drawEpuloHitbox() HANYA
        //    jika epuloShowHitbox. Depth 21 = di atas Epulo (depth 20) supaya garis
        //    terlihat tapi tidak menutupi sprite. (Fungsi ini JUGA selalu sync aura
        //    slot 1 ke posisi sprite, terlepas debug on/off.)
        this.epuloHitboxGfx = this.add.graphics().setDepth(21);

        this.spawnEvent = this.time.addEvent({
            delay: 800,
            callback: this.spawnObstacle,
            callbackScope: this,
            loop: true
        });

        this.dnaSpawnEvent = this.time.addEvent({
            delay: 3000,
            callback: this.spawnDNA,
            callbackScope: this,
            loop: true
        });

        this.timerEvent = this.time.addEvent({
            delay: 1000,
            callback: () => {
                this.survivalTime++;
                this.updateHUD();
            },
            callbackScope: this,
            loop: true
        });

        this.input.on('pointermove', (pointer) => {
            if (this.isPaused || this.isGameOver) return;
            this.targetX = pointer.x;
            this.targetY = pointer.y;
        });

        this.input.on('pointerdown', (pointer) => {
            if (this.isPaused || this.isGameOver) return;
            this.targetX = pointer.x;
            this.targetY = pointer.y;
        });

        this.input.keyboard.on('keydown-ESC', () => this.togglePause());
        this.input.keyboard.on('keydown-P', () => this.togglePause());

        const instrText = this.isID
            ? '🖱️ Gerakkan mouse / jari untuk mengikuti sel'
            : '🖱️ Move mouse / finger to follow the cell';
        const instruction = this.add.text(width / 2, height - 40, instrText, {
            font: "18px Arial",
            fill: "#ffffff",
            stroke: "#000000",
            strokeThickness: 3
        }).setOrigin(0.5);
        this.time.delayedCall(5000, () => instruction.destroy());

        this.createHUD();
        this.createPauseButton();
        this.createPauseMenu();

        this.physics.add.overlap(this.player, this.obstacles, this.hitObstacle, null, this);
        this.physics.add.overlap(this.player, this.dnaItems, this.collectDNA, null, this);
        this.physics.add.overlap(this.projectiles, this.obstacles, this.hitObstacleWithBullet, null, this);
        // 🦈 CATATAN: damage Epulo TIDAK pakai physics.add.overlap (Epulo bukan physics
        //    sprite, gerak via tween). Deteksi via manual elliptical check di
        //    checkEpuloPlayerCollision() & checkEpuloBulletCollision() — lihat bawah.

        this.isPaused = false;
        this.score = 0;
        this.difficultyTimer = 0;

        this.createFullscreenButton(width, height);
    }

    createHUD() {
        const width = this.cameras.main.width;

        this.timeText = this.add.text(30, 30, `${this.lblTime}: 0s`, {
            font: "bold 24px Arial",
            fill: "#00ffff",
            stroke: "#000000",
            strokeThickness: 3
        }).setDepth(10);

        this.hpText = this.add.text(30, 62, `HP: ${this.playerHP}/${this.maxHP}`, {
            font: "bold 24px Arial",
            fill: "#00ff00",
            stroke: "#000000",
            strokeThickness: 3
        }).setDepth(10);

        this.killCountText = this.add.text(30, 94, `Kills: 0`, {
            font: "bold 22px Arial",
            fill: "#ff6600",
            stroke: "#000000",
            strokeThickness: 3
        }).setDepth(10);

        this.dnaText = this.add.text(width - 30, 110, `DNA: 0`, {
            font: "bold 24px Arial",
            fill: "#ff00ff",
            stroke: "#000000",
            strokeThickness: 3
        }).setOrigin(1, 0).setDepth(10);
    }

    updateHUD() {
        this.timeText.setText(`${this.lblTime}: ${this.survivalTime}s`);
        this.hpText.setText(`HP: ${this.playerHP}/${this.maxHP}`);
        this.killCountText.setText(`Kills: ${this.bacteriaKillCount}`);
        this.dnaText.setText(`DNA: ${this.dna}`);

        if (this.playerHP <= 150) this.hpText.setColor('#ff4444');
        else if (this.playerHP <= 300) this.hpText.setColor('#ffff00');
        else this.hpText.setColor('#00ff00');
    }

    update() {
        if (this.isPaused || this.isGameOver) return;

        // ==========================================
        // ✅ 1. POINTER FOLLOW MOVEMENT
        // ==========================================
        if (this.targetX !== null && this.targetY !== null && this.player && this.player.body) {
            const dx = this.targetX - this.player.x;
            const dy = this.targetY - this.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > this.deadZone) {
                const speed = Math.min(distance * this.followSpeed, this.maxFollowSpeed);
                const vx = (dx / distance) * speed;
                const vy = (dy / distance) * speed;
                this.player.setVelocity(vx, vy);

                if (dx > 10) this.player.setFlipX(false);
                else if (dx < -10) this.player.setFlipX(true);
            } else {
                this.player.setVelocity(0, 0);
            }
        }

        // ==========================================
        // ✅ 2. UPDATE TAMENG PLAYER (4 LAPISAN)
        // ==========================================
        if (this.shieldLevel > 0 && this.shieldGraphics) {
            this.updateShieldVisuals();
        }

        // ==========================================
        // ✅ 3. UPDATE POSISI TAMENG BAKTERI MUSUH
        // ==========================================
        this.obstacles.children.iterate((obs) => {
            if (obs && obs.active && obs.shieldHP > 0 && obs.shieldGraphic) {
                obs.shieldGraphic.x = obs.x;
                obs.shieldGraphic.y = obs.y;
            }
        });

        // ==========================================
        // ✅ 4. CEK UNLOCK TEMBAKAN (SEMUA TIER)
        // ==========================================
        if (this.dna >= this.shootUnlockDNA && !this.hasShootingUpgrade) {
            this.hasShootingUpgrade = true;
        }
        if (this.dna >= this.dualShotUnlockDNA && this.bacteriaKillCount >= this.dualShotUnlockKills && !this.hasDualShotUpgrade) {
            this.hasDualShotUpgrade = true;
        }
        if (this.dna >= this.advancedShotUnlockDNA && this.bacteriaKillCount >= this.advancedShotUnlockKills && !this.hasAdvancedShotUpgrade) {
            this.hasAdvancedShotUpgrade = true;
        }
        if (this.dna >= this.quadShotUnlockDNA && this.bacteriaKillCount >= this.quadShotUnlockKills && !this.hasQuadShotUpgrade) {
            this.hasQuadShotUpgrade = true;
        }
        if (this.dna >= this.pentaShotUnlockDNA && this.bacteriaKillCount >= this.pentaShotUnlockKills && !this.hasPentaShotUpgrade) {
            this.hasPentaShotUpgrade = true;
        }
        if (this.dna >= this.sixthShotUnlockDNA && this.bacteriaKillCount >= this.sixthShotUnlockKills && !this.hasSixthShotUpgrade) {
            this.hasSixthShotUpgrade = true;
        }

        // ==========================================
        // ✅ 5. SISTEM PENEMBAKAN (6 TIPE)
        // ==========================================
        if (this.hasShootingUpgrade && !this.isPaused && !this.isGameOver) {
            const currentTime = this.time.now;
            if (currentTime - this.lastShootTime >= this.shootInterval) {
                this.shoot();
                this.lastShootTime = currentTime;
            }
        }
        if (this.hasDualShotUpgrade && !this.isPaused && !this.isGameOver) {
            const currentTime = this.time.now;
            if (currentTime - this.lastDualShotTime >= this.dualShotInterval) {
                this.shootDual();
                this.lastDualShotTime = currentTime;
            }
        }
        if (this.hasAdvancedShotUpgrade && !this.isPaused && !this.isGameOver) {
            const currentTime = this.time.now;
            if (currentTime - this.lastAdvancedShotTime >= this.advancedShotInterval) {
                this.shootAdvanced();
                this.lastAdvancedShotTime = currentTime;
            }
        }
        if (this.hasQuadShotUpgrade && !this.isPaused && !this.isGameOver) {
            const currentTime = this.time.now;
            if (currentTime - this.lastQuadShotTime >= this.quadShotInterval) {
                this.shootQuad();
                this.lastQuadShotTime = currentTime;
            }
        }
        if (this.hasPentaShotUpgrade && !this.isPaused && !this.isGameOver) {
            const currentTime = this.time.now;
            if (currentTime - this.lastPentaShotTime >= this.pentaShotInterval) {
                this.shootPenta();
                this.lastPentaShotTime = currentTime;
            }
        }
        if (this.hasSixthShotUpgrade && !this.isPaused && !this.isGameOver) {
            const currentTime = this.time.now;
            if (currentTime - this.lastSixthShotTime >= this.sixthShotInterval) {
                this.shootSixth();
                this.lastSixthShotTime = currentTime;
            }
        }

        // Cleanup peluru yang keluar layar
        const camW = this.cameras.main.width;
        this.projectiles.children.iterate((bullet) => {
            if (bullet && bullet.active && (bullet.y < -50 || bullet.x < -50 || bullet.x > camW + 50)) {
                bullet.destroy();
            }
        });

        // ==========================================
        // 🗂️ BOSS 1 — MIMIVIRUS (DIARSIPKAN)
        // ==========================================
        this.checkBossCollision();
        this.spawnVirusDuplicate();
        this.checkVirusCollision();

        // ==========================================
        // 🗂️ BOSS 2 — THIOMARGARITA (DIARSIPKAN)
        // ==========================================
        // this.checkBoss2Collision();
        // this.updateBoss2Growth();   // 📈 growth berdasarkan HP
        // this.updateSulfurOrbit();   // 🟣 state machine: spawning→orbit→gather→hold→shotgun
        // this.cleanupShotgunPellets(); // 🟣 buang peluru shotgun yang keluar layar
        // this.checkSulfurCollision();  // 💥 cek tabrakan peluru ungu vs player

        // ==========================================
        // 🗂️ BOSS 3 — PANDORAVIRUS (DIARSIPKAN)
        // ==========================================
        // this.checkBoss3Collision();        // ❤️ peluru player vs boss (turunkan HP)
        // this.updateBoss3Phase();           // 📊 eskalasi fase berdasarkan HP
        // this.updateBoss3Rotation();        // 🔄 rotasi badan mengikuti player (speed per fase)
        // this.updatePandoraFire();          // 🔫 machine gun mulut 0.5s + reload 7s + samping aimed
        // this.cleanupPandoraPellets();      // 📦 buang peluru keluar layar
        // this.checkPandoraCollision();      // 💥 tabrakan peluru ungu vs player

        // ==========================================
        // 🦈 BOSS 4 — EPULO POOL (AKTIF: wave 2 epulo crossing random edge + DAMAGE 2 ARAH)
        //    Gerak menyeberang ditangani TWEEN di class EpuloBoss (ikut freeze
        //    pauseAll/resumeAll). LOSOS (keluar layar) → handleEpuloExit → respawn.
        //    MATI kena tembakan → slot.defeated=true → PERMANEN (tak respawn).
        //    Kedua defeated → epuloWaveComplete → tak spawn lagi → kembali biasa.
        // ==========================================
        this.updateEpuloSpawn();
        this.checkEpuloPlayerCollision();   // 💥 badan Epulo → player (-1 HP, tembus tameng)
        this.checkEpuloBulletCollision();   // 🔫 peluru player → Epulo (-1 HP, flash merah)
        this.drawEpuloHitbox();             // 👁️ sync aura slot1 + overlay elips (debug)

        // Difficulty scaling
        this.difficultyTimer++;
        if (this.difficultyTimer % 600 === 0) {
            this.spawnEvent.delay = Math.max(300, this.spawnEvent.delay - 100);
        }
    }

    spawnObstacle() {
        if (this.isPaused || this.isGameOver) return;

        // 📉 FASE BOSS AKTIF: Spawn bakteri biasa DITURUNKAN DRASTIS
        //    Berlaku untuk SEMUA boss aktif (Mimivirus/Thiomargarita/Pandoravirus).
        //    Hanya ~15% peluang spawn saat boss aktif → arena fokus boss fight.
        //    (Epulo SENGAJA tidak dimasukkan ke cek ini — wave Epulo berdiri sendiri,
        //     bakteri tetap spawn normal agar player punya target kill utk gate awal.)
        const bossActive = (this.boss && this.boss.active) || (this.boss2 && this.boss2.active) || (this.boss3 && this.boss3.active);
        if (bossActive) {
            if (Math.random() > 0.15) {
                return; // 85% chance skip spawn bakteri biasa
            }
        }

        const width = this.cameras.main.width;
        const x = Phaser.Math.Between(50, width - 50);

        const randomIndex = Phaser.Math.Between(0, this.bacteriaTypes.length - 1);
        const bacteriaKey = this.bacteriaTypes[randomIndex];

        const obstacle = this.obstacles.create(x, -50, bacteriaKey);

        if (bacteriaKey === 'bakteriBulat') {
            obstacle.setScale(0.04);
        } else if (bacteriaKey === 'bakteriRantai') {
            obstacle.setScale(0.05);
        } else if (bacteriaKey === 'bacteriaSpiral') {
            obstacle.setScale(0.05);
        } else if (bacteriaKey === 'bacteriaBatang') {
            obstacle.setScale(0.04);
        } else {
            obstacle.setScale(0.8);
        }

        const fallSpeed = Phaser.Math.Between(150, 300);
        const horizontalDirection = Phaser.Math.Between(0, 1) ? 1 : -1;
        const horizontalSpeed = Phaser.Math.Between(50, 150);

        obstacle.setVelocity(horizontalDirection * horizontalSpeed, fallSpeed);
        obstacle.setAngle(Phaser.Math.Between(0, 360));

        obstacle.checkWorldBounds = true;
        obstacle.outOfBoundsKill = true;

        const roll = Math.random();
        if (roll < 0.20) {
            obstacle.shieldHP = 1;
        } else if (roll < 0.30) {
            obstacle.shieldHP = 2;
        } else if (roll < 0.34) {
            obstacle.shieldHP = 3;
        } else {
            obstacle.shieldHP = 0;
        }

        if (obstacle.shieldHP > 0) {
            obstacle.shieldGraphic = this.add.graphics();
            obstacle.shieldGraphic.setDepth(obstacle.depth);
            this.drawEnemyShield(obstacle);

            obstacle.on('destroy', () => {
                if (obstacle.shieldGraphic) {
                    obstacle.shieldGraphic.destroy();
                    obstacle.shieldGraphic = null;
                }
            });
        }
    }

    drawEnemyShield(obstacle) {
        if (!obstacle.shieldGraphic) return;

        obstacle.shieldGraphic.clear();

        const innerRadius = (obstacle.width / 2) * obstacle.scaleX + 8;

        if (obstacle.shieldHP >= 1) {
            obstacle.shieldGraphic.lineStyle(3, 0xff0000, 1.0);
            obstacle.shieldGraphic.strokeCircle(0, 0, innerRadius);
        }

        if (obstacle.shieldHP >= 2) {
            obstacle.shieldGraphic.lineStyle(3, 0xff0000, 0.75);
            obstacle.shieldGraphic.strokeCircle(0, 0, innerRadius + 12);
        }

        if (obstacle.shieldHP >= 3) {
            obstacle.shieldGraphic.lineStyle(3, 0xff0000, 0.5);
            obstacle.shieldGraphic.strokeCircle(0, 0, innerRadius + 24);
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 1.
    spawnMimivirusBoss() {
        if (this.bossSpawned) return;
        this.bossSpawned = true;

        const width = this.cameras.main.width;

        this.boss = new MimivirusBoss(this, width / 2, -150, width / 2, 180);
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 1.
    checkBossCollision() {
        if (!this.boss || !this.boss.active) return;

        const bossRadius = (this.boss.displayWidth / 2) + 12;
        let gotHit = false;

        this.projectiles.children.iterate((bullet) => {
            if (gotHit) return;
            if (!bullet.active) return;

            const dx = bullet.x - this.boss.x;
            const dy = bullet.y - this.boss.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < bossRadius) {
                bullet.destroy();
                gotHit = true;
            }
        });

        if (gotHit) {
            this.boss.hp--;

            this.boss.setTint(0xff0000);
            this.time.delayedCall(120, () => {
                if (this.boss && this.boss.active) this.boss.clearTint();
            });

            if (this.boss.hp === 15 && !this.bossEnrageTriggered) {
                this.bossEnrageTriggered = true;
                console.log('👹 BOSS FIGHT: Mimivirus ENRAGED! Spawning 2 duplicates simultaneously!');

                const dup1 = new VirusDuplicate(this, this.boss.x - 15, this.boss.y);
                const dup2 = new VirusDuplicate(this, this.boss.x + 15, this.boss.y);

                this.virusDuplicates.push(dup1, dup2);
            }

            if (this.boss.hp <= 0) {
                this.endBossFight();
            }
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 1.
    spawnVirusDuplicate() {
        if (!this.boss || !this.boss.active || !this.boss.arrived) return;

        const currentTime = this.time.now;

        if (currentTime - this.lastVirusSpawnTime < this.virusSpawnInterval) return;
        if (this.virusDuplicates.length >= this.maxVirusDuplicates) return;

        this.lastVirusSpawnTime = currentTime;

        const duplicate = new VirusDuplicate(this, this.boss.x, this.boss.y);
        this.virusDuplicates.push(duplicate);
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 1.
    checkVirusCollision() {
        if (this.virusDuplicates.length === 0) return;

        const playerRadius = (this.player.displayWidth / 2);

        for (let i = this.virusDuplicates.length - 1; i >= 0; i--) {
            const dup = this.virusDuplicates[i];
            if (!dup || !dup.active) {
                this.virusDuplicates.splice(i, 1);
                continue;
            }

            const dx = this.player.x - dup.x;
            const dy = this.player.y - dup.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < playerRadius + (dup.displayWidth / 2)) {
                this.playerHP = Math.max(0, this.playerHP - 1);
                this.updateHUD();

                this.player.setTint(0xff0000);
                this.time.delayedCall(200, () => {
                    if (this.player.active) this.player.clearTint();
                });

                dup.destroy();
                this.virusDuplicates.splice(i, 1);

                if (this.playerHP <= 0) {
                    this.showContinueScreen();
                }
            }
        }

        this.projectiles.children.iterate((bullet) => {
            if (!bullet || !bullet.active) return;

            for (let i = this.virusDuplicates.length - 1; i >= 0; i--) {
                const dup = this.virusDuplicates[i];
                if (!dup || !dup.active) continue;

                const dx = bullet.x - dup.x;
                const dy = bullet.y - dup.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const dupRadius = (dup.displayWidth / 2) + 8;

                if (dist < dupRadius) {
                    bullet.destroy();

                    dup.hp--;

                    dup.setTint(0xffffff);
                    this.time.delayedCall(100, () => {
                        if (dup.active) dup.refreshTint();
                    });

                    if (dup.hp <= 0) {
                        dup.destroy();
                        this.virusDuplicates.splice(i, 1);

                        this.bacteriaKillCount += 5;
                        this.updateHUD();
                        console.log(`🧬 Virus duplicate destroyed! +5 kills. Total: ${this.bacteriaKillCount}`);
                    }

                    break;
                }
            }
        });
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 1.
    endBossFight() {
        if (this.boss) {
            this.tweens.killTweensOf(this.boss);
            this.boss.destroy();
            this.boss = null;
        }

        this.virusDuplicates.forEach(dup => {
            if (dup && dup.active) dup.destroy();
        });
        this.virusDuplicates = [];

        console.log('👹 BOSS FIGHT: Mimivirus defeated!');
    }

    // ==========================================
    // 🗂️ BOSS 2 — THIOMARGARITA (DIARSIPKAN)
    //    Semua fungsi tetap utuh sebagai template Boss 2.
    // ==========================================

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    spawnThiomargaritaBoss() {
        if (this.boss2Spawned) return;
        this.boss2Spawned = true;

        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.boss2 = new ThiomargaritaBoss(this, width / 2, -150, width / 2, height / 2);
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    checkBoss2Collision() {
        if (!this.boss2 || !this.boss2.active) return;

        const bossRadius = (this.boss2.displayWidth / 2) + 12;
        let gotHit = false;

        this.projectiles.children.iterate((bullet) => {
            if (gotHit) return;
            if (!bullet.active) return;

            const dx = bullet.x - this.boss2.x;
            const dy = bullet.y - this.boss2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < bossRadius) {
                bullet.destroy();
                gotHit = true;
            }
        });

        if (gotHit) {
            this.boss2.hp--;

            this.boss2.setTint(0xff0000);
            this.time.delayedCall(120, () => {
                if (this.boss2 && this.boss2.active) this.boss2.clearTint();
            });

            if (this.boss2.hp <= 0) {
                this.endBoss2Fight();
            }
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    checkSulfurCollision() {
        if (this.isGameOver || this.isPaused) return;
        if (!this.boss2 || !this.boss2.active) return;

        const now = this.time.now;
        if (now - this.lastSulfurHitTime < this.sulfurHitCooldown) return;

        const playerRadius = (this.player.displayWidth / 2);
        const pelletRadius = 11 * 0.7 + 4;
        let hit = false;

        for (let i = this.sulfurOrbs.length - 1; i >= 0; i--) {
            const o = this.sulfurOrbs[i];
            if (!o || !o.sprite || !o.sprite.active) continue;

            const dx = this.player.x - o.sprite.x;
            const dy = this.player.y - o.sprite.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < playerRadius + pelletRadius) {
                this.applySulfurDamage();
                o.sprite.destroy();
                this.sulfurOrbs.splice(i, 1);
                hit = true;
                break;
            }
        }

        if (hit) return;

        for (let i = this.shotgunPellets.length - 1; i >= 0; i--) {
            const p = this.shotgunPellets[i];
            if (!p || !p.active) continue;

            const dx = this.player.x - p.x;
            const dy = this.player.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < playerRadius + pelletRadius) {
                this.applySulfurDamage();
                p.destroy();
                this.shotgunPellets.splice(i, 1);
                hit = true;
                break;
            }
        }

        if (hit) {
            this.lastSulfurHitTime = now;
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    applySulfurDamage() {
        if (this.shieldLevel > 0) {
            this.breakShieldLayer();
        } else {
            this.playerHP = Math.max(0, this.playerHP - 1);
            this.updateHUD();

            this.player.setTint(0xff0000);
            this.time.delayedCall(200, () => {
                if (this.player.active) this.player.clearTint();
            });

            if (this.playerHP <= 0) {
                this.showContinueScreen();
            }
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    updateBoss2Growth() {
        if (!this.boss2 || !this.boss2.active) return;

        const hp = this.boss2.hp;
        let targetPhase = 0;
        if (hp <= 35) targetPhase = 2;
        else if (hp <= 70) targetPhase = 1;
        else targetPhase = 0;

        if (targetPhase === this.boss2PhaseIndex) return;

        this.boss2PhaseIndex = targetPhase;
        const phase = this.boss2GrowthPhases[targetPhase];

        this.tweens.add({
            targets: this.boss2,
            scaleX: phase.scale,
            scaleY: phase.scale,
            duration: 600,
            ease: 'Sine.easeInOut'
        });

        this.tweens.add({
            targets: this,
            sulfurOrbRadius: phase.orbRadius,
            duration: 600,
            ease: 'Sine.easeInOut'
        });

        this.boss2ScaleMultiplier = phase.scale / this.boss2GrowthPhases[0].scale;

        console.log(`📈 THIOMARGARITA GROWTH → fase ${targetPhase} (scale ${phase.scale}, cincin ${phase.orbRadius}px, shotgun ${phase.shotgunBursts}×, HP ${hp})`);
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    updateSulfurOrbit() {
        if (!this.boss2 || !this.boss2.active) {
            if (this.sulfurOrbs.length > 0) {
                this.sulfurOrbs.forEach(o => { if (o && o.sprite && o.sprite.active) o.sprite.destroy(); });
                this.sulfurOrbs = [];
            }
            if (this.shotgunPellets.length > 0) {
                this.shotgunPellets.forEach(p => { if (p && p.active) p.destroy(); });
                this.shotgunPellets = [];
            }
            return;
        }

        if (!this.boss2.arrived) return;

        const delta = this.game.loop.delta;
        this.sulfurPhaseTimer += delta;
        const phaseDone = this.sulfurPhaseTimer >= (this.sulfurPhaseDurations[this.sulfurPhase] || 0);

        switch (this.sulfurPhase) {

            case 'spawning':
                this.sulfurOrbGlobalAngle += this.sulfurOrbSpinSpeed * delta;

                const now = this.time.now;
                if (now - this.lastSulfurSpawnTime >= this.sulfurSpawnInterval &&
                    this.sulfurOrbs.length < this.maxSulfurOrbs) {
                    this.lastSulfurSpawnTime = now;

                    const orbIndex = this.sulfurOrbs.length;
                    const offset = (orbIndex / this.maxSulfurOrbs) * Math.PI * 2;

                    const orb = this.add.image(this.boss2.x, this.boss2.y, 'sulfurOrb');
                    orb.setDepth(19);
                    orb.setAlpha(0);
                    this.tweens.add({
                        targets: orb,
                        alpha: 1,
                        duration: 250,
                        ease: 'Power2'
                    });

                    this.sulfurOrbs.push({ sprite: orb, offset: offset, ox: 0, oy: 0 });
                    console.log(`🟣 Sulfur orb spawned (${this.sulfurOrbs.length}/${this.maxSulfurOrbs})`);
                }

                this.applyOrbitPositions();

                if (this.sulfurOrbs.length >= this.maxSulfurOrbs) {
                    this.sulfurPhase = 'orbit';
                    this.sulfurPhaseTimer = 0;
                    console.log('🟣 Sulfur ring: ORBIT phase (5 detik)');
                }
                break;

            case 'orbit':
                this.sulfurOrbGlobalAngle += this.sulfurOrbSpinSpeed * delta;
                this.applyOrbitPositions();

                if (phaseDone) {
                    this.sulfurPhase = 'gather';
                    this.sulfurPhaseTimer = 0;
                    const m = this.boss2ScaleMultiplier;
                    this.sulfurCluster = this.sulfurOrbs.map(() => ({
                        x: Phaser.Math.Between(-28, 28) * m,
                        y: Phaser.Math.Between(35, 75) * m
                    }));
                    console.log('🟣 Sulfur ring: GATHER phase (0.6 detik)');
                }
                break;

            case 'gather':
                for (let i = 0; i < this.sulfurOrbs.length; i++) {
                    const o = this.sulfurOrbs[i];
                    if (!o || !o.sprite || !o.sprite.active) continue;
                    const t = this.sulfurCluster[i] || { x: 0, y: 45 * this.boss2ScaleMultiplier };
                    o.ox += (t.x - o.ox) * 0.2;
                    o.oy += (t.y - o.oy) * 0.2;
                    o.sprite.x = this.boss2.x + o.ox;
                    o.sprite.y = this.boss2.y + o.oy;
                }

                if (phaseDone) {
                    this.sulfurPhase = 'hold';
                    this.sulfurPhaseTimer = 0;
                    for (let i = 0; i < this.sulfurOrbs.length; i++) {
                        const o = this.sulfurOrbs[i];
                        if (!o || !o.sprite) continue;
                        const t = this.sulfurCluster[i] || { x: 0, y: 45 * this.boss2ScaleMultiplier };
                        o.ox = t.x;
                        o.oy = t.y;
                    }
                    console.log('🟣 Sulfur ring: HOLD phase (2 detik, ikut patrol)');
                }
                break;

            case 'hold':
                for (let i = 0; i < this.sulfurOrbs.length; i++) {
                    const o = this.sulfurOrbs[i];
                    if (!o || !o.sprite || !o.sprite.active) continue;
                    o.sprite.x = this.boss2.x + o.ox;
                    o.sprite.y = this.boss2.y + o.oy;
                }

                if (phaseDone) {
                    this.sulfurPhase = 'shotgun';
                    this.sulfurPhaseTimer = 0;
                    this.shotgunShotsFired = 0;
                    const bursts = this.boss2GrowthPhases[this.boss2PhaseIndex].shotgunBursts;
                    console.log(`🟣 Sulfur ring: SHOTGUN phase (${bursts}× burst, jeda ${this.shotgunBurstInterval / 1000}s)`);
                }
                break;

            case 'shotgun':
                const bursts = this.boss2GrowthPhases[this.boss2PhaseIndex].shotgunBursts;
                const expectedShots = Math.min(
                    bursts,
                    Math.floor(this.sulfurPhaseTimer / this.shotgunBurstInterval) + 1
                );

                while (this.shotgunShotsFired < expectedShots) {
                    this.fireShotgun();
                    this.shotgunShotsFired++;
                }

                const shotgunTotalDuration =
                    (bursts - 1) * this.shotgunBurstInterval + this.sulfurPhaseDurations.shotgun;

                if (this.sulfurPhaseTimer >= shotgunTotalDuration) {
                    this.sulfurPhase = 'cooldown';
                    this.sulfurPhaseTimer = 0;
                    this.shotgunShotsFired = 0;
                    console.log('🟣 Sulfur ring: COOLDOWN phase (1 detik)');
                }
                break;

            case 'cooldown':
                if (phaseDone) {
                    this.sulfurPhase = 'spawning';
                    this.sulfurPhaseTimer = 0;
                    this.sulfurOrbGlobalAngle = 0;
                    this.lastSulfurSpawnTime = 0;
                    this.sulfurCluster = [];
                    console.log('🟣 Sulfur ring: SPAWNING phase (reset, 1 orb/detik)');
                }
                break;
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    applyOrbitPositions() {
        const R = this.sulfurOrbRadius;
        for (let i = 0; i < this.sulfurOrbs.length; i++) {
            const o = this.sulfurOrbs[i];
            if (!o || !o.sprite || !o.sprite.active) continue;
            const a = this.sulfurOrbGlobalAngle + o.offset;
            o.ox = Math.cos(a) * R;
            o.oy = Math.sin(a) * R;
            o.sprite.x = this.boss2.x + o.ox;
            o.sprite.y = this.boss2.y + o.oy;
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    fireShotgun() {
        if (!this.boss2 || !this.boss2.active) return;

        const player = this.player;
        if (!player || !player.active) return;

        const dx = player.x - this.boss2.x;
        const dy = player.y - this.boss2.y;
        const baseAngle = Math.atan2(dy, dx);

        const spreadRad = (this.shotgunSpreadDeg * Math.PI) / 180;
        const count = this.shotgunPelletCount;
        const distance = this.shotgunDistance;
        const speed = this.shotgunSpeed;

        const originX = this.boss2.x;
        const originY = this.boss2.y + 50 * this.boss2ScaleMultiplier;

        for (let i = 0; i < count; i++) {
            const angle = baseAngle + (Math.random() * 2 - 1) * spreadRad;

            const pellet = this.add.image(originX, originY, 'sulfurOrb');
            pellet.setDepth(18);
            pellet.setScale(0.7);

            const targetX = originX + Math.cos(angle) * distance;
            const targetY = originY + Math.sin(angle) * distance;
            const duration = (distance / speed) * 1000;

            this.tweens.add({
                targets: pellet,
                x: targetX,
                y: targetY,
                alpha: 0.2,
                duration: duration,
                ease: 'Linear',
                onComplete: () => { if (pellet.active) pellet.destroy(); }
            });

            this.shotgunPellets.push(pellet);
        }

        this.sulfurOrbs.forEach(o => {
            if (o && o.sprite && o.sprite.active) o.sprite.destroy();
        });
        this.sulfurOrbs = [];

        console.log(`🟣 Shotgun fired! ${count} pellets, spread ±${this.shotgunSpreadDeg}°, jarak ${distance}px`);
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    cleanupShotgunPellets() {
        if (this.shotgunPellets.length === 0) return;
        const camW = this.cameras.main.width;
        const camH = this.cameras.main.height;
        for (let i = this.shotgunPellets.length - 1; i >= 0; i--) {
            const p = this.shotgunPellets[i];
            if (!p || !p.active) {
                this.shotgunPellets.splice(i, 1);
                continue;
            }
            if (p.x < -50 || p.x > camW + 50 || p.y < -50 || p.y > camH + 50) {
                p.destroy();
                this.shotgunPellets.splice(i, 1);
            }
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 2.
    endBoss2Fight() {
        if (this.boss2) {
            this.tweens.killTweensOf(this.boss2);
            this.boss2.destroy();
            this.boss2 = null;
        }

        this.sulfurOrbs.forEach(o => {
            if (o && o.sprite && o.sprite.active) o.sprite.destroy();
        });
        this.sulfurOrbs = [];
        this.shotgunPellets.forEach(p => {
            if (p && p.active) p.destroy();
        });
        this.shotgunPellets = [];
        this.sulfurPhase = 'spawning';
        this.sulfurPhaseTimer = 0;
        this.lastSulfurSpawnTime = 0;
        this.sulfurOrbGlobalAngle = 0;
        this.sulfurCluster = [];

        this.shotgunShotsFired = 0;

        this.boss2PhaseIndex = 0;
        this.boss2ScaleMultiplier = 1;
        this.sulfurOrbRadius = this.boss2GrowthPhases[0].orbRadius;

        console.log('🫧 BOSS FIGHT: Thiomargarita defeated!');
    }

    // ==========================================
    // 🗂️ BOSS 3 — PANDORAVIRUS (DIARSIPKAN)
    //    Semua fungsi tetap utuh sebagai template Boss 3.
    //    Diameter tetap, DIAM di tengah, hanya BADAN berputar PELAN mengikuti
    //    player. MULUT (runcing): MACHINE GUN 3 barel tiap 0.5s saat streaming,
    //    lalu RELOAD 7 detik (diam). Telegraf ungu 0.5s sebelum stream.
    //    SAMPING: KIRI & KANAN aimed independen. 📊 Eskalasi 2 fase HP.
    // ==========================================

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    spawnPandoravirusBoss() {
        if (this.boss3Spawned) return;
        this.boss3Spawned = true;

        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.boss3 = new PandoravirusBoss(this, width / 2, -150, width / 2, height / 2);
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    checkBoss3Collision() {
        if (!this.boss3 || !this.boss3.active) return;

        const bossRadius = (this.boss3.displayWidth / 2) + 12;
        let gotHit = false;

        this.projectiles.children.iterate((bullet) => {
            if (gotHit) return;
            if (!bullet.active) return;

            const dx = bullet.x - this.boss3.x;
            const dy = bullet.y - this.boss3.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < bossRadius) {
                bullet.destroy();
                gotHit = true;
            }
        });

        if (gotHit) {
            this.boss3.hp--;

            this.boss3.setTint(0xff0000);
            this.time.delayedCall(120, () => {
                if (this.boss3 && this.boss3.active) {
                    // 🟣 jika sedang telegraf ungu, kembalikan ke ungu (jangan clear)
                    if (this.pandoraTelegrafOn) this.boss3.setTint(0xaa44ff);
                    else this.boss3.clearTint();
                }
            });

            if (this.boss3.hp <= 0) {
                this.endBoss3Fight();
            }
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    // 📊 BOSS 3 — ESKALASI FASE BERDASARKAN HP
    //    Cek tiap frame: HP boss menentukan fase. Saat fase berubah → override
    //    pandoraTrackSpeed, sideLeftInterval, sideRightInterval dari boss3Phases.
    //    Machine gun (mainBurstInterval) TETAP 0.5s di semua fase.
    //    Threshold: HP 80–41 → fase 1 | HP ≤ 40 → fase 2.
    updateBoss3Phase() {
        if (!this.boss3 || !this.boss3.active) return;

        const hp = this.boss3.hp;
        let targetPhase = 0;
        if (hp <= this.boss3PhaseThreshold) targetPhase = 1;

        if (targetPhase === this.boss3PhaseIndex) return;

        // Fase berubah → override parameter turret/rotasi
        this.boss3PhaseIndex = targetPhase;
        const phase = this.boss3Phases[targetPhase];

        this.pandoraTrackSpeed = phase.trackSpeed;
        this.sideLeftInterval = phase.sideLeftInterval;
        this.sideRightInterval = phase.sideRightInterval;

        console.log(`📊 PANDORAVIRUS PHASE → fase ${targetPhase + 1} (rotasi ${phase.trackSpeed} rad/s, kiri ${phase.sideLeftInterval}ms, kanan ${phase.sideRightInterval}ms, HP ${hp})`);
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    // 📦 BOSS 3 — ROTASI BADAN PELAN MENGIKUTI PLAYER
    //    Badan TIDAK pindah posisi, cuma muter di tempat. Kecepatan sudut
    //    terbatas (pandoraTrackSpeed, di-override per fase) → player gerak cepat
    //    bikin mulut KETINGGALAN = celah hidup. Fase 2 speed naik tapi masih telat.
    updateBoss3Rotation() {
        if (!this.boss3 || !this.boss3.active || !this.boss3.arrived) return;

        // Arah dunia yang diinginkan untuk MULUT (ujung runcing).
        // Gambar teardrop runcing ke ATAS = vektor maju lokal angle -PI/2.
        // Setelah rotation R, maju dunia = R - PI/2. Kita mau itu = arah ke player.
        // → R_target = atan2(dy,dx) + PI/2.
        const dx = this.player.x - this.boss3.x;
        const dy = this.player.y - this.boss3.y;
        const targetRot = Math.atan2(dy, dx) + Math.PI / 2;

        // Selisih sudut terpendek (-PI..PI)
        let diff = targetRot - this.pandoraRotAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        // Batasi step per frame = trackSpeed * dt (rotasi PELAN, speed per fase)
        const delta = this.game.loop.delta; // ms
        const maxStep = this.pandoraTrackSpeed * (delta / 1000);
        if (diff > maxStep) diff = maxStep;
        else if (diff < -maxStep) diff = -maxStep;

        this.pandoraRotAngle += diff;
        this.boss3.setRotation(this.pandoraRotAngle);
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    // 📦 BOSS 3 — STATE MACHINE MULUT (machine gun + reload) + SAMPING INDEPENDEN
    //    MULUT : charging(telegraf 0.5s) → streaming(3.5s, burst 0.5s) →
    //            reloading(7s, diam) → charging → ulang.
    //    SAMPING: KIRI & KANAN aimed, interval di-override per fase (updateBoss3Phase).
    //            Jalan terus di SEMUA state (independen dari mulut/reload).
    updatePandoraFire() {
        // Bersihkan peluru yatim (boss mati / destroy)
        if (!this.boss3 || !this.boss3.active) {
            if (this.pandoraPellets.length > 0) {
                this.pandoraPellets.forEach(p => { if (p && p.active) p.destroy(); });
                this.pandoraPellets = [];
            }
            return;
        }

        // Hanya aktif setelah boss tiba (selesai tween turun)
        if (!this.boss3.arrived) return;

        const delta = this.game.loop.delta; // ms
        const now = this.time.now;
        this.pandoraStateTimer += delta;

        // 🔫 SAMPING — INDEPENDEN, jalan terus di semua state, aimed ke player.
        //    Interval dibaca dari this.sideLeftInterval / this.sideRightInterval
        //    yang di-override per fase oleh updateBoss3Phase().
        if (now - this.lastSideLeftTime >= this.sideLeftInterval) {
            this.lastSideLeftTime = now;
            this.firePandoraSide('left');
        }
        if (now - this.lastSideRightTime >= this.sideRightInterval) {
            this.lastSideRightTime = now;
            this.firePandoraSide('right');
        }

        switch (this.pandoraState) {

            case 'idle':
                // Masuk charging begitu arrived
                this.pandoraState = 'charging';
                this.pandoraStateTimer = 0;
                this.pandoraTelegrafOn = true;
                this.boss3.setTint(0xaa44ff); // 🟣 telegraf seluruh badan ungu
                console.log('📦 Pandoravirus: CHARGING (telegraf ungu 0.5s)');
                break;

            case 'charging':
                if (this.pandoraStateTimer >= this.pandoraTelegrafLead) {
                    this.pandoraTelegrafOn = false;
                    this.boss3.clearTint();
                    this.pandoraState = 'streaming';
                    this.pandoraStateTimer = 0;
                    this.lastMainBurstTime = 0; // burst pertama langsung
                    console.log('📦 Pandoravirus: STREAMING (machine gun 3 barel / 0.5s, 3.5s)');
                }
                break;

            case 'streaming':
                // Machine gun: burst 3 barel tiap 0.5s (interval TETAP semua fase)
                if (now - this.lastMainBurstTime >= this.mainBurstInterval) {
                    this.lastMainBurstTime = now;
                    this.firePandoraMain();
                }
                if (this.pandoraStateTimer >= this.streamDuration) {
                    this.pandoraState = 'reloading';
                    this.pandoraStateTimer = 0;
                    console.log('📦 Pandoravirus: RELOADING (7s, mulut diam — samping tetap jalan)');
                }
                break;

            case 'reloading':
                // Mulut diam (tidak tembak). Samping tetap jalan (di atas).
                if (this.pandoraStateTimer >= this.reloadDuration) {
                    this.pandoraState = 'charging';
                    this.pandoraStateTimer = 0;
                    this.pandoraTelegrafOn = true;
                    this.boss3.setTint(0xaa44ff);
                    console.log('📦 Pandoravirus: CHARGING (telegraf ungu 0.5s)');
                }
                break;
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    // 📦 TURRET MULUT — 3 barel PARALEL dari ujung runcing, arah ikut rotasi badan.
    //    Dipanggil tiap 0.5s SAAT streaming (machine gun). Interval TETAP semua fase.
    firePandoraMain() {
        if (!this.boss3 || !this.boss3.active) return;

        // Arah dunia mulut = rotasi badan - PI/2 (karena gambar runcing ke atas)
        const a = this.pandoraRotAngle - Math.PI / 2;
        const dirX = Math.cos(a);
        const dirY = Math.sin(a);
        // Tegak lurus (untuk sebar 3 barel paralel)
        const perpX = -dirY;
        const perpY = dirX;

        // Origin di ujung runcing (mulut)
        const reach = (this.boss3.displayHeight / 2) * 0.85;
        const mx = this.boss3.x + dirX * reach;
        const my = this.boss3.y + dirY * reach;

        const off = this.mainBurstBarelOffset;
        const offsets = [-off, 0, off];
        const travel = 1200; // jarak tempuh peluru (cukup menyeberang layar)
        const duration = (travel / this.pelletSpeed) * 1000;

        for (let i = 0; i < offsets.length; i++) {
            const o = offsets[i];
            const sx = mx + perpX * o;
            const sy = my + perpY * o;

            const p = this.add.image(sx, sy, 'pandoraPellet');
            p.setDepth(18);
            p.setScale(0.8);

            const tx = sx + dirX * travel;
            const ty = sy + dirY * travel;

            this.tweens.add({
                targets: p,
                x: tx,
                y: ty,
                duration: duration,
                ease: 'Linear',
                onComplete: () => { if (p.active) p.destroy(); }
            });

            this.pandoraPellets.push(p);
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    // 📦 TURRET SAMPING — INDEPENDEN dari rotasi badan, aimed/MENGEJAR player.
    //    side='left'  → origin sisi kiri badan (dunia-tetap), interval per fase.
    //    side='right' → origin sisi kanan badan (dunia-tetap), interval per fase.
    firePandoraSide(side) {
        if (!this.boss3 || !this.boss3.active) return;

        const player = this.player;
        if (!player || !player.active) return;

        // Origin di sisi kiri/kanan badan (dunia-tetap horizontal, boss diam di tengah)
        const sideReach = (this.boss3.displayWidth / 2) * 0.8;
        const sign = side === 'left' ? -1 : 1;
        const sx = this.boss3.x + sign * sideReach;
        const sy = this.boss3.y;

        // 🎯 ARAH = aim/MENGEJAR player (independen dari hadap badan)
        const dx = player.x - sx;
        const dy = player.y - sy;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const aimX = dx / dist;
        const aimY = dy / dist;

        const travel = 1200;
        const duration = (travel / this.pelletSpeed) * 1000;

        const p = this.add.image(sx, sy, 'pandoraPellet');
        p.setDepth(18);
        p.setScale(0.7);

        const tx = sx + aimX * travel;
        const ty = sy + aimY * travel;

        this.tweens.add({
            targets: p,
            x: tx,
            y: ty,
            duration: duration,
            ease: 'Linear',
            onComplete: () => { if (p.active) p.destroy(); }
        });

        this.pandoraPellets.push(p);
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    // 📦 Cleanup peluru Pandoravirus yang keluar layar
    cleanupPandoraPellets() {
        if (this.pandoraPellets.length === 0) return;
        const camW = this.cameras.main.width;
        const camH = this.cameras.main.height;
        for (let i = this.pandoraPellets.length - 1; i >= 0; i--) {
            const p = this.pandoraPellets[i];
            if (!p || !p.active) {
                this.pandoraPellets.splice(i, 1);
                continue;
            }
            if (p.x < -50 || p.x > camW + 50 || p.y < -50 || p.y > camH + 50) {
                p.destroy();
                this.pandoraPellets.splice(i, 1);
            }
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    // 📦 CEK TABRAKAN PELURU UNGU vs PLAYER (DAMAGE AKTIF)
    //    Aturan global: tameng -1 dulu, habis → HP -1 + blink. Cooldown 500ms.
    checkPandoraCollision() {
        if (this.isGameOver || this.isPaused) return;
        if (!this.boss3 || !this.boss3.active) return;

        const now = this.time.now;
        if (now - this.lastPandoraHitTime < this.pandoraHitCooldown) return;

        const playerRadius = (this.player.displayWidth / 2);
        const pelletRadius = 9 * 0.8 + 4; // ~11px (scale 0.8 + margin)
        let hit = false;

        for (let i = this.pandoraPellets.length - 1; i >= 0; i--) {
            const p = this.pandoraPellets[i];
            if (!p || !p.active) continue;

            const dx = this.player.x - p.x;
            const dy = this.player.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < playerRadius + pelletRadius) {
                this.applyPandoraDamage();
                p.destroy();
                this.pandoraPellets.splice(i, 1);
                hit = true;
                break; // 1 hit per frame (cooldown handle sisanya)
            }
        }

        if (hit) {
            this.lastPandoraHitTime = now;
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    // 📦 Helper: apply damage dari peluru ungu boss 3 (shield dulu, lalu HP)
    applyPandoraDamage() {
        if (this.shieldLevel > 0) {
            this.breakShieldLayer();
        } else {
            this.playerHP = Math.max(0, this.playerHP - 1);
            this.updateHUD();

            this.player.setTint(0xff0000);
            this.time.delayedCall(200, () => {
                if (this.player.active) this.player.clearTint();
            });

            if (this.playerHP <= 0) {
                this.showContinueScreen();
            }
        }
    }

    // 🗂️ DIARSIPKAN — fungsi tetap utuh sebagai template Boss 3.
    // 📦 BOSS 3 — AKHIR PERTARUNGAN
    endBoss3Fight() {
        if (this.boss3) {
            this.tweens.killTweensOf(this.boss3);
            this.boss3.clearTint();
            this.boss3.destroy();
            this.boss3 = null;
        }

        // bersihkan peluru pandora
        this.pandoraPellets.forEach(p => {
            if (p && p.active) p.destroy();
        });
        this.pandoraPellets = [];

        // reset state machine mulut + telegraf + rotasi + timer samping + cooldown
        this.pandoraState = 'idle';
        this.pandoraStateTimer = 0;
        this.pandoraRotAngle = 0;
        this.pandoraTelegrafOn = false;
        this.lastMainBurstTime = 0;
        this.lastSideLeftTime = 0;
        this.lastSideRightTime = 0;
        this.lastPandoraHitTime = 0;

        // 📊 reset fase ke fase 1 + override parameter balik ke fase 1
        this.boss3PhaseIndex = 0;
        this.pandoraTrackSpeed = this.boss3Phases[0].trackSpeed;
        this.sideLeftInterval = this.boss3Phases[0].sideLeftInterval;
        this.sideRightInterval = this.boss3Phases[0].sideRightInterval;

        console.log('📦 BOSS FIGHT: Pandoravirus defeated!');
    }

    // ==========================================
    // 🦈 BOSS 4 — EPULO POOL (AKTIF: WAVE 2 EPULO, MATI=PERMANEN, FASE BISA SELESAI)
    //    Self-contained. Gate awal: epuloKillThreshold (2) kill → pool terisi.
    //    Tiap slot: { sprite, nextSpawnTime, defeated }.
    //      • LOSOS (keluar layar, tween onComplete) → handleEpuloExit → respawn.
    //      • MATI (hp<=0 di checkEpuloBulletCollision) → defeated=true, NO respawn.
    //    Kedua defeated → epuloWaveComplete → updateEpuloSpawn early-return →
    //    tidak spawn lagi → arena bersih, kembali main biasa.
    //    🎨 slot 0 = hijau polos; slot 1 = hijau + aura ungu semi-transparan di
    //       BELAKANG sprite (texture 'epuloAura', depth 19). Tekstur asli utuh.
    // ==========================================

    // 🦈 Penjadwal pool Epulo (dipanggil tiap frame dari update()).
    //    Guard: wave belum selesai & gate kill terpenuhi. Skip slot defeated (mati
    //    permanen) & slot yang masih ada sprite / belum waktunya respawn (losos).
    //    Jika TIDAK ada slot belum-defeated → wave selesai.
    updateEpuloSpawn() {
        if (this.epuloWaveComplete) return;                              // 🏁 fase sudah berakhir
        if (this.bacteriaKillCount < this.epuloKillThreshold) return;   // gate awal 2 kill

        const now = this.time.now;
        let anyNotDefeated = false;

        for (let i = 0; i < this.epuloSlots.length; i++) {
            const slot = this.epuloSlots[i];
            if (slot.defeated) continue;                 // ☠️ mati permanen → tak pernah spawn lagi
            anyNotDefeated = true;                       // masih ada Epulo yang "berhak" hidup
            if (slot.sprite) continue;                   // sedang ada di layar
            if (now < slot.nextSpawnTime) continue;      // jeda respawn (habis losos) belum tiba
            this.spawnEpuloBoss(i);                      // isi slot i
        }

        // 🏁 Kedua slot sudah defeated → tidak ada lagi yang bisa spawn → fase selesai.
        if (!anyNotDefeated) {
            this.epuloWaveComplete = true;
            console.log('🦈 BOSS FIGHT SELESAI: kedua Epulo dikalahkan → kembali main seperti biasa.');
        }
    }

    // 🦈 Spawn Epulo ke SLOT tertentu dari sisi ACAK (0=kiri,1=kanan,2=atas,3=bawah).
    //    Start off-screen (margin 500), target off-screen sisi seberang (crossing
    //    lurus). Rotation = atan2(arah gerak) → trail selalu di belakang badan.
    //    slotIndex disimpan ke sprite agar onComplete (losos) tahu slot mana di-reset,
    //    DAN agar class bisa memasang aura pembeda (slot 1 = ungu di belakang).
    spawnEpuloBoss(slotIndex) {
        const slot = this.epuloSlots[slotIndex];
        if (!slot || slot.sprite || slot.defeated) return;

        const W = this.cameras.main.width;
        const H = this.cameras.main.height;
        const margin = 500; // cukup jauh agar badan scale 0.7 benar2 off-screen saat masuk

        const side = Phaser.Math.Between(0, 3);
        let sx, sy, tx, ty;

        if (side === 0) {            // KIRI → kanan (horizontal)
            sy = Phaser.Math.Between(100, H - 100);
            sx = -margin; tx = W + margin; ty = sy;
        } else if (side === 1) {     // KANAN → kiri (horizontal)
            sy = Phaser.Math.Between(100, H - 100);
            sx = W + margin; tx = -margin; ty = sy;
        } else if (side === 2) {     // ATAS → bawah (vertikal)
            sx = Phaser.Math.Between(100, W - 100);
            sy = -margin; ty = H + margin; tx = sx;
        } else {                     // BAWAH → atas (vertikal)
            sx = Phaser.Math.Between(100, W - 100);
            sy = H + margin; ty = -margin; tx = sx;
        }

        const angle = Math.atan2(ty - sy, tx - sx);
        slot.sprite = new EpuloBoss(this, sx, sy, tx, ty, angle, slotIndex);
    }

    // 🦈 Dipanggil class EpuloBoss SAAT LOSOS (tween onComplete = keluar layar, BUKAN
    //    kematian). Reset sprite slot + jadwalkan respawn sisi acak baru. Slot TIDAK
    //    ditandai defeated (karena lolos ≠ dikalahkan) → masih berhak spawn lagi.
    //    Kematian ditangani terpisah di checkEpuloBulletCollision (defeated=true, no respawn).
    handleEpuloExit(slotIndex) {
        const slot = this.epuloSlots[slotIndex];
        if (!slot) return;
        slot.sprite = null;
        slot.nextSpawnTime = this.time.now + this.epuloRespawnCooldown;
    }

    // 🦈 HELPER HITBOX ELLIPTICAL ROTASI-SADAR (dipakai KEDUA arah damage).
    //    Transform vektor (px,py)-epulo ke frame lokal Epulo (rotate -rotation),
    //    lalu uji persamaan elips (lx/rx)^2 + (ly/ry)^2 <= 1.
    //    rx = setengah PANJANG badan (displayWidth/2 * WidthMul), ry = setengah TEBAL
    //    (displayHeight/2 * HeightMul). Karena tekstur spindle horizontal & rotation
    //    = arah gerak, sumbu panjang otomatis mengikuti badan (horizontal/vertikal/diagonal).
    epuloEllipseHit(e, px, py) {
        const dx = px - e.x;
        const dy = py - e.y;
        const cos = Math.cos(-e.rotation);
        const sin = Math.sin(-e.rotation);
        const lx = dx * cos - dy * sin;   // koordinat lokal sepanjang badan
        const ly = dx * sin + dy * cos;   // koordinat lokal tegak lurus badan
        const rx = (e.displayWidth / 2) * this.epuloHitWidthMul;
        const ry = (e.displayHeight / 2) * this.epuloHitHeightMul;
        if (rx <= 0 || ry <= 0) return false;
        return (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry) <= 1;
    }

    // 💥 (a) DAMAGE KE PLAYER: kontak badan Epulo = -1 HP LANGSUNG, TEMBUS TAMENG
    //    (identitas Epulo "force field percuma"). Cooldown global 500ms + blink merah.
    //    Badan TIDAK hilang saat menyentuh player (terus jadi ancaman). 1 hit/frame.
    checkEpuloPlayerCollision() {
        if (this.isGameOver || this.isPaused) return;
        if (!this.player || !this.player.active) return;

        const now = this.time.now;
        if (now - this.lastEpuloHitTime < this.epuloHitCooldown) return;

        for (let i = 0; i < this.epuloSlots.length; i++) {
            const e = this.epuloSlots[i].sprite;
            if (!e || !e.active) continue;

            if (this.epuloEllipseHit(e, this.player.x, this.player.y)) {
                // TEMBUS TAMENG: langsung potong HP player (abaikan shieldLevel)
                this.playerHP = Math.max(0, this.playerHP - this.epuloHitDamage);
                this.updateHUD();

                this.player.setTint(0xff0000);
                this.time.delayedCall(200, () => {
                    if (this.player && this.player.active) this.player.clearTint();
                });

                this.lastEpuloHitTime = now;

                if (this.playerHP <= 0) {
                    this.showContinueScreen();
                }
                break; // 1 kontak per frame (cooldown handle sisanya)
            }
        }
    }

    // 🔫 (b) DAMAGE KE EPULO: peluru player kena badan = -1 HP Epulo + flash MERAH 120ms.
    //    HP 7/instance (TES). Saat hp<=0 → destroy + slot.defeated=TRUE (PERMANEN,
    //    TIDAK dijadwalkan respawn — beda dgn losos/keluar-layar). Fase selesai saat
    //    kedua slot defeated (dicek updateEpuloSpawn).
    //    🛡️ SNAPSHOT array peluru SEBELUM destroy (hindari mutate-while-iterate Group
    //       Phaser → sumber crash "Cannot read properties of null (reading 'cut')").
    //    🎨 Sprite SELALU tekstur asli → flash pakai tint multiply seragam (setTint
    //       merah → clearTint). Pembeda slot 1 = aura ungu di belakang (bukan tint badan).
    checkEpuloBulletCollision() {
        if (this.isGameOver || this.isPaused) return;

        // Copy reference peluru ke array biasa; destroy tidak merusak iterasi.
        const bullets = this.projectiles.getChildren().slice();

        for (let i = 0; i < this.epuloSlots.length; i++) {
            const e = this.epuloSlots[i].sprite;
            if (!e || !e.active) continue;

            for (let b = 0; b < bullets.length; b++) {
                const bullet = bullets[b];
                if (!bullet || !bullet.active) continue;

                if (this.epuloEllipseHit(e, bullet.x, bullet.y)) {
                    bullet.destroy();

                    e.hp--;

                    // 💥 flash MERAH tiap kena (tint multiply; sprite tetap asli)
                    e.setTint(0xff0000);
                    this.time.delayedCall(120, () => {
                        if (e && e.active) e.clearTint();
                    });

                    if (e.hp <= 0) {
                        // ☠️ MATI KENA TEMBAKAN → PERMANEN. Kill tween dulu agar onComplete
                        //    (losos) TIDAK terpicu → handleEpuloExit TIDAK dipanggil → tak respawn.
                        this.tweens.killTweensOf(e);
                        e.destroy();                       // override destroy() ikut buang aura
                        const slot = this.epuloSlots[i];
                        slot.sprite = null;
                        slot.defeated = true;   // 🚫 tak pernah spawn lagi
                        console.log(`🦈 Epulo (slot ${i}) DEFEATED permanen (tidak respawn).`);
                        break; // e sudah mati → stop cek peluru lain untuk slot ini
                    }
                }
            }
        }
    }

    // 👁️ Per-frame maintenance visual Epulo: SELALU sync aura slot 1 ke posisi sprite
    //    (rotasi konstan krn crossing lurus → cuma x,y), lalu JIKA epuloShowHitbox=true
    //    gambar outline elips ungu muda SEMI-TRANSPARAN (alpha 0.35) sebagai debug hitbox.
    //    Debug off → aura tetap sinkron (pembeda warna tak bergantung debug).
    drawEpuloHitbox() {
        if (!this.epuloHitboxGfx) return;

        const show = this.epuloShowHitbox;
        this.epuloHitboxGfx.clear();
        if (show) this.epuloHitboxGfx.lineStyle(2, 0xff66ff, 0.35); // ungu muda SEMI-TRANSPARAN

        for (let i = 0; i < this.epuloSlots.length; i++) {
            const e = this.epuloSlots[i].sprite;
            if (!e || !e.active) continue;

            // 🎨 sync aura pembeda (slot 1) ke badan — rotasi sudah konstan di ctor.
            if (e.aura) { e.aura.x = e.x; e.aura.y = e.y; }

            if (!show) continue;

            const rx = (e.displayWidth / 2) * this.epuloHitWidthMul;
            const ry = (e.displayHeight / 2) * this.epuloHitHeightMul;
            const cos = Math.cos(e.rotation);
            const sin = Math.sin(e.rotation);

            this.epuloHitboxGfx.beginPath();
            const SEG = 32;
            for (let a = 0; a <= SEG; a++) {
                const t = (a / SEG) * Math.PI * 2;
                const ex = Math.cos(t) * rx;
                const ey = Math.sin(t) * ry;
                // rotate lokal → dunia (searah rotation Epulo)
                const wx = e.x + ex * cos - ey * sin;
                const wy = e.y + ex * sin + ey * cos;
                if (a === 0) this.epuloHitboxGfx.moveTo(wx, wy);
                else this.epuloHitboxGfx.lineTo(wx, wy);
            }
            this.epuloHitboxGfx.strokePath();
        }
    }

    spawnDNA() {
        if (this.isPaused || this.isGameOver) return;

        const width = this.cameras.main.width;
        const x = Phaser.Math.Between(50, width - 50);

        const dna = this.dnaItems.create(x, -50, 'dnaCoin');
        dna.setScale(0.15);
        dna.setDepth(4);
        dna.setVelocity(0, Phaser.Math.Between(100, 180));
        dna.checkWorldBounds = true;
        dna.outOfBoundsKill = true;
    }

    collectDNA(player, dna) {
        if (this.isGameOver || !dna.active) return;
        dna.destroy();
        this.dna += 10;

        // 🗂️ DIARSIPKAN — trigger DNA Mimivirus
        // if (!this.bossSpawned && this.dna >= 100) {
        //     this.spawnMimivirusBoss();
        // }

        if (this.dna >= this.nextShieldMilestone && this.shieldLevel < 4) {
            this.shieldLevel++;
            if (this.shieldLevel === 4) {
                this.shield4HP = 2;
            }
            if (this.shieldLevel === 3) {
                this.nextShieldMilestone = 100;
            } else {
                this.nextShieldMilestone += 20;
            }
            this.activateShield();
        }

        this.updateHUD();
    }

    activateShield() {
        if (!this.shieldGraphics) {
            this.shieldGraphics = this.add.graphics().setDepth(6);
        }
        this.updateShieldVisuals();
    }

    updateShieldVisuals() {
        if (this.shieldLevel === 0 || !this.shieldGraphics || !this.player) {
            if (this.shieldGraphics) this.shieldGraphics.clear();
            return;
        }

        this.shieldGraphics.clear();
        this.shieldGraphics.x = this.player.x;
        this.shieldGraphics.y = this.player.y;

        this.shieldGraphics.fillStyle(0x00ffff, 0.15);
        this.shieldGraphics.fillCircle(0, 0, 55);
        this.shieldGraphics.lineStyle(3, 0x00ffff, 0.8);
        this.shieldGraphics.strokeCircle(0, 0, 55);

        if (this.shieldLevel >= 2) {
            this.shieldGraphics.fillStyle(0xffffaa, 0.15);
            this.shieldGraphics.fillCircle(0, 0, 75);
            this.shieldGraphics.lineStyle(3, 0xffff00, 0.8);
            this.shieldGraphics.strokeCircle(0, 0, 75);
        }

        if (this.shieldLevel >= 3) {
            this.shieldGraphics.fillStyle(0x00ff00, 0.15);
            this.shieldGraphics.fillCircle(0, 0, 95);
            this.shieldGraphics.lineStyle(3, 0x00ff00, 0.9);
            this.shieldGraphics.strokeCircle(0, 0, 95);
        }

        if (this.shieldLevel >= 4) {
            const fillAlpha = this.shield4HP === 2 ? 0.2 : 0.08;
            const lineAlpha = this.shield4HP === 2 ? 1.0 : 0.5;
            this.shieldGraphics.fillStyle(0xcc00ff, fillAlpha);
            this.shieldGraphics.fillCircle(0, 0, 115);
            this.shieldGraphics.lineStyle(4, 0xff00ff, lineAlpha);
            this.shieldGraphics.strokeCircle(0, 0, 115);
        }

        this.shieldGraphics.rotation += 0.03;
    }

    breakShieldLayer() {
        if (this.shieldLevel === 4) {
            this.shield4HP--;
            if (this.shield4HP <= 0) {
                this.shieldLevel = 3;
                this.shield4HP = 0;
            }
        } else {
            this.shieldLevel--;
        }
        this.updateShieldVisuals();
    }

    shoot() {
        const bullet = this.projectiles.create(this.player.x, this.player.y - 30, 'bulletYellowGreen');
        bullet.setDepth(4);
        bullet.setVelocityY(-500);
        this.time.delayedCall(3000, () => { if (bullet.active) bullet.destroy(); });
    }

    shootDual() {
        const speed = 500;
        const angleLeft = -Math.PI / 2 - 0.61;
        const angleRight = -Math.PI / 2 + 0.61;

        const b1 = this.projectiles.create(this.player.x, this.player.y - 20, 'bulletCyanBlue');
        b1.setDepth(4);
        b1.setVelocity(Math.cos(angleLeft) * speed, Math.sin(angleLeft) * speed);

        const b2 = this.projectiles.create(this.player.x, this.player.y - 20, 'bulletCyanBlue');
        b2.setDepth(4);
        b2.setVelocity(Math.cos(angleRight) * speed, Math.sin(angleRight) * speed);

        this.time.delayedCall(3000, () => { if (b1.active) b1.destroy(); });
        this.time.delayedCall(3000, () => { if (b2.active) b2.destroy(); });
    }

    shootAdvanced() {
        const speed = 500;
        const angleLeft = -Math.PI / 2 - 0.61;
        const angleRight = -Math.PI / 2 + 0.61;

        const b1 = this.projectiles.create(this.player.x, this.player.y - 20, 'bulletCyanBlue');
        b1.setDepth(4);
        b1.setVelocity(Math.cos(angleLeft) * speed, Math.sin(angleLeft) * speed);

        const b2 = this.projectiles.create(this.player.x, this.player.y - 20, 'bulletCyanBlue');
        b2.setDepth(4);
        b2.setVelocity(Math.cos(angleRight) * speed, Math.sin(angleRight) * speed);

        this.time.delayedCall(3000, () => { if (b1.active) b1.destroy(); });
        this.time.delayedCall(3000, () => { if (b2.active) b2.destroy(); });
    }

    shootQuad() {
        const speed = 500;
        const angles = [
            -Math.PI / 2 - 0.9,
            -Math.PI / 2 - 0.3,
            -Math.PI / 2 + 0.3,
            -Math.PI / 2 + 0.9
        ];

        angles.forEach(angle => {
            const b = this.projectiles.create(this.player.x, this.player.y - 20, 'bulletCyanBlue');
            b.setDepth(4);
            b.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
            this.time.delayedCall(3000, () => { if (b.active) b.destroy(); });
        });
    }

    shootPenta() {
        const bullet = this.projectiles.create(this.player.x, this.player.y - 30, 'bulletYellowGreen');
        bullet.setDepth(4);
        bullet.setVelocityY(-500);
        this.time.delayedCall(3000, () => { if (bullet.active) bullet.destroy(); });
    }

    shootSixth() {
        const bullet = this.projectiles.create(this.player.x, this.player.y + 30, 'bulletYellowGreen');
        bullet.setDepth(4);
        bullet.setVelocityY(500);
        this.time.delayedCall(3000, () => { if (bullet.active) bullet.destroy(); });
    }

    hitObstacleWithBullet(bullet, obstacle) {
        if (!bullet.active || !obstacle.active) return;

        bullet.destroy();

        if (obstacle.shieldHP > 0) {
            obstacle.shieldHP--;
            this.drawEnemyShield(obstacle);

            obstacle.setTint(0xffffff);
            this.time.delayedCall(100, () => {
                if (obstacle.active) obstacle.clearTint();
            });

            return;
        }

        obstacle.destroy();

        this.bacteriaKillCount++;
        this.updateHUD();

        // ==========================================
        // 🗂️ DIARSIPKAN — Trigger spawn Mimivirus (Boss 1)
        // ==========================================
        // if (!this.bossSpawned && this.bacteriaKillCount >= this.bossKillThreshold) {
        //     this.spawnMimivirusBoss();
        // }
        // ==========================================

        // ==========================================
        // 🗂️ DIARSIPKAN — Trigger spawn Thiomargarita (Boss 2)
        // ==========================================
        // if (!this.boss2Spawned && this.bacteriaKillCount >= this.boss2KillThreshold) {
        //     this.spawnThiomargaritaBoss();
        // }
        // ==========================================

        // ==========================================
        // 🗂️ DIARSIPKAN — Trigger spawn Pandoravirus (Boss 3)
        // ==========================================
        // if (!this.boss3Spawned && this.bacteriaKillCount >= this.boss3KillThreshold) {
        //     this.spawnPandoravirusBoss();
        // }
        // ==========================================

        // 🦈 CATATAN: Epulo TIDAK ditrigger di sini — spawn-nya wave-based di
        //    updateEpuloSpawn() (gate awal 2 kill + 2 slot independent). Matinya
        //    Epulo (permanen) ditangani checkEpuloBulletCollision() di update(),
        //    BUKAN di event kill bakteri. Kill bakteri hanya membuka GATE awal wave.

        this.killsInCurrentTier++;
        if (this.shootTierIndex < this.shootTiers.length - 1) {
            if (this.killsInCurrentTier >= this.killsNeededForNextTier[this.shootTierIndex]) {
                this.shootTierIndex++;
                this.shootInterval = this.shootTiers[this.shootTierIndex];
                this.killsInCurrentTier = 0;
            }
        }
    }

    hitObstacle(player, obstacle) {
        if (this.isGameOver || this.isPaused || !obstacle.active) return;

        if (this.shieldLevel > 0) {
            this.breakShieldLayer();
            obstacle.destroy();
            return;
        }

        this.playerHP = Math.max(0, this.playerHP - 1);
        obstacle.destroy();
        this.updateHUD();

        player.setTint(0xff0000);
        this.time.delayedCall(200, () => {
            if (player.active) player.clearTint();
        });

        if (this.playerHP <= 0) {
            this.showContinueScreen();
        }
    }

    showContinueScreen() {
        this.isGameOver = true;
        this.physics.pause();
        this.tweens.pauseAll(); // ✅ FIX: bekukan patrol boss di belakang menu game over
        this.spawnEvent.paused = true;
        this.dnaSpawnEvent.paused = true;
        this.timerEvent.paused = true;

        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.gameOverMenu = this.add.container(0, 0).setDepth(600);

        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.75);
        overlay.setInteractive();
        this.gameOverMenu.add(overlay);

        const cardRock = this.add.image(width / 2, height / 2, "cardRock");
        cardRock.setDisplaySize(860, 420);
        this.gameOverMenu.add(cardRock);

        const title = this.add.text(width / 2, height / 2 - 100, getLang('dodgerGameOver'), {
            font: "bold 48px Arial",
            fill: "#ff0000",
            stroke: "#000000",
            strokeThickness: 6
        }).setOrigin(0.5);
        this.gameOverMenu.add(title);

        const stats = this.add.text(width / 2, height / 2 - 40,
            `${this.lblTime}: ${this.survivalTime}s   |   DNA: ${this.dna}   |   Kills: ${this.bacteriaKillCount}`, {
            font: "bold 26px Arial",
            fill: "#ffffff",
            stroke: "#000000",
            strokeThickness: 4
        }).setOrigin(0.5);
        this.gameOverMenu.add(stats);

        const resumeBtn = this.add.image(width / 2, height / 2 + 40, "resume-btn");
        resumeBtn.setDisplaySize(280, 80);
        resumeBtn.setInteractive({ useHandCursor: true });
        resumeBtn.on("pointerover", () => resumeBtn.setDisplaySize(300, 86));
        resumeBtn.on("pointerout", () => resumeBtn.setDisplaySize(280, 80));
        resumeBtn.on("pointerdown", () => this.doContinue());
        this.gameOverMenu.add(resumeBtn);

        const exitBtn = this.add.image(width / 2, height / 2 + 130, "exit-btn");
        exitBtn.setDisplaySize(280, 80);
        exitBtn.setInteractive({ useHandCursor: true });
        exitBtn.on("pointerover", () => exitBtn.setDisplaySize(300, 86));
        exitBtn.on("pointerout", () => exitBtn.setDisplaySize(280, 80));
        exitBtn.on("pointerdown", () => {
            this.resetKillCount();
            this.scene.start("MenuScene");
        });
        this.gameOverMenu.add(exitBtn);

        const hint = this.add.text(width / 2, height / 2 + 190, this.lblQuitHint, {
            font: "16px Arial",
            fill: "#aaaaaa",
            stroke: "#000000",
            strokeThickness: 2
        }).setOrigin(0.5);
        this.gameOverMenu.add(hint);
    }

    doContinue() {
        this.shieldLevel = 0;
        this.shield4HP = 0;
        if (this.shieldGraphics) {
            this.shieldGraphics.destroy();
            this.shieldGraphics = null;
        }

        this.shootTierIndex = 0;
        this.shootInterval = 1000;
        this.killsInCurrentTier = 0;

        this.lastDualShotTime = 0;
        this.lastAdvancedShotTime = 0;
        this.lastQuadShotTime = 0;
        this.lastPentaShotTime = 0;
        this.lastSixthShotTime = 0;

        // 🗂️ DIARSIPKAN — reset Mimivirus (Boss 1)
        this.bossSpawned = false;
        this.bossEnrageTriggered = false;

        if (this.boss) {
            this.tweens.killTweensOf(this.boss);
            this.boss.destroy();
            this.boss = null;
        }

        this.virusDuplicates.forEach(dup => {
            if (dup && dup.active) dup.destroy();
        });
        this.virusDuplicates = [];
        this.lastVirusSpawnTime = 0;

        // 🗂️ DIARSIPKAN — reset Thiomargarita (Boss 2)
        this.boss2Spawned = false;

        if (this.boss2) {
            this.tweens.killTweensOf(this.boss2);
            this.boss2.destroy();
            this.boss2 = null;
        }

        // 🟣 reset cincin sulfur + state machine + peluru shotgun (Boss 2)
        this.sulfurOrbs.forEach(o => {
            if (o && o.sprite && o.sprite.active) o.sprite.destroy();
        });
        this.sulfurOrbs = [];
        this.shotgunPellets.forEach(p => {
            if (p && p.active) p.destroy();
        });
        this.shotgunPellets = [];
        this.sulfurPhase = 'spawning';
        this.sulfurPhaseTimer = 0;
        this.lastSulfurSpawnTime = 0;
        this.sulfurOrbGlobalAngle = 0;
        this.sulfurCluster = [];

        this.shotgunShotsFired = 0;

        this.boss2PhaseIndex = 0;
        this.boss2ScaleMultiplier = 1;
        this.sulfurOrbRadius = this.boss2GrowthPhases[0].orbRadius;

        this.lastSulfurHitTime = 0;

        // 🗂️ DIARSIPKAN — reset Pandoravirus (Boss 3)
        this.boss3Spawned = false;

        if (this.boss3) {
            this.tweens.killTweensOf(this.boss3);
            this.boss3.clearTint();
            this.boss3.destroy();
            this.boss3 = null;
        }

        this.pandoraPellets.forEach(p => {
            if (p && p.active) p.destroy();
        });
        this.pandoraPellets = [];
        this.pandoraState = 'idle';
        this.pandoraStateTimer = 0;
        this.pandoraRotAngle = 0;
        this.pandoraTelegrafOn = false;
        this.lastMainBurstTime = 0;
        this.lastSideLeftTime = 0;
        this.lastSideRightTime = 0;
        this.lastPandoraHitTime = 0;

        // 📊 reset fase boss 3 ke fase 1 + override parameter balik ke fase 1
        this.boss3PhaseIndex = 0;
        this.pandoraTrackSpeed = this.boss3Phases[0].trackSpeed;
        this.sideLeftInterval = this.boss3Phases[0].sideLeftInterval;
        this.sideRightInterval = this.boss3Phases[0].sideRightInterval;

        // 🦈 reset Epulo WAVE (Boss 4) — kosongkan SEMUA slot, hapus flag defeated,
        //    buka kembali wave (epuloWaveComplete=false) + stagger ulang (slot 0
        //    langsung, slot 1 +cooldown) supaya konsisten dgn init(). HP 7 bawaan
        //    tiap instance baru → tak perlu reset HP terpisah. Aura slot 1 ikut
        //    dibuang oleh override destroy() saat slot.sprite.destroy() dipanggil.
        for (let i = 0; i < this.epuloSlots.length; i++) {
            const slot = this.epuloSlots[i];
            if (slot.sprite) {
                this.tweens.killTweensOf(slot.sprite);
                slot.sprite.destroy();
                slot.sprite = null;
            }
            slot.defeated = false;                              // 🔄 wave baru: berhak spawn lagi
            slot.nextSpawnTime = (i === 0) ? 0 : this.epuloRespawnCooldown;
        }
        this.epuloWaveComplete = false;                         // 🔄 fase boss boleh dimulai ulang
        this.lastEpuloHitTime = 0;                             // reset cooldown damage player↔Epulo

        this.playerHP = this.maxHP;
        this.isGameOver = false;

        if (this.gameOverMenu) {
            this.gameOverMenu.destroy();
            this.gameOverMenu = null;
        }

        this.physics.resume();
        this.tweens.resumeAll(); // ✅ FIX: lanjutkan kembali sistem tween setelah game over
        this.spawnEvent.paused = false;
        this.dnaSpawnEvent.paused = false;
        this.timerEvent.paused = false;

        this.updateHUD();
    }

    resetKillCount() {
        this.bacteriaKillCount = 0;
        this.updateHUD();
    }

    createPauseButton() {
        const width = this.cameras.main.width;
        this.pauseBtn = this.add.image(width - 60, 60, "pause-btn");
        this.pauseBtn.setScale(0.5);
        this.pauseBtn.setDepth(100);
        this.pauseBtn.setInteractive({ useHandCursor: true });
        this.pauseBtn.on("pointerover", () => this.pauseBtn.setScale(0.6));
        this.pauseBtn.on("pointerout", () => this.pauseBtn.setScale(0.5));
        this.pauseBtn.on("pointerdown", () => this.togglePause());
    }

    createPauseMenu() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.pauseMenu = this.add.container(0, 0).setDepth(500).setVisible(false);

        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.75);
        overlay.setInteractive();
        this.pauseMenu.add(overlay);

        const cardRock = this.add.image(width / 2, height / 2, "cardRock");
        cardRock.setDisplaySize(520, 400);
        this.pauseMenu.add(cardRock);

        this.resumeBtn = this.add.image(width / 2, height / 2 - 50, "resume-btn");
        this.resumeBtn.setDisplaySize(280, 80);
        this.resumeBtn.setInteractive({ useHandCursor: true });
        this.resumeBtn.on("pointerover", () => this.resumeBtn.setDisplaySize(300, 86));
        this.resumeBtn.on("pointerout", () => this.resumeBtn.setDisplaySize(280, 80));
        this.resumeBtn.on("pointerdown", () => this.togglePause());
        this.pauseMenu.add(this.resumeBtn);

        this.exitBtn = this.add.image(width / 2, height / 2 + 60, "exit-btn");
        this.exitBtn.setDisplaySize(280, 80);
        this.exitBtn.setInteractive({ useHandCursor: true });
        this.exitBtn.on("pointerover", () => this.exitBtn.setDisplaySize(300, 86));
        this.exitBtn.on("pointerout", () => this.exitBtn.setDisplaySize(280, 80));
        this.exitBtn.on("pointerdown", () => {
            this.resetKillCount();
            this.scene.start("MenuScene");
        });
        this.pauseMenu.add(this.exitBtn);
    }

    togglePause() {
        if (this.isGameOver) return;
        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            this.physics.pause();
            this.tweens.pauseAll(); // ✅ FIX: bekukan patrol boss (tween) saat pause
            this.spawnEvent.paused = true;
            this.dnaSpawnEvent.paused = true;
            this.timerEvent.paused = true;
            this.pauseMenu.setVisible(true);
            this.pauseBtn.setVisible(false);
        } else {
            this.physics.resume();
            this.tweens.resumeAll(); // ✅ FIX: lanjutkan patrol boss (tween) saat resume
            this.spawnEvent.paused = false;
            this.dnaSpawnEvent.paused = false;
            this.timerEvent.paused = false;
            this.pauseMenu.setVisible(false);
            this.pauseBtn.setVisible(true);
        }
    }

    createFullscreenButton(width, height) {
        if (!fullscreenManager.supportsFullscreen) return;

        const btnX = width - 180;
        const btnY = 60;

        this.fullscreenBtn = this.add.text(btnX, btnY, '⛶', {
            font: 'bold 28px Arial',
            fill: '#00ff00',
            stroke: '#00cc00',
            strokeThickness: 3,
            backgroundColor: '#001a00',
            padding: { x: 12, y: 8 }
        });
        this.fullscreenBtn.setOrigin(0.5);
        this.fullscreenBtn.setDepth(1000);
        this.fullscreenBtn.setInteractive({ useHandCursor: true });

        this.fullscreenBtn.on('pointerover', () => {
            this.fullscreenBtn.setStyle({ fill: '#aaffaa', backgroundColor: '#003300' });
        });
        this.fullscreenBtn.on('pointerout', () => {
            this.fullscreenBtn.setStyle({ fill: '#00ff00', backgroundColor: '#001a00' });
        });

        this.fullscreenBtn.on('pointerdown', () => {
            fullscreenManager.toggleFullscreen();
        });

        this.updateFullscreenButtonIcon();

        window.addEventListener('fullscreenchange', () => this.updateFullscreenButtonIcon());
        window.addEventListener('webkitfullscreenchange', () => this.updateFullscreenButtonIcon());
    }

    updateFullscreenButtonIcon() {
        if (!this.fullscreenBtn) return;
        const isFullscreen = fullscreenManager.getStatus();

        if (isFullscreen) {
            this.fullscreenBtn.setText('✕');
            this.fullscreenBtn.setStyle({
                fill: '#ff4444',
                stroke: '#cc0000',
                backgroundColor: '#330000'
            });
        } else {
            this.fullscreenBtn.setText('⛶');
            this.fullscreenBtn.setStyle({
                fill: '#00ff00',
                stroke: '#00cc00',
                backgroundColor: '#001a00'
            });
        }
    }
}

// =================================================================
// 🗂️ BOSS FIGHT — CLASS MIMIVIRUS (DIARSIPKAN sebagai template Boss 1)
// =================================================================
class MimivirusBoss extends Phaser.GameObjects.Image {
    constructor(scene, startX, startY, targetX, targetY) {
        super(scene, startX, startY, 'bossMimivirus');
        scene.add.existing(this);

        this.targetX = targetX;
        this.targetY = targetY;
        this.arrived = false;

        this.hp = 50;
        this.maxHp = 50;

        this.patrolSpeed = 260;
        this.patrolMinX = 120;
        this.patrolMinY = 90;
        this.patrolMaxY = 340;

        this.setScale(0.4);
        this.setDepth(20);

        scene.tweens.add({
            targets: this,
            y: this.targetY,
            x: this.targetX,
            duration: 1500,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                this.arrived = true;
                console.log('👹 BOSS FIGHT: Mimivirus arrived → mulai patrol');
                this.patrolMove();
            }
        });

        console.log('👹 BOSS FIGHT: Mimivirus spawned!');
    }

    patrolMove() {
        if (!this.active) return;

        const camW = this.scene.cameras.main.width;
        const camH = this.scene.cameras.main.height;

        const minX = this.patrolMinX;
        const maxX = camW - this.patrolMinX;
        const minY = this.patrolMinY;
        const maxY = Math.min(this.patrolMaxY, camH * 0.45);

        const nextX = Phaser.Math.Between(minX, maxX);
        const nextY = Phaser.Math.Between(minY, maxY);

        const dx = nextX - this.x;
        const dy = nextY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const duration = Math.max(400, (dist / this.patrolSpeed) * 1000);

        this.scene.tweens.add({
            targets: this,
            x: nextX,
            y: nextY,
            duration: duration,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                if (this.active) this.patrolMove();
            }
        });
    }
}
// =================================================================

// =================================================================
// 🗂️ BOSS FIGHT — CLASS VIRUS DUPLICATE (IDLE → DASH · 3 HP)
// =================================================================
class VirusDuplicate extends Phaser.GameObjects.Image {
    constructor(scene, x, y) {
        super(scene, x, y, 'bossMimivirus');
        scene.add.existing(this);

        this.hp = 3;
        this.maxHp = 3;

        this.state = 'idle';
        this.idleDuration = 2000;
        this.dashSpeed = 500;

        this.setScale(0.2);
        this.setDepth(15);
        this.refreshTint();

        this.setAlpha(0);
        scene.tweens.add({
            targets: this,
            alpha: 1,
            duration: 300,
            ease: 'Power2'
        });

        this.idleTimer = scene.time.delayedCall(this.idleDuration, () => {
            if (this.active) {
                this.startDash();
            }
        });

        this.lifetimeTimer = scene.time.delayedCall(8000, () => {
            if (this.active) {
                this.destroy();
            }
        });
    }

    refreshTint() {
        if (!this.active) return;

        if (this.hp <= 1) {
            this.setTint(0xff4444);
        } else if (this.state === 'dashing') {
            this.setTint(0xff44ff);
        } else {
            this.setTint(0x8844ff);
        }
    }

    startDash() {
        if (!this.active) return;

        this.state = 'dashing';
        this.refreshTint();

        this.scene.tweens.killTweensOf(this);

        const player = this.scene.player;
        if (!player || !player.active) return;

        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 1) {
            this.destroy();
            return;
        }

        const ndx = dx / dist;
        const ndy = dy / dist;

        const dashDistance = Math.max(1500, dist * 2);
        const targetX = this.x + ndx * dashDistance;
        const targetY = this.y + ndy * dashDistance;

        const duration = (dashDistance / this.dashSpeed) * 1000;

        this.scene.tweens.add({
            targets: this,
            x: targetX,
            y: targetY,
            duration: duration,
            ease: 'Linear',
            onComplete: () => {
                if (this.active) {
                    this.destroy();
                }
            }
        });

        if (this.lifetimeTimer) {
            this.lifetimeTimer.remove();
            this.lifetimeTimer = null;
        }
    }

    destroy() {
        if (this.idleTimer) {
            this.idleTimer.remove();
            this.idleTimer = null;
        }
        if (this.lifetimeTimer) {
            this.lifetimeTimer.remove();
            this.lifetimeTimer = null;
        }
        super.destroy();
    }
}
// =================================================================

// =================================================================
// 🗂️ BOSS FIGHT — CLASS THIOMARGARITA (DIARSIPKAN sebagai template Boss 2)
// =================================================================
class ThiomargaritaBoss extends Phaser.GameObjects.Image {
    constructor(scene, startX, startY, targetX, targetY) {
        super(scene, startX, startY, 'bossThiomargarita');
        scene.add.existing(this);

        this.targetX = targetX;
        this.targetY = targetY;
        this.arrived = false;

        // ❤️ HP BOSS = 120 (butuh 120 tembakan untuk mati)
        this.hp = 120;
        this.maxHp = 120;

        // 🌀 Parameter PATROL (seluruh layar)
        this.patrolSpeed = 200;        // px/detik (lebih lambat dari Mimivirus)
        this.patrolMinX = 100;         // batas kiri
        this.patrolMinY = 100;         // batas atas
        this.patrolMaxX = scene.cameras.main.width - 100;   // batas kanan
        this.patrolMaxY = scene.cameras.main.height - 100;  // batas bawah

        // 📏 SCALE AWAL 0.22 (fase 0 — kempes). Akan membesar via scene.updateBoss2Growth()
        this.setScale(0.22);
        this.setDepth(20);

        // ✅ MOVEMENT VIA TWEEN — turun ke tengah layar, lalu patrol seluruh area
        scene.tweens.add({
            targets: this,
            y: this.targetY,
            x: this.targetX,
            duration: 1500,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                this.arrived = true;
                console.log('🫧 BOSS FIGHT: Thiomargarita arrived → mulai patrol seluruh layar');
                this.patrolMove();
            }
        });

        console.log('🫧 BOSS FIGHT: Thiomargarita spawned!');
    }

    // ==========================================
    // 🌀 PATROL RANDOM (seluruh layar)
    // ==========================================
    patrolMove() {
        if (!this.active) return;

        const nextX = Phaser.Math.Between(this.patrolMinX, this.patrolMaxX);
        const nextY = Phaser.Math.Between(this.patrolMinY, this.patrolMaxY);

        const dx = nextX - this.x;
        const dy = nextY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const duration = Math.max(600, (dist / this.patrolSpeed) * 1000);

        this.scene.tweens.add({
            targets: this,
            x: nextX,
            y: nextY,
            duration: duration,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                if (this.active) this.patrolMove();
            }
        });
    }
}
// =================================================================

// =================================================================
// 🗂️ BOSS FIGHT — CLASS PANDORAVIRUS (DIARSIPKAN sebagai template Boss 3)
// =================================================================
// Boss Pandoravirus (virus raksasa berbentuk tetes air / amphora):
// • Spawn dari atas layar (y = -150), bergerak ke TENGAH layar via TWEEN.
// • 🛑 DIAM TOTAL di tengah — TIDAK patrol, TIDAK ngejar lokasi, TIDAK growth.
//   Yang bergerak hanya ROTASI BADANNYA (dikelola scene.updateBoss3Rotation(),
//   speed di-override per fase oleh scene.updateBoss3Phase()).
// • 📏 Scale 0.45 TETAP (besar & jelas, tapi masih ada ruang dodge).
// • ❤️ HP = 80 (TESTING). 📊 Eskalasi 2 fase: HP ≤ 40 → fase 2 (rotasi & samping
//   lebih cepat, machine gun tetap 0.5s).
// • 💥 EFEK DAMAGE: Setiap kena tembakan, boss berkedip MERAH TERANG
//   (jika sedang telegraf ungu, blink merah lalu ungu kembali).
// • ⚠️ Key texture = 'bossPandoravirus' (WAJIB sama dgn boot-scene.js,
//   file pandoravirus.png 381×578).
// • 📦 Turret (mulut machine gun 0.5s + reload 7s; samping kiri/kanan aimed
//   independen, interval per fase) dikelola oleh scene.updatePandoraFire() +
//   scene.checkPandoraCollision().
// • 🗂️ DIARSIPKAN: class UTUH, trigger spawn + 6 pemanggilan update() DIKOMENTARI.
// =================================================================
class PandoravirusBoss extends Phaser.GameObjects.Image {
    constructor(scene, startX, startY, targetX, targetY) {
        super(scene, startX, startY, 'bossPandoravirus');
        scene.add.existing(this);

        this.targetX = targetX;
        this.targetY = targetY;
        this.arrived = false;

        // ❤️ HP BOSS = 80 (TESTING)
        this.hp = 80;
        this.maxHp = 80;

        // 📏 Scale 0.45 TETAP (tidak growth). Gambar teardrop runcing ke ATAS.
        this.setScale(0.45);
        this.setDepth(20);

        // ✅ MOVEMENT VIA TWEEN — turun ke tengah layar, lalu DIAM (rotasi saja)
        scene.tweens.add({
            targets: this,
            y: this.targetY,
            x: this.targetX,
            duration: 1500,
            ease: 'Sine.easeInOut',
            onComplete: () => {
                this.arrived = true;
                console.log('📦 BOSS FIGHT: Pandoravirus arrived → DIAM di tengah, badan berputar pelan');
            }
        });

        console.log('📦 BOSS FIGHT: Pandoravirus spawned!');
    }
    // CATATAN: TIDAK ada patrolMove() — boss ini DIAM, hanya rotasi badan
    // yang diatur scene.updateBoss3Rotation() (speed per fase, masih telat).
}
// =================================================================

// =================================================================
// 🦈 BOSS 4 — CLASS EPULO (AKTIF: wave 2x, random edge, DAMAGE 2 ARAH, HP 7 TES)
// =================================================================
// Epulopiscium fishelsoni (bakteri raksasa spindle, flagella AMFITRIKOUS 2 kutub):
// • Spawn dari sisi ACAK off-screen (kiri/kanan/atas/bawah) — TIDAK dari atas-tengah
//   seperti Mimivirus/Pandoravirus. Langsung berenang MENYEBERANG LURUS ke sisi
//   seberang (crossing ala Fish Frenzy / hiu), BUKAN parkir.
// • 🧭 Rotation = arah gerak (atan2) → garis "efek kencang" (trail) selalu di
//   BELAKANG badan. Amfitrikous simetris → rotasi 90°/180° tetap terbaca wajar.
// • 📏 Scale 0.7 TETAP (paling besar, sesuai hierarki sains).
// • ❤️ HP = 7 per instance (NILAI TES). 🔫 Kena peluru player = -1 HP + flash MERAH
//   120ms (setTint multiply → clearTint; sprite selalu tekstur asli). MATI → destroy
//   + slot.defeated=true → PERMANEN (tak respawn). Beda dgn LOSOS (keluar layar) yang
//   tetap respawn via handleEpuloExit.
// • 🎨 WARNA PEMBEDA SLOT (tekstur TETAP ASLI di kedua slot — detail hijau utuh):
//     slot 0 (Epulo 1) = hijau polos, this.aura = null.
//     slot 1 (Epulo 2) = hijau + this.aura = image 'epuloAura' (elips ungu) dipasang
//       DI BELAKANG sprite (depth 19, sprite 20), setAlpha 0.35 (transparan),
//       setDisplaySize sedikit lebih besar dari badan → rim ungu mengintip di tepi.
//       Rotasi konstan (= angle) diset sekali di ctor; posisi x,y disync per-frame
//       oleh scene.drawEpuloHitbox(). Aura ikut dibuang via override destroy() di
//       bawah saat mati/losos/continue (anti-yatim).
// • 💥 BADAN = SENJATA: kontak ke player = -1 HP TEMBUS TAMENG (dikelola
//   scene.checkEpuloPlayerCollision(), cooldown 500ms + blink merah). Badan TIDAK
//   hilang saat menyentuh player.
// • 🎯 Hitbox = ELLIPS rotasi-sadar (scene.epuloEllipseHit) mengikuti bentuk spindle;
//   dipakai KEDUA arah. 👁️ Overlay ungu muda SEMI-TRANSPARAN via scene.drawEpuloHitbox()
//   jika scene.epuloShowHitbox=true (tahap tes).
// • ⏸️ Gerak via TWEEN linear → ikut dibekukan pauseAll/resumeAll (konsisten).
// • ⚠️ Key texture = 'epulo' (epulo.png 612×181, boot-scene.js baris 64). Placeholder
//   hijau otomatis jika key belum di-preload (anti-crash).
// • 📦 slotIndex: nomor slot wave. Saat tween selesai (LOSOS/keluar layar) → destroy +
//   scene.handleEpuloExit(slotIndex) (reset slot + jadwalkan respawn acak; TIDAK
//   menyentuh defeated). Kematian TIDAK melewati jalur ini (tween di-kill dulu di
//   scene.checkEpuloBulletCollision). 2 instance hidup bersamaan tanpa saling menimpa.
// =================================================================
class EpuloBoss extends Phaser.GameObjects.Image {
    constructor(scene, startX, startY, targetX, targetY, angle, slotIndex) {
        super(scene, startX, startY, 'epulo');
        scene.add.existing(this);

        this.targetX = targetX;
        this.targetY = targetY;
        this.slotIndex = slotIndex; // 🦈 slot wave yg menaungi instance ini

        // ❤️ HP BOSS = 7 (NILAI TES; mati kena tembakan → defeated permanen)
        this.hp = 7;
        this.maxHp = 7;

        // 📏 Scale 0.7 TETAP (paling besar). Gambar spindle horizontal, trail kiri.
        this.setScale(0.7);
        this.setDepth(20);

        // 🧭 Hadapkan badan ke arah gerak (trail di belakang).
        this.setRotation(angle);

        // 🎨 WARNA PEMBEDA SLOT — tekstur asli TETAP di keduanya; slot 1 dapat AURA
        //    UNGU semi-transparan di BELAKANG sprite (depth 19). Rotasi konstan (=angle)
        //    diset sekali; x,y disync per-frame oleh scene.drawEpuloHitbox().
        if (slotIndex === 1) {
            this.aura = scene.add.image(startX, startY, 'epuloAura')
                .setDepth(19)
                .setRotation(angle)
                .setAlpha(0.35);                       // transparan (1 angka tweak)
            // Sedikit lebih besar dari badan → rim ungu mengintip di tepi spindle+trail.
            this.aura.setDisplaySize(this.displayWidth * 1.12, this.displayHeight * 1.30);
        } else {
            this.aura = null;                           // slot 0 = hijau polos
        }

        // 🌊 Berenang MENYEBERANG LURUS (tween linear) off-screen → off-screen.
        const dx = targetX - startX;
        const dy = targetY - startY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = scene.epuloSpeed || 260;
        const duration = Math.max(300, (dist / speed) * 1000);

        scene.tweens.add({
            targets: this,
            x: targetX,
            y: targetY,
            duration: duration,
            ease: 'Linear',
            onComplete: () => {
                // LOSOS (keluar layar, belum dibunuh) → respawn sisi acak.
                // (Kematian TIDAK sampai sini: tween di-kill di checkEpuloBulletCollision.)
                if (this.active) this.destroy();
                scene.handleEpuloExit(this.slotIndex);
            }
        });

        console.log(`🦈 BOSS 4: Epulo spawned (slot ${slotIndex}, random-edge crossing, HP ${this.hp}${slotIndex === 1 ? ', AURA UNGU' : ''})`);
    }

    // 🦈 Override: buang aura pembeda (slot 1) bersama sprite → anti-yatim saat
    //    mati (checkEpuloBulletCollision), losos (onComplete), atau continue (doContinue).
    destroy() {
        if (this.aura) { this.aura.destroy(); this.aura = null; }
        super.destroy();
    }
    // CATATAN: TIDAK ada patrolMove()/homing di tahap ini — hanya crossing lurus.
    // Mekanik charge/enrage akan ditambahkan NANTI di class ini. Damage 2 arah,
    // hitbox elliptical, & aura pembeda dikelola oleh scene + field instance ini.
}
// =================================================================