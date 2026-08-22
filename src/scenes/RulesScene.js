import Phaser from "phaser";
import Button from "../ui/Button.js";

// ============================================================
// RulesScene — "HOW TO PLAY"
//
// A polished cyberpunk help screen. Follows the same visual
// language as the other menu scenes: dark background, animated
// stars, neon panels, Orbitron/Oxanium typography and a single
// Button-based navigation element.
//
// Layout is computed from the live viewport size so nothing can
// drift off-screen, regardless of the Scale.FIT resolution.
// ============================================================

const CYAN = 0x00F5FF;
const PINK = 0xFF4D9D;
const PURPLE = 0x8A2EFF;
const GREEN = 0x32FF7E;

// Key sizes
const KEY_W = 62;
const KEY_H = 62;
const KEY_GAP = 12;

// Panel geometry (centers + dims), all derived from the viewport
const TITLE_Y = 110;
const SUBTITLE_Y = 185;

const CONTROLS = { x: 470, y: 565, w: 780, h: 640 };
const OBJECTIVE = { x: 1330, y: 405, w: 680, h: 320 };
const TIPS = { x: 1330, y: 725, w: 680, h: 320 };

const BACK_Y = 970;

const ROW_KEYS_X = 130;
const ROW_ACTION_X = 480;

const TEXT = {
    white: "#FFFFFF",
    sub: "#B8C4D8",
    body: "#D7E0EE"
};

export default class RulesScene extends Phaser.Scene {

    constructor() {
        super("RulesScene");
    }

    create() {

        const { width, height } = this.scale;

        this._leaving = false;

        this.cameras.main.setBackgroundColor("#05070D");

        this._addGrid(width, height);
        this._addStars(width, height);
        this._addParticles(width, height);

        this._addTitleGlow(width);

        // =====================================
        // Title + Subtitle
        // =====================================

        const title = this.add.text(
            width / 2,
            TITLE_Y,
            "HOW TO PLAY",
            {
                fontFamily: "Orbitron",
                fontSize: "64px",
                color: "#00F5FF",
                stroke: "#5B2EFF",
                strokeThickness: 6
            }
        ).setOrigin(0.5);

        title.setAlpha(0);
        title.setScale(0.85);

        this.tweens.add({
            targets: title,
            alpha: 1,
            scale: 1,
            duration: 700,
            ease: "Back.Out"
        });

        const subtitle = this.add.text(
            width / 2,
            SUBTITLE_Y,
            "Master the controls. Survive the Eclipse.",
            {
                fontFamily: "Oxanium",
                fontSize: "24px",
                color: "#B8C4D8",
                letterSpacing: 2
            }
        ).setOrigin(0.5);

        subtitle.setAlpha(0);

        this.tweens.add({
            targets: subtitle,
            alpha: 1,
            duration: 700,
            delay: 250
        });

        // =====================================
        // CONTROLS panel
        // =====================================

        const ctl = this._addPanel(
            CONTROLS.x,
            CONTROLS.y,
            CONTROLS.w,
            CONTROLS.h,
            "CONTROLS",
            CYAN,
            400
        );

        const rows = [
            {
                keys: [
                    { label: "W" },
                    { label: "A" },
                    { label: "S" },
                    { label: "D" }
                ],
                action: "MOVE"
            },
            {
                keys: [
                    { label: "SHIFT", w: 150, fontSize: 20 }
                ],
                action: "SPRINT"
            },
            {
                keys: [
                    { label: "SPACE", w: 210, fontSize: 20 }
                ],
                action: "JUMP"
            },
            {
                keys: [
                    { label: "J" }
                ],
                action: "ATTACK"
            },
            {
                keys: [
                    { label: "A" },
                    { label: "A" },
                    { label: "D" },
                    { label: "D" }
                ],
                action: "DASH",
                hint: "double-tap A or D"
            },
            {
                keys: [
                    { label: "ESC", w: 110, fontSize: 20 }
                ],
                action: "PAUSE"
            }
        ];

        rows.forEach((row, index) => {

            const rowContainer = this._addControlRow(
                ROW_KEYS_X,
                ctl.top + 105 + index * 82,
                row
            );

            rowContainer.setAlpha(0);

            this.tweens.add({
                targets: rowContainer,
                alpha: 1,
                duration: 400,
                delay: 520 + index * 90,
                ease: "Power2"
            });
        });

        // =====================================
        // OBJECTIVE panel
        // =====================================

        const obj = this._addPanel(
            OBJECTIVE.x,
            OBJECTIVE.y,
            OBJECTIVE.w,
            OBJECTIVE.h,
            "OBJECTIVE",
            PURPLE,
            450
        );

        const objectives = [
            "Explore Verdant Vale",
            "Collect the scattered ores",
            "Defeat or avoid enemies",
            "Manage your health and energy",
            "Recover all ores to unlock the portal",
            "Reach the portal to secure the realm"
        ];

        objectives.forEach((text, index) => {

            const bullet = this._addBullet(
                obj.left + 36,
                obj.top + 100 + index * 38,
                text,
                PURPLE
            );

            bullet.setAlpha(0);

            this.tweens.add({
                targets: bullet,
                alpha: 1,
                duration: 350,
                delay: 600 + index * 70,
                ease: "Power2"
            });
        });

        // =====================================
        // TIPS panel
        // =====================================

        const tip = this._addPanel(
            TIPS.x,
            TIPS.y,
            TIPS.w,
            TIPS.h,
            "TIPS",
            GREEN,
            500
        );

        const tips = [
            "Watch your HP — damage can end the run",
            "Hold SHIFT to sprint away from danger",
            "Double-tap A or D to dash (brief invincibility)",
            "Attacks cost energy, which regenerates over time",
            "Collect all ores before heading for the portal",
            "Use J to fight back when enemies get too close"
        ];

        tips.forEach((text, index) => {

            const bullet = this._addBullet(
                tip.left + 36,
                tip.top + 95 + index * 36,
                text,
                GREEN
            );

            bullet.setAlpha(0);

            this.tweens.add({
                targets: bullet,
                alpha: 1,
                duration: 350,
                delay: 700 + index * 70,
                ease: "Power2"
            });
        });

        // =====================================
        // BACK button
        // =====================================

        const back = new Button(
            this,
            width / 2,
            BACK_Y,
            "BACK",
            () => this.goBack(),
            { width: 240, height: 64, fontSize: 26, sound: false }
        );

        back.setAlpha(0);
        back.setDepth(5);

        this.tweens.add({
            targets: back,
            alpha: 1,
            duration: 500,
            delay: 850
        });

        // =====================================
        // ESC also returns to the menu
        // =====================================

        this._escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this._escKey.on("down", this.goBack, this);

        this.cameras.main.fadeIn(500);
    }

