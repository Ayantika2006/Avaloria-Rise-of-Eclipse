import Phaser from "phaser";
import Button from "../ui/Button.js";
import SfxManager from "../managers/SfxManager.js";
import AudioManager from "../managers/AudioManager.js";
import GameConfig from "../data/GameConfig.js";

export default class MainMenuScene extends Phaser.Scene {

    constructor() {
        super("MainMenuScene");
    }

    create() {

        const { width, height } = this.scale;

        this.sfx = new SfxManager(this);

        AudioManager.playMusic(this);

        // ==========================================
        // Background
        // ==========================================

        this.cameras.main.setBackgroundColor("#05070D");

        // ==========================================
        // Animated Stars
        // ==========================================

        for (let i = 0; i < 200; i++) {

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
        // Background Glow
        // ==========================================

        const glow = this.add.circle(

            width / 2,
            height / 2 - 170,
            230,
            0x00F5FF,
            0.05

        );

        this.tweens.add({

            targets: glow,

            alpha: 0.15,

            scale: 1.15,

            duration: 2500,

            repeat: -1,

            yoyo: true

        });

        // ==========================================
        // Logo
        // ==========================================

        const title = this.add.text(

            width / 2,

            150,

            "AVALORIA",

            {

                fontFamily: "Orbitron",

                fontSize: "96px",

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

            duration: 1200,

            ease: "Back.Out"

        });

        // ==========================================
        // Subtitle
        // ==========================================

        const subtitle = this.add.text(

            width / 2,

            235,

            "RISE OF ECLIPSE",

            {

                fontFamily: "Oxanium",

                fontSize: "34px",

                color: "#ffffff",

                letterSpacing: 5

            }

        ).setOrigin(0.5);

        subtitle.setAlpha(0);

        this.tweens.add({

            targets: subtitle,

            alpha: 1,

            delay: 500,

            duration: 1000

        });

        // ==========================================
        // Buttons
        // ==========================================

        const startY = 420;
        const gap = 90;

        const buttons = [

            {
    text: "NEW GAME",
    action: () => {

        this.cameras.main.fadeOut(500);

        this.time.delayedCall(500, () => {

            this.scene.start("CharacterSelectScene");

        });

    }
},

            {
                text: "CONTINUE",
                action: () => {

                    const savedHero = localStorage.getItem("avaloria_hero") || "aether";

                    this.cameras.main.fadeOut(500);

                    this.time.delayedCall(500, () => {

                        this.registry.set("hero", savedHero);
                        this.scene.start("CityScene");

                    });

                }
            },

            {
                text: "SETTINGS",
                action: () => {

                    this.cameras.main.fadeOut(300);

                    this.time.delayedCall(300, () => {

                        this.scene.start("SettingsScene");

                    });

                }
            },

            {
                text: "HOW TO PLAY",
                options: { sound: false },
                action: () => {

                    this.cameras.main.fadeOut(300);

                    this.time.delayedCall(300, () => {

                        this.scene.start("RulesScene");

                    });

                }
            },

            {
                text: "CREDITS",
                action: () => {

                    this.cameras.main.fadeOut(300);

                    this.time.delayedCall(300, () => {

                        this.scene.start("CreditsScene");

                    });

                }
            },

            {
                text: "EXIT",
                action: () => {

                    const note = this.add.text(
                        width / 2,
                        startY + 5 * gap + 46,
                        "This browser demo can't close the window — enjoy the vale!",
                        {
                            fontFamily: "Oxanium",
                            fontSize: "18px",
                            color: "#8899AA"
                        }
                    ).setOrigin(0.5);

                    this.tweens.add({
                        targets: note,
                        alpha: 0,
                        duration: 2000,
                        delay: 2200,
                        onComplete: () => note.destroy()
                    });

                }
            }

        ];

        buttons.forEach((button, index) => {

            const uiButton = new Button(

                this,

                width / 2,

                startY + (index * gap),

                button.text,

                button.action,

                button.options

            );

            uiButton.alpha = 0;
            uiButton.x += 400;

            this.tweens.add({

                targets: uiButton,

                alpha: 1,

                x: width / 2,

                duration: 600,

                ease: "Power2",

                delay: 700 + index * 120

            });

        });

        // ==========================================
        // Version
        // ==========================================

        this.add.text(

            width - 20,

            height - 20,

            "v" + GameConfig.game.version.replace(/\s+/g, " "),

            {

                fontFamily: "Oxanium",

                fontSize: "18px",

                color: "#777777"

            }

        ).setOrigin(1);

        // ==========================================
        // Footer
        // ==========================================

        const footer = this.add.text(

            width / 2,

            height - 45,

            "© 2026 Avaloria Studios",

            {

                fontFamily: "Oxanium",

                fontSize: "18px",

                color: "#55AAFF"

            }

        ).setOrigin(0.5);

        footer.alpha = 0;

        this.tweens.add({

            targets: footer,

            alpha: 0.8,

            duration: 1500,

            delay: 1500

        });

        // ==========================================
        // Camera Fade
        // ==========================================

        this.cameras.main.fadeIn(800);

    }

}
