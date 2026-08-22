import Colors from "../data/Colors.js";

// ============================================================
// HUD layout constants (local coordinates inside hudRoot, which
// is counter-scaled so 1 local unit == 1 screen pixel, anchored
// to the top-left of the actual viewport).
//
//   ┌────────────────────────────────────┐
//   │  <hero name>              LV 1     │
//   │        HP      [████████████] 100/100
//   │        ENERGY  [████████████] 100/100
//   │        CRYSTALS                3/32│
//   │        CREDITS                   0 │
//   └────────────────────────────────────┘
//   OBJECTIVE — Collect ores and reach the portal
//   ┌────────────────────────────────────┐
//   │  WASD  Move  •  SPACE  Jump  •  J  Attack
//   │  SHIFT  Sprint  •  Double-tap A/D  Dash  •  ESC  Pause
//   └────────────────────────────────────┘
// ============================================================

const PANEL_X = 20;
const PANEL_Y = 20;
const PANEL_W = 460;
const PANEL_H = 192;

const PAD = 20;
const L = PANEL_X + PAD;            // content left
const R = PANEL_X + PANEL_W - PAD;  // content right

const LABEL_RIGHT = 112;            // labels right-align here
const BAR_LEFT = 124;               // bars start here
const BAR_RIGHT = R - 88;           // bars end here
const BAR_W = BAR_RIGHT - BAR_LEFT;

const TITLE_Y = 34;
const HP_Y = 84;
const ENERGY_Y = 116;
const CRYSTALS_Y = 152;
const CREDITS_Y = 178;
const COOLDOWN_Y = 200;

const CONTROLS_TOP = PANEL_Y + PANEL_H + 28;

const C = {
    text: "#FFFFFF",
    sub: "#B8C4D8",
    gold: "#FFD93D",
    cyan: "#00F5FF",
    green: "#32FF7E"
};

export default class HUD {

    constructor(scene, player) {

        this.scene = scene;
        this.player = player;

        this.credits = 0;
        this.crystals = 0;
        this.totalCrystals = (this.scene.worldBuilder && this.scene.worldBuilder.collectiblesTotal) || 0;

        this.create();

    }

