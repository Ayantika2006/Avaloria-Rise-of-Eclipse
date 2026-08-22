import Phaser from "phaser";
import Colors from "../data/Colors.js";

export default class EffectsManager {

    constructor(scene) {

        this.scene = scene;

    }

    // =====================================
    // Dash Effect
    // =====================================

    createDashEffect(player) {

        const ghost = this.scene.add.circle(

            player.x,

            player.y,

            24,

            Colors.primary,

            0.45

        );

        this.scene.tweens.add({

            targets: ghost,

            alpha: 0,

            scale: 2,

            duration: 300,

            ease: "Power2",

            onComplete: () => {

                ghost.destroy();

            }

        });

    }

    // =====================================
    // Energy Burst
    // =====================================

    createEnergyBurst(x, y) {

        for (let i = 0; i < 18; i++) {

            const particle = this.scene.add.circle(

                x,

                y,

                Phaser.Math.Between(2, 5),

                Colors.hero.energy

            );

            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const distance = Phaser.Math.Between(80, 160);

            this.scene.tweens.add({

                targets: particle,

                x: x + Math.cos(angle) * distance,

                y: y + Math.sin(angle) * distance,

                alpha: 0,

                scale: 0,

                duration: 600,

                ease: "Cubic.Out",

                onComplete: () => {

                    particle.destroy();

                }

            });

        }

    }

    // =====================================
    // Explosion
    // =====================================

    createExplosion(x, y) {

        const flash = this.scene.add.circle(

            x,

            y,

            20,

            Colors.warning

        );

        this.scene.tweens.add({

            targets: flash,

            radius: 120,

            alpha: 0,

            duration: 350,

            ease: "Quad.Out",

            onComplete: () => {

                flash.destroy();

            }

        });

    }

    // =====================================
    // Dust Puff (jump / landing)
    // =====================================

    createDust(x, y) {

        for (let i = 0; i < 6; i++) {

            const puff = this.scene.add.circle(
                x + Phaser.Math.Between(-10, 10),
                y - 4,
                Phaser.Math.Between(3, 6),
                0xffffff,
                0.5
            );

            this.scene.tweens.add({
                targets: puff,
                y: y - Phaser.Math.Between(8, 20),
                alpha: 0,
                scale: 0.4,
                duration: 350,
                onComplete: () => puff.destroy()
            });
        }
    }

    // =====================================
    // Hit Sparks
    // =====================================

    createHitSparks(x, y) {

        for (let i = 0; i < 10; i++) {

            const spark = this.scene.add.circle(
                x,
                y,
                Phaser.Math.Between(2, 4),
                Colors.warning
            );

            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);

            this.scene.tweens.add({
                targets: spark,
                x: x + Math.cos(angle) * Phaser.Math.Between(20, 60),
                y: y + Math.sin(angle) * Phaser.Math.Between(20, 60),
                alpha: 0,
                duration: 400,
                ease: "Cubic.Out",
                onComplete: () => spark.destroy()
            });
        }
    }

    // =====================================
    // Landing Impact (dust + expanding ring)
    // =====================================

    createLandingImpact(x, y, impact = 0.5) {

        this.createDust(x, y);

        this.createDust(x + Phaser.Math.Between(-8, 8), y - 2);

        const ring = this.scene.add.circle(x, y, 6, 0xffffff, 0.45);

        this.scene.tweens.add({
            targets: ring,
            radius: 16 + impact * 20,
            alpha: 0,
            duration: 260,
            ease: "Quad.Out",
            onComplete: () => ring.destroy()
        });
    }

    // =====================================
    // Collectible Sparkle Burst
    // =====================================

    createCollectBurst(x, y, tint = 0xffd93d) {

        for (let i = 0; i < 12; i++) {

            const p = this.scene.add.circle(
                x,
                y,
                Phaser.Math.Between(2, 4),
                tint,
                0.9
            );

            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const dist = Phaser.Math.Between(24, 72);

            this.scene.tweens.add({
                targets: p,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist - 16,
                alpha: 0,
                scale: 0.2,
                duration: 420,
                ease: "Quad.Out",
                onComplete: () => p.destroy()
            });
        }
    }

    // =====================================
    // Hero Aura
    // =====================================

    createHeroAura(player) {
        const aura = this.scene.add.circle(

            player.x,

            player.y,

            36,

            Colors.primary,

            0.12

        );

        aura.setDepth(-1);

        this.scene.events.on("update", () => {

            aura.x = player.x;
            aura.y = player.y;

        });

        this.scene.tweens.add({

            targets: aura,

            scale: 1.4,

            alpha: 0.02,

            duration: 1200,

            repeat: -1,

            yoyo: true,

            ease: "Sine.easeInOut"

        });

    }

}