    // Guarded, idempotent transition back to the main menu.
    goBack() {

        if (this._leaving) return;
        this._leaving = true;

        this.cameras.main.fadeOut(300);

        this.time.delayedCall(300, () => {
            this.scene.start("MainMenuScene");
        });
    }

    // Clean up scene-scoped listeners so nothing survives shutdown.
    shutdown() {

        if (this._escKey) {
            this._escKey.removeListener("down", this.goBack, this);
            this._escKey = null;
        }
    }

    // =====================================
    // Background helpers
    // =====================================

    _addGrid(width, height) {

        const g = this.add.graphics().setDepth(0);

        g.lineStyle(1, CYAN, 0.045);

        for (let x = 0; x <= width; x += 160) {
            g.lineBetween(x, 0, x, height);
        }

        for (let y = 0; y <= height; y += 120) {
            g.lineBetween(0, y, width, y);
        }
    }

    _addStars(width, height) {

        for (let i = 0; i < 110; i++) {

            const star = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.FloatBetween(0.5, 1.6),
                0xffffff,
                Phaser.Math.FloatBetween(0.15, 0.7)
            );

            this.tweens.add({
                targets: star,
                alpha: Phaser.Math.FloatBetween(0.15, 0.7),
                duration: Phaser.Math.Between(1200, 2800),
                repeat: -1,
                yoyo: true
            });
        }
    }

    _addParticles(width, height) {

        const tints = [CYAN, PINK, PURPLE];

        for (let i = 0; i < 16; i++) {

            const p = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.FloatBetween(1.5, 3),
                Phaser.Utils.Array.GetRandom(tints),
                Phaser.Math.FloatBetween(0.2, 0.5)
            );

            this.tweens.add({
                targets: p,
                y: p.y - 90,
                alpha: 0,
                duration: Phaser.Math.Between(2200, 4200),
                repeat: -1,
                yoyo: true,
                ease: "Sine.easeInOut"
            });
        }
    }

    _addTitleGlow(width) {

        const glow = this.add.circle(width / 2, TITLE_Y, 180, CYAN, 0.06);

        this.tweens.add({
            targets: glow,
            alpha: 0.16,
            scale: 1.2,
            duration: 2600,
            repeat: -1,
            yoyo: true,
            ease: "Sine.easeInOut"
        });
    }

    // =====================================
    // Panel / content helpers
    // =====================================

    // Draws a neon-framed panel with an accent header. Returns the
    // panel's box plus the header so callers can stagger fade-ins.
    _addPanel(cx, cy, w, h, title, accent, delay) {

        const bg = this.add.rectangle(cx, cy, w, h, 0x111827, 0.92);
        bg.setStrokeStyle(2, accent, 0.75);

        const header = this.add.text(
            cx,
            cy - h / 2 + 40,
            title,
            {
                fontFamily: "Orbitron",
                fontSize: "26px",
                color: "#" + accent.toString(16).padStart(6, "0"),
                fontStyle: "bold",
                letterSpacing: 4
            }
        ).setOrigin(0.5);

        const underline = this.add.rectangle(
            cx,
            cy - h / 2 + 66,
            w - 120,
            2,
            accent,
            0.35
        );

        bg.setAlpha(0);
        header.setAlpha(0);
        underline.setAlpha(0);

        this.tweens.add({
            targets: [bg, header, underline],
            alpha: [1, 1, 1],
            duration: 450,
            delay: delay,
            ease: "Power2"
        });

        return {
            left: cx - w / 2,
            top: cy - h / 2,
            right: cx + w / 2,
            bottom: cy + h / 2
        };
    }

    // A single keyboard-key card with a neon border and soft glow.
    _addKey(x, y, label, { w = KEY_W, h = KEY_H, accent = CYAN, fontSize = 26 } = {}) {

        const key = this.add.container(x, y);

        const glow = this.add.rectangle(0, 0, w + 12, h + 12, accent, 0.07);
        const bg = this.add.rectangle(0, 0, w, h, 0x0B1220, 1);
        bg.setStrokeStyle(2, accent, 0.9);

        const txt = this.add.text(0, 0, label, {
            fontFamily: "Orbitron",
            fontSize: fontSize + "px",
            color: "#" + accent.toString(16).padStart(6, "0"),
            fontStyle: "bold"
        }).setOrigin(0.5);

        key.add([glow, bg, txt]);
        key.setSize(w, h);

        return key;
    }

    // A control row: a cluster of key cards + an action label (+ hint).
    // Returns the row container so the caller can stagger the fade-in.
    _addControlRow(startX, y, { keys, action, hint }) {

        const row = this.add.container(0, 0);

        let cursor = startX;

        keys.forEach(k => {

            const w = k.w || KEY_W;

            row.add(this._addKey(cursor + w / 2, y, k.label, {
                w: w,
                accent: k.accent || CYAN,
                fontSize: k.fontSize || (w >= 150 ? 20 : 26)
            }));

            cursor += w + KEY_GAP;
        });

        const label = this.add.text(
            ROW_ACTION_X,
            y - (hint ? 8 : 0),
            action,
            {
                fontFamily: "Orbitron",
                fontSize: "24px",
                color: TEXT.white,
                fontStyle: "bold"
            }
        ).setOrigin(0, 0.5);

        row.add(label);

        if (hint) {

            const hintText = this.add.text(
                ROW_ACTION_X,
                y + 18,
                hint,
                {
                    fontFamily: "Oxanium",
                    fontSize: "16px",
                    color: TEXT.sub
                }
            ).setOrigin(0, 0.5);

            row.add(hintText);
        }

        return row;
    }

    // A bullet list item: accent marker + body text. Returns a container
    // so the caller can stagger the fade-in cleanly.
    _addBullet(x, y, text, accent, fontSize = 22) {

        const item = this.add.container(0, 0);

        const marker = this.add.text(
            x,
            y,
            "▸",
            {
                fontFamily: "Oxanium",
                fontSize: fontSize + "px",
                color: "#" + accent.toString(16).padStart(6, "0"),
                fontStyle: "bold"
            }
        ).setOrigin(0.5, 0.5);

        const body = this.add.text(
            x + 28,
            y,
            text,
            {
                fontFamily: "Oxanium",
                fontSize: fontSize + "px",
                color: TEXT.body,
                wordWrap: { width: 560 }
            }
        ).setOrigin(0, 0.5);

        item.add([marker, body]);

        return item;
    }

}
