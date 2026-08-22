import Phaser from "phaser";
import Button from "../ui/Button.js";
import SfxManager from "../managers/SfxManager.js";
import AudioManager from "../managers/AudioManager.js";

export default class VictoryScene extends Phaser.Scene {

    constructor() {
        super("VictoryScene");
    }

    init(data) {
        this.result = data || {};
    }

    create() {

        const { width, height } = this.scale;

        this.sfx = new SfxManager(this);
        this.sfx.victory();

        AudioManager.stopMusic();

        this.cameras.main.setBackgroundColor("#05070D");

        // ==========================================
        // Title glow
        // ==========================================

        if (!this.textures.exists("avaloria_glow")) {
            const tex = this.textures.createCanvas("avaloria_glow", 256, 256);
            const ctx = tex.getContext();
            const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 128);
            grad.addColorStop(0, "rgba(255,255,255,1)");
            grad.addColorStop(0.4, "rgba(255,255,255,0.35)");
            grad.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 256, 256);
            tex.refresh();
        }

        const glow = this.add.image(width / 2, 210, "avaloria_glow")
            .setBlendMode(Phaser.BlendModes.ADD)
            .setTint(0x00f5ff)
            .setDisplaySize(560, 560)
            .setAlpha(0.35);

        this.tweens.add({
            targets: glow,
            alpha: 0.5,
            scale: 1.15,
            duration: 1600,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });

        // ==========================================
        // Animated Stars
        // ==========================================

        for (let i = 0; i < 120; i++) {

            const star = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.FloatBetween(0.5, 2),
                0xffffff,
                Phaser.Math.FloatBetween(0.2, 1)
            );

            this.tweens.add({
                targets: star,
                alpha: Phaser.Math.FloatBetween(0.2, 1),
                duration: Phaser.Math.Between(1000, 3000),
                repeat: -1,
                yoyo: true
            });
        }

        // ==========================================
        // Title
        // ==========================================

        const title = this.add.text(
            width / 2,
            200,
            "REALM SECURED",
            {
                fontFamily: "Orbitron",
                fontSize: "80px",
                color: "#00F5FF",
                stroke: "#5B2EFF",
                strokeThickness: 6
            }
        ).setOrigin(0.5);

        title.setAlpha(0);
        title.setScale(0.8);

        this.tweens.add({
            targets: title,
            alpha: 1,
            scale: 1,
            duration: 1000,
            ease: "Back.Out"
        });

        const subtitle = this.add.text(
            width / 2,
            300,
            "The Eclipse is broken. Verdant Vale breathes again.",
            {
                fontFamily: "Oxanium",
                fontSize: "28px",
                color: "#FFFFFF",
                letterSpacing: 2
            }
        ).setOrigin(0.5);

        // ==========================================
        // Stats
        // ==========================================

        const crystals = this.result.crystals || 0;
        const credits = this.result.credits || 0;
        const totalOres = this.result.totalOres;

        const oreLabel = totalOres ? `${crystals} / ${totalOres}` : `${crystals}`;

        this.add.text(
            width / 2,
            400,
            `💎 Ores recovered : ${oreLabel}`,
            {
                fontFamily: "Oxanium",
                fontSize: "30px",
                color: "#FFD93D"
            }
        ).setOrigin(0.5);

        this.add.text(
            width / 2,
            460,
            `💰 Credits earned : ${credits}`,
            {
                fontFamily: "Oxanium",
                fontSize: "30px",
                color: "#00F5FF"
            }
        ).setOrigin(0.5);

        // ==========================================
        // Buttons
        // ==========================================

        const playAgain = new Button(
            this,
            width / 2,
            590,
            "PLAY AGAIN",
            () => {
                this.cameras.main.fadeOut(500);
                this.time.delayedCall(500, () => {
                    this.scene.start("CityScene");
                });
            }
        );

        playAgain.alpha = 0;

        this.tweens.add({
            targets: playAgain,
            alpha: 1,
            duration: 600,
            delay: 800
        });

        const menuButton = new Button(
            this,
            width / 2,
            700,
            "MAIN MENU",
            () => {
                this.cameras.main.fadeOut(500);
                this.time.delayedCall(500, () => {
                    this.scene.start("MainMenuScene");
                });
            }
        );

        menuButton.alpha = 0;

        this.tweens.add({
            targets: menuButton,
            alpha: 1,
            duration: 600,
            delay: 950
        });

        this.cameras.main.fadeIn(800);
    }
}
