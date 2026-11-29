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
 *  🔫 PROGRESI TEMBAKAN PLAYER (5 SISTEM)
 *  DNA  80            →  Tembakan 1 : 1 peluru lurus ke atas (tier: 1.0s → 0.5s → 0.3s)
 *  DNA 250 + 25 kill  →  Tembakan 2 : 2 peluru diagonal / 2.5s
 *  DNA 250 + 35 kill  →  Tembakan 3 : 2 peluru diagonal / 1.5s
 *  DNA 250 + 60 kill  →  Tembakan 4 : 4 peluru fan-spread / 1.0s
 *  DNA 250 + 90 kill  →  Tembakan 5 : 1 peluru kuning lurus / 0.5s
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
 *  🫧 BOSS 2 — THIOMARGARITA (AKTIF: Trigger 2 Kill untuk testing)
 *  • Muncul saat player membunuh 2 musuh bakteri (testing mode).
 *  • Spawn dari atas layar (y = -150), BERGERAK TURUN via TWEEN ke tengah layar.
 *  • 🌀 PATROL: boss bergerak acak di SELURUH LAYAR (lebih luas dari Mimivirus).
 *    Zona: X [100, width-100], Y [100, height-100].
 *  • 📈 GROWTH BERDASARKAN HP (sesuai lore "vacuole mengembang"):
 *      HP 120–71 → scale 0.22 (kempes) + cincin 90px + shotgun 1×
 *      HP 70–36  → scale 0.40 (= Mimivirus) + cincin 150px + shotgun 2× (jeda 2s)
 *      HP ≤ 35   → scale 0.55 (> Mimivirus) + cincin 210px + shotgun 3× (jeda 2s)
 *    • Transisi di-tween 0.6 detik (mulus, tidak teleport).
 *    • Jumlah orb tetap 10, tapi lingkaran cincin ikut membesar.
 *    • Gerombolan gather & titik tembak shotgun ikut skala (multiplier).
 *  • 🟣 SULFUR RING — STATE MACHINE (DAMAGE AKTIF):
 *      1. SPAWNING : tiap 1 detik keluar 1 orb ungu (orbit CW) sampai 10 orb.
 *      2. ORBIT    : 5 detik cincin berputar CW mengelilingi boss.
 *      3. GATHER   : 0.6 detik orb berkumpul jadi 1 gerombolan (di bawah boss).
 *      4. HOLD     : 2 detik gerombolan diam (tetap MENGIKUTI boss patrol).
 *      5. SHOTGUN  : boss tembak 25 peluru ungu MENYEBAR (±35°) ke arah player,
 *                    JARAK 780px. Orb hilang setelah tembak.
 *                    📈 BURST sesuai fase: 1× / 2× / 3× (jeda antar burst 2 detik).
 *      6. COOLDOWN : 1 detik → ulang ke SPAWNING.
 *    💥 DAMAGE RULE:
 *      • Orb cincin & peluru shotgun MENGENA player = -1 tameng (jika ada),
 *        atau -1 HP player (jika tameng habis).
 *      • Peluru ungu HANCUR setelah mengenai player (1x damage per peluru).
 *      • Cooldown 500ms antar hit (cegah peluru slow nge-damage spam).
 *    🔧 FIX BUG: posisi orb disimpan sebagai OFFSET RELATIF boss (ox,oy) →
 *       gerombolan & cincin selalu ikut patrol (tidak tertinggal di titik mati).
 *  • 📉 FASE BOSS AKTIF: Saat boss aktif (Mimivirus ATAU Thiomargarita),
 *    spawn bakteri biasa DITURUNKAN DRASTIS (hanya ~15% peluang spawn)
 *    → arena jadi fokus boss fight.
 *  • ❤️ Boss punya 120 HP → butuh 120 tembakan untuk mati.
 *  • 💥 EFEK DAMAGE: Setiap kali kena tembakan, boss berkedip MERAH TERANG.
 *  • 🔄 Musuh & DNA TETAP spawn normal selama boss fight.
 *  • ⚠️ Key texture = 'bossThiomargarita' (WAJIB sama dgn boot-scene.js).
 *
 *  📏 HIERARKI UKURAN BOSS (mengikuti sains dunia nyata):
 *    Mimivirus        → 0.4  (paling kecil) — DIARSIPKAN
 *    Thiomargarita    → 0.22 → 0.40 → 0.55 (Boss 2 — GROWTH sesuai HP)
 *    Pandoravirus     → 1.0  (Boss 3 — akan dibuat)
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
        // 🫧 BOSS 2 — THIOMARGARITA (AKTIF)
        // ==========================================
        this.boss2KillThreshold = 2;       // ✅ AKTIF: Boss 2 muncul setelah 2 kill
        this.boss2Spawned = false;
        this.boss2 = null;

        // ==========================================
        // 📈 BOSS 2 — GROWTH BERDASARKAN HP
        //    HP 120–71 → fase 0 (scale 0.22, cincin 90px, shotgun 1×)
        //    HP 70–36  → fase 1 (scale 0.40 = Mimivirus, cincin 150px, shotgun 2×)
        //    HP ≤ 35   → fase 2 (scale 0.55 > Mimivirus, cincin 210px, shotgun 3×)
        // ==========================================
        this.boss2GrowthPhases = [
            { scale: 0.22, orbRadius: 90,  shotgunBursts: 1 },   // fase 0
            { scale: 0.40, orbRadius: 150, shotgunBursts: 2 },   // fase 1
            { scale: 0.55, orbRadius: 210, shotgunBursts: 3 }    // fase 2
        ];
        this.boss2PhaseIndex = 0;             // fase aktif saat ini
        this.boss2ScaleMultiplier = 1;        // currentScale / 0.22 (untuk cluster & shotgun)

        // ==========================================
        // 🟣 SULFUR RING — STATE MACHINE (DAMAGE AKTIF)
        //    • Tiap 1 detik keluar 1 orb ungu dari boss (orbit CW ikut patrol).
        //    • 10 orb → cincin berputar 5 detik → gerombolan (ikut boss) →
        //      tahan 2 detik → shotgun 25 peluru (menyebar ±35°, jarak 780px).
        //      📈 Jumlah burst shotgun ikut fase growth (1× / 2× / 3×, jeda 2 detik).
        //    • 💥 DAMAGE: orb cincin & peluru shotgun MENGENA player = -1 tameng
        //      (jika ada), atau -1 HP player (jika tameng habis).
        //    • Peluru ungu HANCUR setelah mengenai player (1x damage per peluru).
        //    • ⏱️ Cooldown 500ms antar hit (cegah peluru slow nge-damage spam).
        //    • 🔧 Posisi orb disimpan sebagai OFFSET RELATIF boss (ox,oy) →
        //      cincin & gerombolan SELALU ikut patrol boss (fix bug tertinggal).
        // ==========================================
        this.sulfurOrbs = [];              // { sprite, offset, ox, oy }
        this.lastSulfurSpawnTime = 0;
        this.sulfurSpawnInterval = 1000;   // 1 detik per orb (SPAWNING)
        this.maxSulfurOrbs = 10;           // target 10 orb
        this.sulfurOrbRadius = 90;         // jarak orbit dari pusat boss (px) — ikut growth
        this.sulfurOrbGlobalAngle = 0;     // sudut rotasi cincin (rad)
        this.sulfurOrbSpinSpeed = (Math.PI * 2) / 5000; // 1 putaran / 5 detik (CW)

        // State machine
        this.sulfurPhase = 'spawning';     // spawning|orbit|gather|hold|shotgun|cooldown
        this.sulfurPhaseTimer = 0;         // ms di state ini
        this.sulfurPhaseDurations = {
            orbit: 5000,    // 5 detik orbit
            gather: 600,    // 0.6 detik berkumpul
            hold: 2000,     // 2 detik tahan
            shotgun: 300,   // 0.3 detik animasi tembak (per burst)
            cooldown: 1000  // 1 detik jeda
        };
        this.sulfurCluster = [];           // offset target gerombolan (relatif boss)
        this.shotgunPellets = [];          // peluru shotgun aktif (DAMAGE AKTIF)

        // Konfigurasi shotgun
        this.shotgunPelletCount = 25;      // jumlah peluru
        this.shotgunSpreadDeg = 35;        // spread ±35° (menyebar, tidak terlalu lebar)
        this.shotgunDistance = 780;        // JARAK tembak (px)
        this.shotgunSpeed = 320;           // px/detik

        // 🔫 MULTI-BURST SHOTGUN (BARU — sesuai fase growth)
        //    fase 0 → 1× | fase 1 → 2× | fase 2 → 3×, jeda antar burst 2 detik.
        this.shotgunBurstInterval = 2000;  // ms jeda antar burst
        this.shotgunShotsFired = 0;        // burst yang sudah ditembak di fase shotgun ini

        // ⏱️ Cooldown damage peluru ungu (cegah spam dari peluru slow)
        this.lastSulfurHitTime = 0;
        this.sulfurHitCooldown = 500;      // ms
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

        // 🟣 Texture orb sulfur UNGU TERANG
        const sulfurGraphics = this.add.graphics();
        sulfurGraphics.lineStyle(3, 0xff88ff, 1);   // outline ungu muda terang
        sulfurGraphics.fillStyle(0xff44ff, 1);       // isi ungu terang
        sulfurGraphics.fillCircle(11, 11, 11);
        sulfurGraphics.strokeCircle(11, 11, 11);
        sulfurGraphics.generateTexture('sulfurOrb', 22, 22);
        sulfurGraphics.destroy();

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

        // ==========================================
        // ✅ 5. SISTEM PENEMBAKAN (5 TIPE)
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
        // 🫧 BOSS 2 — THIOMARGARITA (AKTIF)
        // ==========================================
        this.checkBoss2Collision();
        this.updateBoss2Growth();   // 📈 growth berdasarkan HP
        this.updateSulfurOrbit();   // 🟣 state machine: spawning→orbit→gather→hold→shotgun
        this.cleanupShotgunPellets(); // 🟣 buang peluru shotgun yang keluar layar
        this.checkSulfurCollision();  // 💥 cek tabrakan peluru ungu vs player

        // Difficulty scaling
        this.difficultyTimer++;
        if (this.difficultyTimer % 600 === 0) {
            this.spawnEvent.delay = Math.max(300, this.spawnEvent.delay - 100);
        }
    }

    spawnObstacle() {
        if (this.isPaused || this.isGameOver) return;

        // 📉 FASE BOSS AKTIF: Spawn bakteri biasa DITURUNKAN DRASTIS
        //    Berlaku untuk SEMUA boss aktif (Mimivirus ATAU Thiomargarita).
        //    Hanya ~15% peluang spawn saat boss aktif → arena fokus boss fight.
        const bossActive = (this.boss && this.boss.active) || (this.boss2 && this.boss2.active);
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
    // 🫧 BOSS 2 — THIOMARGARITA (AKTIF)
    // ==========================================
    spawnThiomargaritaBoss() {
        if (this.boss2Spawned) return;
        this.boss2Spawned = true;

        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.boss2 = new ThiomargaritaBoss(this, width / 2, -150, width / 2, height / 2);
    }

    // 🫧 BOSS 2 — CEK PELURU MENGENA BOSS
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

    // ==========================================
    // 💥 CEK TABRAKAN PELURU UNGU vs PLAYER (DAMAGE AKTIF)
    //    Berlaku untuk:
    //      • Orb cincin sulfur (fase orbit/gather/hold)
    //      • Peluru shotgun (fase setelah tembak)
    //    Aturan:
    //      • Jika player punya tameng → tameng -1 lapis
    //      • Jika tameng habis → player HP -1
    //      • Peluru ungu HANCUR setelah mengenai player (1x damage)
    //      • Cooldown 500ms antar hit (cegah spam dari peluru slow)
    // ==========================================
    checkSulfurCollision() {
        if (this.isGameOver || this.isPaused) return;
        if (!this.boss2 || !this.boss2.active) return;

        // Cooldown check
        const now = this.time.now;
        if (now - this.lastSulfurHitTime < this.sulfurHitCooldown) return;

        const playerRadius = (this.player.displayWidth / 2);
        const pelletRadius = 11 * 0.7 + 4; // ~12px (scale 0.7 + margin)
        let hit = false;

        // 1) Cek orb cincin sulfur (masih mengorbit/gerombolan)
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
                break; // 1 hit per frame (cooldown handle sisanya)
            }
        }

        if (hit) return;

        // 2) Cek peluru shotgun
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

    // 💥 Helper: apply damage dari peluru ungu (shield dulu, lalu HP)
    applySulfurDamage() {
        if (this.shieldLevel > 0) {
            this.breakShieldLayer();
        } else {
            this.playerHP = Math.max(0, this.playerHP - 1);
            this.updateHUD();

            // Efek visual: player berkedip merah
            this.player.setTint(0xff0000);
            this.time.delayedCall(200, () => {
                if (this.player.active) this.player.clearTint();
            });

            if (this.playerHP <= 0) {
                this.showContinueScreen();
            }
        }
    }

    // ==========================================
    // 📈 BOSS 2 — GROWTH BERDASARKAN HP
    //    Cek tiap frame: HP boss menentukan fase ukuran.
    //    Saat fase berubah → tween scale boss + tween radius cincin orb
    //    (mulus 0.6 detik). Orb tetap 10, cuma lingkaran yang membesar.
    //    Threshold: HP 120–71 → fase 0 | HP 70–36 → fase 1 | HP ≤35 → fase 2
    // ==========================================
    updateBoss2Growth() {
        if (!this.boss2 || !this.boss2.active) return;

        const hp = this.boss2.hp;
        let targetPhase = 0;
        if (hp <= 35) targetPhase = 2;
        else if (hp <= 70) targetPhase = 1;
        else targetPhase = 0;

        if (targetPhase === this.boss2PhaseIndex) return;

        // Fase berubah → transisi ukuran
        this.boss2PhaseIndex = targetPhase;
        const phase = this.boss2GrowthPhases[targetPhase];

        // 1) Tween ukuran boss
        this.tweens.add({
            targets: this.boss2,
            scaleX: phase.scale,
            scaleY: phase.scale,
            duration: 600,
            ease: 'Sine.easeInOut'
        });

        // 2) Tween radius cincin orb (ikut membesar/mengecil)
        this.tweens.add({
            targets: this,
            sulfurOrbRadius: phase.orbRadius,
            duration: 600,
            ease: 'Sine.easeInOut'
        });

        // 3) Update multiplier untuk cluster & shotgun origin
        this.boss2ScaleMultiplier = phase.scale / this.boss2GrowthPhases[0].scale;

        console.log(`📈 THIOMARGARITA GROWTH → fase ${targetPhase} (scale ${phase.scale}, cincin ${phase.orbRadius}px, shotgun ${phase.shotgunBursts}×, HP ${hp})`);
    }

    // ==========================================
    // 🟣 SULFUR RING — STATE MACHINE
    //    SPAWNING (1 orb/detik, orbit CW) → ORBIT (5s) → GATHER (0.6s)
    //    → HOLD (2s) → SHOTGUN (burst 1×/2×/3× sesuai fase growth, jeda 2s)
    //    → COOLDOWN → ulang.
    //    🔧 Semua posisi orb = boss.x + ox, boss.y + oy (offset relatif) →
    //       cincin & gerombolan SELALU ikut patrol boss (fix bug tertinggal).
    //    📈 Radius cincin ikut growth boss (this.sulfurOrbRadius di-tween).
    // ==========================================
    updateSulfurOrbit() {
        // Bersihkan orb/peluru yatim (boss mati / destroy)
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

        // Hanya aktif setelah boss tiba (selesai tween turun)
        if (!this.boss2.arrived) return;

        const delta = this.game.loop.delta; // ms per frame
        this.sulfurPhaseTimer += delta;
        const phaseDone = this.sulfurPhaseTimer >= (this.sulfurPhaseDurations[this.sulfurPhase] || 0);

        switch (this.sulfurPhase) {

            case 'spawning':
                // 1) Rotasi cincin searah jarum jam
                this.sulfurOrbGlobalAngle += this.sulfurOrbSpinSpeed * delta;

                // 2) Spawn 1 orb tiap 1 detik sampai max 10 (LOGIKA ASLI DIPERTAHANKAN)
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

                // 3) Update posisi tiap orb → orbit CW mengelilingi boss (ikut patrol)
                this.applyOrbitPositions();

                // 4) Setelah 10 orb penuh → masuk fase ORBIT 5 detik
                if (this.sulfurOrbs.length >= this.maxSulfurOrbs) {
                    this.sulfurPhase = 'orbit';
                    this.sulfurPhaseTimer = 0;
                    console.log('🟣 Sulfur ring: ORBIT phase (5 detik)');
                }
                break;

            case 'orbit':
                // Cincin berputar CW selama 5 detik (posisi relatif → ikut patrol)
                this.sulfurOrbGlobalAngle += this.sulfurOrbSpinSpeed * delta;
                this.applyOrbitPositions();

                if (phaseDone) {
                    this.sulfurPhase = 'gather';
                    this.sulfurPhaseTimer = 0;
                    // Bangun target gerombolan (cluster acak kecil DI BAWAH boss, relatif)
                    // 📈 dikali multiplier growth → gerombolan ikut membesar
                    const m = this.boss2ScaleMultiplier;
                    this.sulfurCluster = this.sulfurOrbs.map(() => ({
                        x: Phaser.Math.Between(-28, 28) * m,
                        y: Phaser.Math.Between(35, 75) * m
                    }));
                    console.log('🟣 Sulfur ring: GATHER phase (0.6 detik)');
                }
                break;

            case 'gather':
                // Lerp offset tiap orb menuju cluster target (tetap relatif boss → ikut patrol)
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
                    // Kunci offset = cluster (gerombolan diam tapi ikut boss)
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
                // Gerombolan diam di offset terkunci → posisi = boss + offset (ikut patrol!)
                for (let i = 0; i < this.sulfurOrbs.length; i++) {
                    const o = this.sulfurOrbs[i];
                    if (!o || !o.sprite || !o.sprite.active) continue;
                    o.sprite.x = this.boss2.x + o.ox;
                    o.sprite.y = this.boss2.y + o.oy;
                }

                if (phaseDone) {
                    this.sulfurPhase = 'shotgun';
                    this.sulfurPhaseTimer = 0;
                    this.shotgunShotsFired = 0; // 🔫 reset burst counter
                    const bursts = this.boss2GrowthPhases[this.boss2PhaseIndex].shotgunBursts;
                    console.log(`🟣 Sulfur ring: SHOTGUN phase (${bursts}× burst, jeda ${this.shotgunBurstInterval / 1000}s)`);
                }
                break;

            case 'shotgun':
                // 🔫 MULTI-BURST: fire shotgun sesuai jumlah burst fase growth.
                //    Burst ke-1 di t=0, ke-2 di t=2000ms, ke-3 di t=4000ms.
                //    Aman pause: timer tidak jalan saat pause (update() return early).
                const bursts = this.boss2GrowthPhases[this.boss2PhaseIndex].shotgunBursts;
                const expectedShots = Math.min(
                    bursts,
                    Math.floor(this.sulfurPhaseTimer / this.shotgunBurstInterval) + 1
                );

                while (this.shotgunShotsFired < expectedShots) {
                    this.fireShotgun();
                    this.shotgunShotsFired++;
                }

                // Durasi fase = (burst-1)×interval + animasi tembak terakhir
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
                    // Reset → ulang ke spawning (1 orb/detik lagi)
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

    // Helper: hitung posisi orbit CW (offset relatif → ikut patrol boss)
    // 📈 Radius pakai this.sulfurOrbRadius yang di-tween oleh growth → cincin ikut membesar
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

    // 🟣 SHOTGUN — 25 peluru ungu MENYEBAR (±35°) ke arah player, jarak 780px
    //    📈 Origin tembak ikut skala growth boss
    //    🔫 Dipanggil 1× / 2× / 3× per siklus shotgun tergantung fase growth.
    fireShotgun() {
        if (!this.boss2 || !this.boss2.active) return;

        const player = this.player;
        if (!player || !player.active) return;

        // Arah dasar dari boss ke player
        const dx = player.x - this.boss2.x;
        const dy = player.y - this.boss2.y;
        const baseAngle = Math.atan2(dy, dx);

        const spreadRad = (this.shotgunSpreadDeg * Math.PI) / 180; // ±35°
        const count = this.shotgunPelletCount;
        const distance = this.shotgunDistance; // 780px
        const speed = this.shotgunSpeed;

        // Origin tembak: dari tengah gerombolan (bawah boss) — ikut skala growth
        const originX = this.boss2.x;
        const originY = this.boss2.y + 50 * this.boss2ScaleMultiplier;

        for (let i = 0; i < count; i++) {
            // Jitter acak dalam range spread (akurasi lemah)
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

        // Orb cincin/gerombolan hilang setelah menembak
        this.sulfurOrbs.forEach(o => {
            if (o && o.sprite && o.sprite.active) o.sprite.destroy();
        });
        this.sulfurOrbs = [];

        console.log(`🟣 Shotgun fired! ${count} pellets, spread ±${this.shotgunSpreadDeg}°, jarak ${distance}px`);
    }

    // 🟣 Cleanup peluru shotgun yang keluar layar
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

    // 🫧 BOSS 2 — AKHIR PERTARUNGAN
    endBoss2Fight() {
        if (this.boss2) {
            this.tweens.killTweensOf(this.boss2);
            this.boss2.destroy();
            this.boss2 = null;
        }

        // 🟣 bersihkan cincin sulfur & peluru shotgun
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

        // 🔫 reset burst shotgun
        this.shotgunShotsFired = 0;

        // 📈 reset growth
        this.boss2PhaseIndex = 0;
        this.boss2ScaleMultiplier = 1;
        this.sulfurOrbRadius = this.boss2GrowthPhases[0].orbRadius;

        console.log('🫧 BOSS FIGHT: Thiomargarita defeated!');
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
        // 🫧 BOSS 2 — THIOMARGARITA (AKTIF: 2 KILL untuk testing)
        // ==========================================
        if (!this.boss2Spawned && this.bacteriaKillCount >= this.boss2KillThreshold) {
            this.spawnThiomargaritaBoss();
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

        // 🫧 BOSS 2 — reset Thiomargarita
        this.boss2Spawned = false;

        if (this.boss2) {
            this.tweens.killTweensOf(this.boss2);
            this.boss2.destroy();
            this.boss2 = null;
        }

        // 🟣 reset cincin sulfur + state machine + peluru shotgun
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

        // 🔫 reset burst shotgun
        this.shotgunShotsFired = 0;

        // 📈 reset growth
        this.boss2PhaseIndex = 0;
        this.boss2ScaleMultiplier = 1;
        this.sulfurOrbRadius = this.boss2GrowthPhases[0].orbRadius;

        // ⏱️ reset cooldown sulfur
        this.lastSulfurHitTime = 0;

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
// 🫧 BOSS 2 — CLASS THIOMARGARITA (AKTIF)
// =================================================================
// Boss Thiomargarita (bakteri mutiara putih):
// • Spawn dari atas layar (y = -150), bergerak ke tengah layar via TWEEN.
// • 🌀 PATROL: bergerak acak di SELURUH LAYAR (lebih luas dari Mimivirus).
//   Zona: X [100, width-100], Y [100, height-100].
// • 📈 GROWTH (dikelola scene.updateBoss2Growth()):
//   HP 120–71 → 0.22 + shotgun 1× | HP 70–36 → 0.40 + shotgun 2× | HP ≤35 → 0.55 + shotgun 3×
//   (jeda antar burst shotgun = 2 detik)
// • ❤️ HP = 120 (butuh 120 tembakan untuk mati).
// • 💥 EFEK DAMAGE: Setiap kali kena tembakan, boss berkedip MERAH TERANG.
// • ⚠️ Key texture = 'bossThiomargarita' (WAJIB sama dgn boot-scene.js).
// • 🟣 Cincin sulfur ungu (DAMAGE AKTIF) dikelola oleh scene.updateSulfurOrbit()
//   + scene.checkSulfurCollision().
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