    create() {

        // =====================================
        // Main panel
        // =====================================

        this.panel = this.scene.add.rectangle(
            PANEL_X + PANEL_W / 2,
            PANEL_Y + PANEL_H / 2,
            PANEL_W,
            PANEL_H,
            Colors.background.panel,
            0.88
        ).setStrokeStyle(2, Colors.primary).setScrollFactor(0).setDepth(100);

        // =====================================
        // Title + Level
        // =====================================

        this.heroName = this.scene.add.text(
            L,
            TITLE_Y,
            (this.player && this.player.heroName) || "ECLIPSE SENTINEL",
            {
                fontFamily: "Orbitron",
                fontSize: "22px",
                color: C.text
            }
        ).setOrigin(0, 0).setScrollFactor(0).setDepth(100);

        if (this.player && this.player.heroColor) {
            this.heroName.setColor("#" + this.player.heroColor.toString(16).padStart(6, "0"));
        }

        this.levelText = this.scene.add.text(
            R,
            TITLE_Y + 4,
            "LV 1",
            {
                fontFamily: "Orbitron",
                fontSize: "18px",
                color: C.gold
            }
        ).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

        // =====================================
        // HP row
        // =====================================

        this.healthLabel = this.scene.add.text(
            LABEL_RIGHT,
            HP_Y,
            "HP",
            {
                fontFamily: "Orbitron",
                fontSize: "14px",
                color: C.sub
            }
        ).setOrigin(1, 0.5).setScrollFactor(0).setDepth(100);

        this.healthBG = this.scene.add.image(BAR_LEFT + BAR_W / 2, HP_Y, "gandalf_hp_bar_frame")
            .setDisplaySize(BAR_W, 24)
            .setScrollFactor(0)
            .setDepth(100);

        this.healthBar = this.scene.add.image(BAR_LEFT, HP_Y, "gandalf_hp_bar_fill")
            .setOrigin(0, 0.5)
            .setDisplaySize(BAR_W, 18)
            .setScrollFactor(0)
            .setDepth(101);

        this.hpText = this.scene.add.text(
            R,
            HP_Y,
            "100/100",
            {
                fontFamily: "Orbitron",
                fontSize: "15px",
                color: C.text,
                stroke: "#000000",
                strokeThickness: 3
            }
        ).setOrigin(1, 0.5).setScrollFactor(0).setDepth(101);

        // =====================================
        // Energy row
        // =====================================

        this.energyLabel = this.scene.add.text(
            LABEL_RIGHT,
            ENERGY_Y,
            "ENERGY",
            {
                fontFamily: "Orbitron",
                fontSize: "14px",
                color: C.sub
            }
        ).setOrigin(1, 0.5).setScrollFactor(0).setDepth(100);

        this.energyBG = this.scene.add.image(BAR_LEFT + BAR_W / 2, ENERGY_Y, "gandalf_hp_bar_frame")
            .setDisplaySize(BAR_W, 24)
            .setScrollFactor(0)
            .setDepth(100);

        this.energyBar = this.scene.add.image(BAR_LEFT, ENERGY_Y, "gandalf_energy_bar_fill")
            .setOrigin(0, 0.5)
            .setDisplaySize(BAR_W, 18)
            .setScrollFactor(0)
            .setDepth(101);

        this.energyText = this.scene.add.text(
            R,
            ENERGY_Y,
            "100/100",
            {
                fontFamily: "Orbitron",
                fontSize: "15px",
                color: C.text,
                stroke: "#000000",
                strokeThickness: 3
            }
        ).setOrigin(1, 0.5).setScrollFactor(0).setDepth(101);

        // =====================================
        // Crystals row
        // =====================================

        this.crystalsLabel = this.scene.add.text(
            L,
            CRYSTALS_Y,
            "CRYSTALS",
            {
                fontFamily: "Orbitron",
                fontSize: "12px",
                color: C.sub
            }
        ).setOrigin(0, 0).setScrollFactor(0).setDepth(100);

        this.crystalText = this.scene.add.text(
            R,
            CRYSTALS_Y,
            "0/" + this.totalCrystals,
            {
                fontFamily: "Orbitron",
                fontSize: "16px",
                color: C.cyan
            }
        ).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

        // =====================================
        // Credits row
        // =====================================

        this.creditsLabel = this.scene.add.text(
            L,
            CREDITS_Y,
            "CREDITS",
            {
                fontFamily: "Orbitron",
                fontSize: "12px",
                color: C.sub
            }
        ).setOrigin(0, 0).setScrollFactor(0).setDepth(100);

        this.creditText = this.scene.add.text(
            R,
            CREDITS_Y,
            "0",
            {
                fontFamily: "Orbitron",
                fontSize: "16px",
                color: C.gold
            }
        ).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

        // =====================================
        // Attack cooldown bar (thin line, panel bottom)
        // =====================================

        this.attackCooldownBar = this.scene.add.rectangle(
            BAR_LEFT + BAR_W / 2,
            COOLDOWN_Y,
            BAR_W,
            6,
            Colors.primary
        ).setOrigin(0.5).setScale(0, 1).setScrollFactor(0).setDepth(101);

        // =====================================
        // Objective text (below the main panel)
        // =====================================

        this.objectiveDefault = "OBJECTIVE  —  Collect ores and reach the portal";

        this.objectiveText = this.scene.add.text(
            PANEL_X,
            PANEL_Y + PANEL_H + 6,
            this.objectiveDefault,
            {
                fontFamily: "Orbitron",
                fontSize: "15px",
                color: C.text
            }
        ).setOrigin(0, 0).setScrollFactor(0).setDepth(100);

        // =====================================
        // Controls panel (separate panel BELOW the HUD)
        // =====================================

        const controls = [
            {
                text: "WASD  Move    •    SPACE  Jump    •    J  Attack",
                y: CONTROLS_TOP + 12,
                size: "14px"
            },
            {
                text: "SHIFT  Sprint    •    Double-tap A/D  Dash    •    ESC  Pause",
                y: CONTROLS_TOP + 34,
                size: "14px"
            }
        ];

        this.controlsTexts = controls.map((line, i) =>
            this.scene.add.text(
                PANEL_X + 18,
                line.y,
                line.text,
                {
                    fontFamily: "Orbitron",
                    fontSize: line.size,
                    color: i === 0 ? C.text : C.sub
                }
            ).setOrigin(0, 0).setScrollFactor(0).setDepth(101)
        );

        const controlsW = Math.max(...this.controlsTexts.map(t => t.width)) + 36;
        const controlsH = 56;

        this.controlsPanel = this.scene.add.rectangle(
            PANEL_X + controlsW / 2,
            CONTROLS_TOP + controlsH / 2,
            controlsW,
            controlsH,
            Colors.background.panel,
            0.88
        ).setStrokeStyle(1, Colors.primary, 0.55).setScrollFactor(0).setDepth(100);

        // =====================================
        // Damage Flash (full-screen red vignette)
        // =====================================

        if (!this.scene.textures.exists("avaloria_hud_hurt")) {
            const t = this.scene.textures.createCanvas("avaloria_hud_hurt", 1920, 1080);
            const ctx = t.getContext();
            const grad = ctx.createRadialGradient(960, 540, 260, 960, 540, 1080);
            grad.addColorStop(0, "rgba(255,30,40,0)");
            grad.addColorStop(0.62, "rgba(255,30,40,0)");
            grad.addColorStop(1, "rgba(255,20,30,0.55)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 1920, 1080);
            t.refresh();
        }

        this.damageFlash = this.scene.add.image(960, 540, "avaloria_hud_hurt")
            .setScrollFactor(0)
            .setDepth(1001)
            .setAlpha(0);

        // Every HUD element, collected so the scene can wrap them all in a
        // single screen-space container that counter-scales the camera zoom.
        this.elements = [
            this.panel,
            this.heroName,
            this.levelText,
            this.healthLabel,
            this.healthBG,
            this.healthBar,
            this.hpText,
            this.energyLabel,
            this.energyBG,
            this.energyBar,
            this.energyText,
            this.crystalsLabel,
            this.crystalText,
            this.creditsLabel,
            this.creditText,
            this.attackCooldownBar,
            this.objectiveText,
            this.controlsPanel,
            ...this.controlsTexts,
            this.damageFlash
        ];

    }

    // Full-screen red vignette pulse when the hero takes damage
    flashDamage() {
        this.scene.tweens.killTweensOf(this.damageFlash);
        this.damageFlash.setAlpha(0.85);
        this.scene.tweens.add({
            targets: this.damageFlash,
            alpha: 0,
            duration: 350,
            ease: "Quad.Out"
        });
    }

    // Brief scale + color pulse for a counter when its value changes
    pulseText(text, tint) {

        text.setTint(tint || 0xffffff);

        this.scene.tweens.killTweensOf(text);

        text.setScale(1.25);

        this.scene.tweens.add({
            targets: text,
            scale: 1,
            duration: 200,
            ease: "Back.Out",
            onComplete: () => text.clearTint()
        });
    }

    addCredits(amount) {

        this.credits += amount;
        this.creditText.setText(String(this.credits));
        this.pulseText(this.creditText, 0xffd93d);
    }

    addCrystal(amount) {

        this.crystals += amount;
        this.crystalText.setText(String(this.crystals));
        this.pulseText(this.crystalText, 0x00f5ff);
    }

    update() {

        if (!this.player) return;

        const hp = this.player.health / this.player.maxHealth;
        this.healthBar.setDisplaySize(Math.max(0, BAR_W * hp), 18);

        const energy = this.player.energy / this.player.maxEnergy;
        this.energyBar.setDisplaySize(Math.max(0, BAR_W * energy), 18);

        this.hpText.setText(Math.ceil(this.player.health) + "/" + this.player.maxHealth);
        this.energyText.setText(Math.ceil(this.player.energy) + "/" + this.player.maxEnergy);

        this.levelText.setText("LV " + this.player.level);

        if (this._lastCrystals !== this.crystals) {
            this._lastCrystals = this.crystals;
            this.crystalText.setText(this.crystals + "/" + this.totalCrystals);
            this.pulseText(this.crystalText, 0x00f5ff);
        }

        if (this._lastCredits !== this.credits) {
            this._lastCredits = this.credits;
            this.creditText.setText(String(this.credits));
            this.pulseText(this.creditText, 0xffd93d);
        }
    }

    // Fill the attack cooldown bar over the given duration
    showAttackCooldown(duration) {

        this.scene.tweens.killTweensOf(this.attackCooldownBar);

        this.attackCooldownBar.setAlpha(1);
        this.attackCooldownBar.setScale(0, 1);

        this.scene.tweens.add({
            targets: this.attackCooldownBar,
            scaleX: 1,
            duration: duration,
            ease: "Linear",
            onComplete: () => {
                this.scene.tweens.add({
                    targets: this.attackCooldownBar,
                    alpha: 0,
                    duration: 120
                });
            }
        });
    }

}
