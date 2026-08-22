import Phaser from "phaser";
import Button from "../ui/Button.js";
import SfxManager from "../managers/SfxManager.js";

const CREDIT_LINES = [
    { text: "AVALORIA", size: 64, color: "#00F5FF" },
    { text: "RISE OF ECLIPSE", size: 28, color: "#5B2EFF" },
    { text: "", size: 20, color: "#FFFFFF" },
    { text: "A portfolio demo built with Phaser 3", size: 24, color: "#FFFFFF" },
    { text: "", size: 20, color: "#FFFFFF" },
    { text: "GAME DESIGN & ENGINEERING", size: 22, color: "#FFD93D" },
    { text: "Developer", size: 24, color: "#B8C4D8" },
    { text: "", size: 20, color: "#FFFFFF" },
    { text: "ART", size: 22, color: "#FFD93D" },
    { text: "GandalfHardcore asset packs", size: 24, color: "#B8C4D8" },
    { text: "", size: 20, color: "#FFFFFF" },
    { text: "MUSIC", size: 22, color: "#FFD93D" },
    { text: "cyberpunk-street (CC-licensed loop)", size: 24, color: "#B8C4D8" },
    { text: "", size: 20, color: "#FFFFFF" },
    { text: "SOUND", size: 22, color: "#FFD93D" },
    { text: "Procedural synthesis at runtime", size: 24, color: "#B8C4D8" },
    { text: "", size: 20, color: "#FFFFFF" },
    { text: "SPECIAL THANKS", size: 22, color: "#FFD93D" },
    { text: "The brave playtesters of Verdant Vale", size: 24, color: "#B8C4D8" },
    { text: "", size: 20, color: "#FFFFFF" },
    { text: "© 2026 Avaloria Studios", size: 20, color: "#8899AA" }
];

export default class CreditsScene extends Phaser.Scene {

    constructor() {
        super("CreditsScene");
    }

    create() {

        const { width, height } = this.scale;

        this.sfx = new SfxManager(this);

        this.cameras.main.setBackgroundColor("#05070D");

        // =====================================
        // Stars
        // =====================================

        for (let i = 0; i < 90; i++) {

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

        // =====================================
        // Scrolling credits
        // =====================================

        const lines = CREDIT_LINES.map((line, index) => {

            const offset = (CREDIT_LINES.length - index) * 60;

            const text = this.add.text(
                width / 2,
                height + 100 + offset,
                line.text,
                {
                    fontFamily: line.size >= 40 ? "Orbitron" : "Oxanium",
                    fontSize: line.size + "px",
                    color: line.color,
                    stroke: line.size >= 40 ? "#5B2EFF" : "#000000",
                    strokeThickness: line.size >= 40 ? 5 : 2
                }
            ).setOrigin(0.5);

            return text;
        });

        const targetY = -(lines.length) * 60 - 200;

        this.tweens.add({
            targets: lines,
            y: targetY,
            duration: 14000,
            ease: "Linear",
            delay: 400
        });

        // =====================================
        // Back button (fixed, fades in)
        // =====================================

        const back = new Button(
            this,
            160,
            80,
            "← BACK",
            () => {
                this.cameras.main.fadeOut(300);
                this.time.delayedCall(300, () => {
                    this.scene.start("MainMenuScene");
                });
            },
            { width: 220, height: 56, fontSize: 24 }
        );

        back.alpha = 0;

        this.tweens.add({
            targets: back,
            alpha: 1,
            duration: 600,
            delay: 900
        });

        // =====================================
        // Skip to end on click
        // =====================================

        this.time.delayedCall(14500, () => {
            this.cameras.main.fadeOut(800);
            this.time.delayedCall(800, () => {
                this.scene.start("MainMenuScene");
            });
        });

        this.cameras.main.fadeIn(700);
    }
}
