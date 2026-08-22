import Phaser from "phaser";
import SfxManager from "../managers/SfxManager.js";
import AudioManager from "../managers/AudioManager.js";
import CharacterFactory, { MALE_CHARACTER } from "../utils/CharacterFactory.js";
import { HEROES } from "../data/HeroData.js";

// Build a tinted copy of the male hero for a preview portrait.
function heroCharacter(hero) {

    return {
        id: `preview_${hero.id}`,
        layers: MALE_CHARACTER.layers.map(key => {
            if (key === "gandalf_player_clothes" && hero.tints.clothes) {
                return { key, tint: hero.tints.clothes };
            }
            if (key === "gandalf_player_hair" && hero.tints.hair) {
                return { key, tint: hero.tints.hair };
            }
            return key;
        }),
        animations: MALE_CHARACTER.animations
    };
}

export default class CharacterSelectScene extends Phaser.Scene {

    constructor() {
        super("CharacterSelectScene");
    }

    create() {

        const { width, height } = this.scale;

        this.sfx = new SfxManager(this);

        AudioManager.playMusic(this);

        this.cameras.main.setBackgroundColor("#05070D");

        // =====================================
        // Animated Stars
        // =====================================

        for (let i = 0; i < 120; i++) {

            const star = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.FloatBetween(1, 2),
                0xffffff,
                Phaser.Math.FloatBetween(0.2, 1)
            );

            this.tweens.add({
                targets: star,
                alpha: Phaser.Math.FloatBetween(0.2, 1),
                duration: Phaser.Math.Between(1200, 3000),
                repeat: -1,
                yoyo: true
            });
        }

        // =====================================
        // Title
        // =====================================

        this.add.text(
            width / 2,
            90,
            "CHOOSE YOUR HERO",
            {
                fontFamily: "Orbitron",
                fontSize: "54px",
                color: "#00F5FF",
                stroke: "#5B2EFF",
                strokeThickness: 4
            }
        ).setOrigin(0.5);

        this.add.text(
            width / 2,
            150,
            "Each hero fights for the Vale with a different style.",
            {
                fontFamily: "Oxanium",
                fontSize: "22px",
                color: "#B8C4D8"
            }
        ).setOrigin(0.5);

        // =====================================
        // Hero Cards
        // =====================================

        HEROES.forEach((hero, index) => {

            const x = 420 + (index * 540);
            const y = 560;

            const card = this.add.container(x, y);

            const panel = this.add.rectangle(0, 0, 300, 420, 0x111827, 0.95);
            panel.setStrokeStyle(3, hero.color);

            // Portrait window
            const window = this.add.rectangle(0, -110, 220, 200, 0x0B1220, 1);
            window.setStrokeStyle(2, hero.color, 0.6);

            const windowGlow = this.add.rectangle(0, -110, 220, 200, hero.color, 0.06);
            windowGlow.setVisible(false);

            // Animated hero preview standing inside the window
            const { textureKey } = CharacterFactory.build(this, heroCharacter(hero));
            const preview = this.add.sprite(0, -18, textureKey, 0)
                .setOrigin(0.5, 1)
                .setScale(3);

            preview.anims.play(`preview_${hero.id}_idle`, true);

            const heroName = this.add.text(
                0,
                40,
                hero.name,
                {
                    fontFamily: "Orbitron",
                    fontSize: "30px",
                    color: "#FFFFFF"
                }
            ).setOrigin(0.5);

            const power = this.add.text(
                0,
                90,
                hero.power,
                {
                    fontFamily: "Oxanium",
                    fontSize: "20px",
                    color: "#" + hero.color.toString(16).padStart(6, "0"),
                    fontStyle: "bold"
                }
            ).setOrigin(0.5);

            const description = this.add.text(
                0,
                130,
                hero.description,
                {
                    fontFamily: "Oxanium",
                    fontSize: "16px",
                    color: "#B8C4D8",
                    align: "center",
                    wordWrap: { width: 240 }
                }
            ).setOrigin(0.5);

            const select = this.add.text(
                0,
                190,
                "SELECT",
                {
                    fontFamily: "Oxanium",
                    fontSize: "24px",
                    color: "#00F5FF",
                    backgroundColor: "#14253A",
                    padding: {
                        left: 20,
                        right: 20,
                        top: 10,
                        bottom: 10
                    }
                }
            ).setOrigin(0.5);

            card.add([
                panel,
                windowGlow,
                window,
                preview,
                heroName,
                power,
                description,
                select
            ]);

            panel.setInteractive();

            panel.on("pointerover", () => {

                this.sfx?.uiHover();

                windowGlow.setVisible(true);
                this.tweens.killTweensOf(card, "card-hover");
                this.tweens.add({
                    key: "card-hover",
                    targets: card,
                    scale: 1.05,
                    duration: 180,
                    ease: "Power2"
                });
            });

            panel.on("pointerout", () => {

                windowGlow.setVisible(false);
                this.tweens.killTweensOf(card, "card-hover");
                this.tweens.add({
                    key: "card-hover",
                    targets: card,
                    scale: 1,
                    duration: 180,
                    ease: "Power2"
                });
            });

            panel.on("pointerdown", () => {

                this.sfx?.uiClick();

                this.registry.set("hero", hero.id);
                localStorage.setItem("avaloria_hero", hero.id);

                this.cameras.main.fadeOut(400);

                this.time.delayedCall(400, () => {
                    this.scene.start("CityScene");
                });
            });

            card.alpha = 0;
            card.y += 150;

            this.tweens.add({
                targets: card,
                alpha: 1,
                y: y,
                duration: 700,
                delay: index * 200,
                ease: "Back.Out"
            });

        });

        // =====================================
        // Back Button
        // =====================================

        const back = this.add.text(
            80,
            60,
            "← BACK",
            {
                fontFamily: "Oxanium",
                fontSize: "26px",
                color: "#00F5FF"
            }
        );

        back.setInteractive({ useHandCursor: true });

        back.on("pointerover", () => {
            this.sfx?.uiHover();
            back.setScale(1.08);
        });

        back.on("pointerout", () => {
            back.setScale(1);
        });

        back.on("pointerdown", () => {
            this.sfx?.uiClick();
            this.scene.start("MainMenuScene");
        });

        this.cameras.main.fadeIn(700);
    }
}
