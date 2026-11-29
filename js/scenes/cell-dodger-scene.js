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
 *  📦 BOSS 3 — PANDORAVIRUS (AKTIF: Trigger 2 Kill untuk testing)
 *  • Muncul saat player membunuh 2 musuh bakteri (testing mode).
 *    (Boss 1 & 2 sudah diarsip → di 2 kill hanya Boss 3 yang spawn.)
 *  • Spawn dari atas layar (y = -150), BERGERAK TURUN via TWEEN ke tengah layar.
 *  • 🛑 DIAM TOTAL di tengah (TIDAK patrol, TIDAK ngejar lokasi, TIDAK growth).
 *    Yang bergerak hanya ROTASI BADANNYA.
 *  • 🔄 ROTASI BADAN (inti mekanik — "kapal perang turret"):
 *      Badan berputar PELAN mengikuti player → ujung runcing ("mulut") mengarah
 *      ke player. Karena lambat, player yang gerak bikin mulut KETINGGALAN =
 *      celah hidup. Kecepatan rotasi berubah per FASE HP (lihat 📊 di bawah).
 *  • 🔫 MULUT (depan runcing, ikut rotasi badan) — MACHINE GUN + RELOAD:
 *      • STREAMING : burst 3 barel PARALEL (±18px) tiap 0.5 DETIK (machine gun),
 *                    selama ~3.5 detik (≈7 burst). Peluru ungu bola, 350px/s.
 *      • RELOADING : setelah stream selesai, boss DIAM TIDAK bisa tembak mulut
 *                    selama 7 DETIK (reload). Jendela player balas menyerang.
 *      • Siklus: charging(telegraf 0.5s) → streaming(3.5s) → reloading(7s) → ulang.
 *      • Machine gun interval TETAP 0.5s di semua fase (tidak berubah per fase).
 *  • 🟣 TELEGRAF: SELURUH badan tint UNGU 0.5s SEBELUM stream mulut mulai.
 *  • 🔫 SAMPING KIRI + KANAN (INDEPENDEN dari rotasi badan — "mengejar player"):
 *      • Aim/MENGEJAR player (di-aim ke posisi player saat ditembakkan).
 *      • Origin tetap di sisi kiri/kanan badan (dunia-tetap, boss diam).
 *      • Interval berubah per FASE HP (lihat 📊 di bawah). Jalan terus di semua state.
 *  • 📊 FASE BERDASARKAN HP (threshold HP ≤ 40 → fase 2):
 *      • FASE 1 (HP 80–41): rotasi 0.45 rad/s (~26°/s), kiri 1s, kanan 2s.
 *      • FASE 2 (HP ≤ 40) : rotasi 0.70 rad/s (~40°/s, lebih cepat TAPI masih
 *                           telat mengejar player = celah hidup menyempit),
 *                           kiri 0.5s, kanan 1s. Machine gun tetap 0.5s.
 *      • Transisi instan saat HP menembus threshold (tanpa tween ukuran).
 *  • 💥 DAMAGE RULE (global): peluru ungu MENGENA player = -1 tameng (jika ada),
 *    atau -1 HP player (jika tameng habis). Peluru hancur setelah kena
 *    (1x damage). Cooldown 500ms antar hit (anti-spam).
 *  • 📉 FASE BOSS AKTIF: Saat boss aktif (Mimivirus/Thiomargarita/Pandoravirus),
 *    spawn bakteri biasa DITURUNKAN DRASTIS (~15% peluang).
 *  • ❤️ Boss punya 80 HP (TESTING — cepat tahu benar/tidak).
 *  • 💥 EFEK DAMAGE: Setiap kena tembakan, boss berkedip MERAH TERANG
 *    (jika sedang telegraf ungu, blink merah lalu ungu kembali).
 *  • ⚠️ Key texture = 'bossPandoravirus' (WAJIB sama dgn boot-scene.js,
 *    file pandoravirus.png 381×578).
 *  • 🆚 ORISINALITAS: TIDAK mengulang Boss 1 (minion homing) maupun Boss 2
 *    (shotgun radial + growth + patrol). Boss 3 = diam + rotasi track-lambat
 *    + machine gun mulut 0.5s dengan reload 7s + samping aimed independen +
 *    eskalasi 2 fase HP.
 *
 *  📏 HIERARKI UKURAN BOSS (mengikuti sains dunia nyata):
 *    Mimivirus        → 0.4  (paling kecil) — DIARSIPKAN
 *    Thiomargarita    → 0.22 → 0.40 → 0.55 — DIARSIPKAN
 *    Pandoravirus     → 0.45 (Boss 3 — AKTIF testing, ukuran tetap)
 *    Epulo            → 1.5  (paling besar) — (Boss 4 — akan dibuat)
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
        // 📦 BOSS 3 — PANDORAVIRUS (AKTIF: testing 2 kill)
        //    Diameter tetap 0.45, DIAM di tengah, hanya BADAN berputar PELAN
        //    mengikuti player (rotasi lambat = celah hidup).
        //    MULUT (runcing): MACHINE GUN 3 barel tiap 0.5s saat streaming,
        //      lalu RELOAD 7 detik (diam) → ulang. Telegraf ungu 0.5s sebelum stream.
        //    SAMPING: KIRI aimed, KANAN aimed, INDEPENDEN dari rotasi badan.
        //    📊 ESKALASI 2 FASE HP (threshold HP ≤ 40 → fase 2):
        //      fase 1: rotasi 0.45 rad/s, kiri 1s, kanan 2s.
        //      fase 2: rotasi 0.70 rad/s (lebih cepat tapi masih telat),
        //              kiri 0.5s, kanan 1s. Machine gun tetap 0.5s.
        // ==========================================
        this.boss3KillThreshold = 2;       // ✅ AKTIF: Boss 3 muncul setelah 2 kill
        this.boss3Spawned = false;
        this.boss3 = null;

        this.pandoraPellets = [];          // peluru ungu bola aktif (DAMAGE AKTIF)
        this.pandoraRotAngle = 0;          // rotasi sprite badan (rad). 0 = mulut ke atas
        this.pandoraTrackSpeed = 0.45;     // rad/detik — DI-OVERRIDE per fase (lihat boss3Phases)
        this.pelletSpeed = 350;            // px/detik

        // 🔫 MULUT — machine gun + reload (interval machine gun TETAP 0.5s semua fase)
        this.mainBurstInterval = 500;      // 0.5 DETIK antar burst (machine gun)
        this.mainBurstBarelOffset = 18;    // px jarak antar 3 barel (paralel)
        this.streamDuration = 3500;        // 3.5 DETIK streaming (≈7 burst)
        this.reloadDuration = 7000;        // 7 DETIK reload (mulut diam)

        // 🔫 SAMPING — independen, aimed ke player (interval DI-OVERRIDE per fase)
        this.sideLeftInterval = 1000;      // KIRI — fase 1 default, override per fase
        this.sideRightInterval = 2000;     // KANAN — fase 1 default, override per fase

        // 🟣 Telegraf mulut (ungu 0.5s sebelum stream)
        this.pandoraTelegrafOn = false;
        this.pandoraTelegrafLead = 500;    // ms sebelum stream, badan ungu

        // State machine mulut: idle|charging|streaming|reloading
        this.pandoraState = 'idle';
        this.pandoraStateTimer = 0;
        this.lastMainBurstTime = 0;
        this.lastSideLeftTime = 0;
        this.lastSideRightTime = 0;

        // ⏱️ Cooldown damage peluru ungu boss 3
        this.lastPandoraHitTime = 0;
        this.pandoraHitCooldown = 500;     // ms

        // 📊 BOSS 3 — FASE BERDASARKAN HP (eskalisasi)
        //    Fase 1 (HP 80–41): rotasi 0.45 rad/s, kiri 1s, kanan 2s.
        //    Fase 2 (HP ≤ 40) : rotasi 0.70 rad/s (lebih cepat tapi masih telat),
        //                       kiri 0.5s, kanan 1s. Machine gun tetap 0.5s.
        this.boss3PhaseIndex = 0;          // fase aktif saat ini (0 atau 1)
        this.boss3PhaseThreshold = 40;     // HP ≤ nilai ini → masuk fase 2 (index 1)
        this.boss3Phases = [
            { trackSpeed: 0.45, sideLeftInterval: 1000, sideRightInterval: 2000 },  // fase 1
            { trackSpeed: 0.70, sideLeftInterval: 500,  sideRightInterval: 1000 }   // fase 2
        ];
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
        // 📦 BOSS 3 — PANDORAVIRUS (AKTIF: testing)
        // ==========================================
        this.checkBoss3Collision();        // ❤️ peluru player vs boss (turunkan HP)
        this.updateBoss3Phase();           // 📊 eskalasi fase berdasarkan HP
        this.updateBoss3Rotation();        // 🔄 rotasi badan mengikuti player (speed per fase)
        this.updatePandoraFire();          // 🔫 machine gun mulut 0.5s + reload 7s + samping aimed
        this.cleanupPandoraPellets();      // 📦 buang peluru keluar layar
        this.checkPandoraCollision();      // 💥 tabrakan peluru ungu vs player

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
    // 📦 BOSS 3 — PANDORAVIRUS (AKTIF: testing)
    //    Diameter tetap, DIAM di tengah, hanya BADAN berputar PELAN mengikuti
    //    player. MULUT (runcing): MACHINE GUN 3 barel tiap 0.5s saat streaming,
    //    lalu RELOAD 7 detik (diam). Telegraf ungu 0.5s sebelum stream.
    //    SAMPING: KIRI & KANAN aimed independen. 📊 Eskalasi 2 fase HP.
    // ==========================================

    // 📦 BOSS 3 — SPAWN
    spawnPandoravirusBoss() {
        if (this.boss3Spawned) return;
        this.boss3Spawned = true;

        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.boss3 = new PandoravirusBoss(this, width / 2, -150, width / 2, height / 2);
    }

    // 📦 BOSS 3 — CEK PELURU PLAYER MENGENA BOSS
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
        // 📦 BOSS 3 — PANDORAVIRUS (AKTIF: 2 KILL untuk testing)
        // ==========================================
        if (!this.boss3Spawned && this.bacteriaKillCount >= this.boss3KillThreshold) {
            this.spawnPandoravirusBoss();
        }
        // ==========================================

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

        // 📦 reset Pandoravirus (Boss 3)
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
// 📦 BOSS 3 — CLASS PANDORAVIRUS (AKTIF: testing)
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