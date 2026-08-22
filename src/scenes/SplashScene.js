import Phaser from "phaser";

export default class SplashScene extends Phaser.Scene {

    constructor() {

        super("SplashScene");

    }

    create() {

        const { width, height } = this.scale;

        // Background
        this.cameras.main.setBackgroundColor("#05070D");

        // ---------- STAR FIELD ----------

        const stars = [];

        for (let i = 0; i < 180; i++) {

            const star = this.add.circle(

                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.FloatBetween(0.6, 2.2),
                0xffffff,
                Phaser.Math.FloatBetween(0.25, 1)

            );

            stars.push(star);

            this.tweens.add({

                targets: star,

                alpha: Phaser.Math.FloatBetween(0.2, 1),

                duration: Phaser.Math.Between(800, 2200),

                yoyo: true,

                repeat: -1

            });

        }

        // ---------- GLOW ----------

        const glow = this.add.circle(

            width / 2,
            height / 2 - 40,
            170,
            0x00f5ff,
            0.08

        );

        this.tweens.add({

            targets: glow,

            scale: 1.15,

            alpha: 0.18,

            duration: 1800,

            yoyo: true,

            repeat: -1

        });

        // ---------- LOGO ----------

        const logo = this.add.text(

            width / 2,

            height / 2 - 50,

            "AVALORIA",

            {

                fontFamily: "Orbitron",

                fontSize: "92px",

                color: "#00F5FF",

                stroke: "#6D30FF",

                strokeThickness: 5

            }

        ).setOrigin(0.5);

        logo.setAlpha(0);
        logo.setScale(0.75);

        this.tweens.add({

            targets: logo,

            alpha: 1,

            scale: 1,

            duration: 1800,

            ease: "Back.Out"

        });

        // ---------- SUBTITLE ----------

        const subtitle = this.add.text(

            width / 2,

            height / 2 + 35,

            "RISE OF ECLIPSE",

            {

                fontFamily: "Oxanium",

                fontSize: "34px",

                color: "#FFFFFF",

                letterSpacing: 6

            }

        ).setOrigin(0.5);

        subtitle.setAlpha(0);

        this.tweens.add({

            targets: subtitle,

            alpha: 1,

            delay: 700,

            duration: 1400

        });

        // ---------- ENGINE ----------

        const engine = this.add.text(

            width / 2,

            height - 80,

            "Powered by Aether Engine",

            {

                fontFamily: "Oxanium",

                fontSize: "22px",

                color: "#55CFFF"

            }

        ).setOrigin(0.5);

        engine.setAlpha(0);

        this.tweens.add({

            targets: engine,

            alpha: 0.7,

            delay: 1200,

            duration: 1500

        });

        // ---------- FLASH ----------

        this.cameras.main.fadeIn(1200);

        this.time.delayedCall(5000, () => {

            this.cameras.main.fadeOut(800);

        });

        this.time.delayedCall(5900, () => {

            this.scene.start("MainMenuScene");

        });

    }

}
