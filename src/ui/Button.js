import Phaser from "phaser";

export default class Button extends Phaser.GameObjects.Container {

    constructor(scene, x, y, text, callback, options = {}) {

        super(scene, x, y);

        const {
            width = 340,
            height = 70,
            fontSize = 30,
            fill = 0x101726,
            fillAlpha = 0.95,
            stroke = 0x00f5ff,
            strokeWidth = 2,
            glowColor = 0x00f5ff,
            glowAlpha = 0.08,
            hoverTint = 0x00f5ff,
            textColor = "#FFFFFF",
            sound = true
        } = options;

        this.scene = scene;
        this.callback = callback;
        this.soundEnabled = sound;

        const hw = width / 2;
        const hh = height / 2;

        // ===========================
        // Background
        // ===========================

        this.background = scene.add.rectangle(0, 0, width, height, fill, fillAlpha);
        this.background.setStrokeStyle(strokeWidth, stroke);

        // ===========================
        // Glow
        // ===========================

        this.glow = scene.add.rectangle(0, 0, width, height, glowColor, glowAlpha);
        this.glow.setVisible(false);

        // ===========================
        // Text
        // ===========================

        this.label = scene.add.text(0, 0, text, {
            fontFamily: "Oxanium",
            fontSize: `${fontSize}px`,
            color: textColor,
            fontStyle: "bold"
        }).setOrigin(0.5);

        // ===========================
        // Add Children
        // ===========================

        this.add([this.glow, this.background, this.label]);

        scene.add.existing(this);

        // ===========================
        // Interactive Area
        // ===========================
        //
        // Phaser's InputManager normalizes the hit-test point by adding the
        // display origin (width/2, height/2) set via setSize. A hit area of
        // (-hw, -hh, w, h) would therefore double-subtract the origin and shift
        // the clickable region up-left by half the button size. A (0, 0, w, h)
        // rectangle maps exactly onto the rendered bounds.

        this.setSize(width, height);

        this.setInteractive(
            new Phaser.Geom.Rectangle(0, 0, width, height),
            Phaser.Geom.Rectangle.Contains
        );

        // ===========================
        // Hover / Leave
        // ===========================
        //
        // Every tween is keyed so interactions never kill unrelated
        // tweens — in particular the idle floating animation.

        this._hovered = false;

        this.on("pointerover", () => {

            if (!this._hovered) {
                this._hovered = true;
                if (this.soundEnabled && scene.sfx?.uiHover) {
                    scene.sfx.uiHover();
                }
            }

            this.glow.setVisible(true);

            this.scene.tweens.killTweensOf(this, "btn-scale");
            this.scene.tweens.add({
                key: "btn-scale",
                targets: this,
                scaleX: 1.05,
                scaleY: 1.05,
                duration: 160,
                ease: "Power2"
            });

            this.scene.tweens.killTweensOf(this.label, "btn-tint");
            this.scene.tweens.add({
                key: "btn-tint",
                targets: this.label,
                tint: hoverTint,
                duration: 160
            });

            this.scene.tweens.killTweensOf(this.background, "btn-alpha");
            this.scene.tweens.add({
                key: "btn-alpha",
                targets: this.background,
                alpha: 1,
                duration: 160
            });
        });

        this.on("pointerout", () => {

            this._hovered = false;
            this.glow.setVisible(false);

            this.scene.tweens.killTweensOf(this, "btn-scale");
            this.scene.tweens.add({
                key: "btn-scale",
                targets: this,
                scaleX: 1,
                scaleY: 1,
                duration: 160,
                ease: "Power2"
            });

            this.scene.tweens.killTweensOf(this.label, "btn-tint");
            this.scene.tweens.add({
                key: "btn-tint",
                targets: this.label,
                tint: 0xffffff,
                duration: 160
            });

            this.scene.tweens.killTweensOf(this.background, "btn-alpha");
            this.scene.tweens.add({
                key: "btn-alpha",
                targets: this.background,
                alpha: fillAlpha,
                duration: 160
            });
        });

        // ===========================
        // Click
        // ===========================

        this._pressed = false;

        this.on("pointerdown", () => {

            if (this._pressed) return;
            this._pressed = true;

            if (this.soundEnabled && scene.sfx?.uiClick) {
                scene.sfx.uiClick();
            }

            this.scene.tweens.killTweensOf(this, "btn-press");
            this.scene.tweens.add({
                key: "btn-press",
                targets: this,
                scaleX: 0.94,
                scaleY: 0.94,
                duration: 70,
                yoyo: true,
                onComplete: () => {
                    this._pressed = false;
                    if (this.callback) {
                        this.callback();
                    }
                }
            });
        });

        // ===========================
        // Floating Animation
        // ===========================

        this.scene.tweens.add({
            key: "btn-float",
            targets: this,
            y: y + 4,
            duration: 1800,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });

    }

}
