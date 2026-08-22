import Phaser from "phaser";
import GameConfig from "../data/GameConfig.js";

export default class CombatSystem {

    constructor(scene, player, enemyManager) {

        this.scene = scene;
        this.player = player;
        this.enemyManager = enemyManager;

        this.attackCooldown = false;

        this.attackKey = scene.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.J
        );
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.attackKey)) {
            this.attack();
        }
    }

    attack() {

        if (this.attackCooldown) return;

        const cfg = GameConfig.combat;

        this.attackCooldown = true;

        if (typeof this.player.attack === "function") {
            this.player.attack();
        }

        if (this.scene.hud?.showAttackCooldown) {
            this.scene.hud.showAttackCooldown(cfg.attackDuration);
        }

        if (typeof this.player.energy === "number") {
            this.player.energy = Math.max(0, this.player.energy - cfg.energyCost);
        }

        if (this.scene.effects?.createEnergyBurst) {
            this.scene.effects.createEnergyBurst(
                this.player.x,
                this.player.y
            );
        }

        let hitSomething = false;

        this.enemyManager.enemies.forEach((enemy) => {

            if (!enemy.active) return;

            const distance = Phaser.Math.Distance.Between(
                this.player.x,
                this.player.y,
                enemy.x,
                enemy.y
            );

            // Only enemies in front of the hero get struck
            const dx = enemy.x - this.player.x;
            const inFront = dx * this.player.facing > -24;

            if (distance <= cfg.attackDistance && inFront) {

                const isCrit = Math.random() < cfg.criticalChance;
                const damage = Math.round(
                    cfg.meleeDamage * (isCrit ? cfg.criticalMultiplier : 1)
                );

                enemy.takeDamage(damage);
                this.showDamageNumber(enemy, damage, isCrit);
                hitSomething = true;

                if (this.scene.effects?.createExplosion) {
                    this.scene.effects.createExplosion(enemy.x, enemy.y);
                }
            }
        });

        if (hitSomething) {
            this.scene.cameras.main.shake(50, 0.0022);
        }

        this.scene.time.delayedCall(cfg.attackDuration, () => {
            this.attackCooldown = false;
        });
    }

    showDamageNumber(enemy, amount, isCrit) {

        const txt = this.scene.add.text(
            enemy.x,
            enemy.y - 30,
            amount.toString(),
            {
                fontFamily: "Orbitron",
                fontSize: isCrit ? "26px" : "20px",
                color: isCrit ? "#FFD93D" : "#ff5555",
                stroke: "#000000",
                strokeThickness: 2
            }
        );

        txt.setOrigin(0.5);
        txt.setDepth(999);

        this.scene.tweens.add({
            targets: txt,
            y: txt.y - (isCrit ? 55 : 40),
            alpha: 0,
            duration: isCrit ? 700 : 600,
            onComplete: () => txt.destroy()
        });

    }

}
