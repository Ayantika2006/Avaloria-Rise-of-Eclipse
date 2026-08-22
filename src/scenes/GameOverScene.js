import Phaser from "phaser";
import Button from "../ui/Button.js";
import SfxManager from "../managers/SfxManager.js";
import AudioManager from "../managers/AudioManager.js";

export default class GameOverScene extends Phaser.Scene {

    constructor() {
        super("GameOverScene");
    }

    init(data) {
        this.result = data || {};
    }

    create() {

        const { width, height } = this.scale;

        this.sfx = new SfxManager(this);
        this.sfx.death();

        AudioManager.stopMusic();

        this.cameras.main.setBackgroundColor("#0A0508");

        // =====================================
        // Stars
        // =====================================

        for (let i = 0; i < 100; i++) {

            const star = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.FloatBetween(0.5, 2),
                0xffffff,
                Phaser.Math.FloatBetween(0.15, 0.8)
            );

            this.tweens.add({
                targets: star,
                alpha: Phaser.Math.FloatBetween(0.15, 0.8),
                duration: Phaser.Math.Between(1000, 2600),
                repeat: -1,
                yoyo: true
            });
        }

        // =====================================
        // Red vignette
        // =====================================

        if (!this.textures.exists("avaloria_gameover_vignette")) {
            const t = this.textures.createCanvas("avaloria_gameover_vignette", 1920, 1080);
            const ctx = t.getContext();
            const grad = ctx.createRadialGradient(960, 540, 300, 960, 540, 1080);
            grad.addColorStop(0, "rgba(120,10,20,0)");
            grad.addColorStop(0.7, "rgba(120,10,20,0)");
            grad.addColorStop(1, "rgba(120,10,20,0.45)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 1920, 1080);
            t.refresh();
        }

        this.add.image(960, 540, "avaloria_gameover_vignette");

        // =====================================
        // Title
        // =====================================

        const title = this.add.text(
            width / 2,
            220,
            "GAME OVER",
            {
                fontFamily: "Orbitron",
                fontSize: "90px",
                color: "#FF355E",
                stroke: "#3B040D",
                strokeThickness: 8
            }
        ).setOrigin(0.5);

        title.setAlpha(0);
        title.setScale(0.8);

        this.tweens.add({
            targets: title,
            alpha: 1,
            scale: 1,
            duration: 900,
            ease: "Back.Out"
        });

        this.add.text(
            width / 2,
            320,
            "The Eclipse claims another light...",
            {
                fontFamily: "Oxanium",
                fontSize: "26px",
                color: "#FFD9E0"
            }
        ).setOrigin(0.5);

        // =====================================
        // Stats
        // =====================================

        const crystals = this.result.crystals || 0;
        const credits = this.result.credits || 0;
        const totalOres = this.result.totalOres;
        const hero = this.result.hero || "Aether";

        const oreLabel = totalOres ? `${crystals} / ${totalOres}` : `${crystals}`;

        this.add.text(
            width / 2,
            420,
            `${hero}  •  Ores recovered: ${oreLabel}`,
            {
                fontFamily: "Oxanium",
                fontSize: "28px",
                color: "#FFFFFF"
            }
        ).setOrigin(0.5);

        this.add.text(
            width / 2,
            470,
            `Credits earned: ${credits}`,
            {
                fontFamily: "Oxanium",
                fontSize: "28px",
                color: "#00F5FF"
            }
        ).setOrigin(0.5);

        // =====================================
        // Buttons
        // =====================================

        const retry = new Button(
            this,
            width / 2,
            600,
            "RETRY",
            () => {
                this.cameras.main.fadeOut(500);
                this.time.delayedCall(500, () => {
                    this.scene.start("CityScene");
                });
            }
        );

        const menu = new Button(
            this,
            width / 2,
            710,
            "MAIN MENU",
            () => {
                this.cameras.main.fadeOut(500);
                this.time.delayedCall(500, () => {
                    this.scene.start("MainMenuScene");
                });
            }
        );

        retry.alpha = 0;
        menu.alpha = 0;

        this.tweens.add({ targets: retry, alpha: 1, duration: 600, delay: 500 });
        this.tweens.add({ targets: menu, alpha: 1, duration: 600, delay: 650 });

        this.cameras.main.fadeIn(800);
    }
}
