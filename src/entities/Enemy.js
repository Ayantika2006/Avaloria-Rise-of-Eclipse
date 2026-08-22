import Phaser from "phaser";
import GameConfig from "../data/GameConfig.js";
import CharacterFactory, { FEMALE_CHARACTER } from "../utils/CharacterFactory.js";

export default class Enemy extends Phaser.Physics.Arcade.Sprite {

    constructor(scene, x, y, config) {

        super(scene, x, y);

        const { textureKey, frameHeight } = CharacterFactory.build(scene, FEMALE_CHARACTER);

        this.setTexture(textureKey);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.anims.play("enemy_idle", true);

        this.setOrigin(0.5, 1);
        this.setDepth(40);
        this.setFlipX(true);

        // =========================
        // PHYSICS
        // =========================

        this.body.setAllowGravity(true);
        this.body.setSize(12, frameHeight);
        this.body.setMaxVelocityY(GameConfig.player.maxFallSpeed);
        this.body.setDragX(1200);
        this.body.setMaxVelocityX(GameConfig.player.walkSpeed);

        // =========================
        // STATS
        // =========================

        this.maxHealth = GameConfig.enemies.normalHealth;
        this.health = this.maxHealth;

        this.speed = 90;
        this.detectionRange = 300;
        this.attackRange = 55;
        this.attackDamage = GameConfig.enemies.normalDamage;

        this.canAttack = true;
        this.state = "PATROL";
        this.player = null;
        this.knockbackUntil = 0;
        this.turnUntil = 0;
        this.turnPauseMs = 320;

        // =========================
        // PATROL BOUNDS
        // =========================

        const { range } = config || {};
        this.patrolMin = x - (range || 200);
        this.patrolMax = x + (range || 200);
        this.dir = -1;

        // =========================
        // HEALTH BAR
        // =========================

        this.healthBarBG = scene.add.rectangle(
            this.x,
            this.y - 76,
            46,
            6,
            0x222222
        ).setDepth(41);

        this.healthBar = scene.add.rectangle(
            this.x - 23,
            this.y - 76,
            46,
            6,
            0xff5555
        ).setOrigin(0, 0.5).setDepth(41);
    }

    setPlayer(player) {
        this.player = player;
    }

    setPatrolBounds(minX, maxX) {
        this.patrolMin = minX;
        this.patrolMax = maxX;
    }

    update() {

        if (!this.active || this.dead) return;

        this.updateHealthBar();

        if (this.scene.time.now < this.knockbackUntil) return;

        const player = this.player;

        if (!player || player.isDead) {
            this.state = "PATROL";
        } else {
            const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
            const sameLevel = Math.abs(player.y - this.y) < 120;

            if (distance < this.detectionRange && sameLevel) {
                this.state = "CHASE";
            } else {
                this.state = "PATROL";
            }
        }

        if (this.state === "CHASE") {
            this.chasePlayer();
        } else {
            this.patrol();
        }

        this.updateAnimation();
    }

    // =========================
    // AI
    // =========================

    // Face a direction with a brief pause so turns read naturally.
    _face(dir) {

        if (dir === 0 || dir === this.dir) return;

        this.dir = dir;
        this.turnUntil = this.scene.time.now + this.turnPauseMs;
        this.body.setVelocityX(0);
    }

    patrol() {

        const boundsFlip = this.x < this.patrolMin ? 1 : this.x > this.patrolMax ? -1 : 0;

        if (boundsFlip !== 0) {
            this._face(boundsFlip);
        }

        if (this.scene.time.now < this.turnUntil) {
            this.body.setVelocityX(0);
            return;
        }

        this.body.setVelocityX(this.dir * this.speed * 0.5);
    }

    chasePlayer() {

        const player = this.player;
        const dx = player.x - this.x;

        const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);

        this._face(dx > 0 ? 1 : -1);

        if (this.scene.time.now < this.turnUntil) {
            this.body.setVelocityX(0);
            return;
        }

        if (distance <= this.attackRange) {
            this.body.setVelocityX(0);
            this.attack();
            return;
        }

        this.body.setVelocityX(this.dir * this.speed);
    }

    attack() {

        if (!this.canAttack || !this.player) return;

        this.canAttack = false;
        this.anims.play("enemy_attack", true);
        this.body.setVelocityX(0);

        // Lock the facing at windup start so the strike can be dodged by
        // slipping behind the enemy mid-windup.
        this.attackDir = this.dir;

        // Telegraph: bright flash before the strike lands
        this.setTintFill(0xffffff);

        this.scene.time.delayedCall(300, () => {

            this.clearTint();

            if (!this.active || this.dead || !this.player || this.player.isDead) return;

            const distance = Phaser.Math.Distance.Between(this.x, this.y, this.player.x, this.player.y);

            const inFront = (this.player.x - this.x) * this.attackDir > -24;

            if (distance <= this.attackRange + 10 && inFront) {
                this.player.takeDamage(this.attackDamage);
            }
        });

        this.scene.time.delayedCall(900, () => {
            this.canAttack = true;
        });
    }

    updateAnimation() {

        this.setFlipX(this.dir > 0);

        if (this.anims.currentAnim?.key === "enemy_attack" && this.canAttack === false) {
            if (Math.abs(this.body.velocity.x) < 10) return;
        }

        if (this.body.blocked.down) {
            if (Math.abs(this.body.velocity.x) > 10) {
                this.anims.play("enemy_walk", true);
            } else {
                this.anims.play("enemy_idle", true);
            }
        }
    }

    updateHealthBar() {

        this.healthBarBG.setPosition(this.x, this.y - 76);
        this.healthBar.setPosition(this.x - 23, this.y - 76);
        this.healthBar.width = 46 * (this.health / this.maxHealth);
    }

    // =========================
    // COMBAT
    // =========================

    takeDamage(amount) {

        if (!this.active) return;

        this.health -= amount;

        if (this.scene.sfx?.enemyHit) {
            this.scene.sfx.enemyHit();
        }

        this.setTintFill(0xffffff);
        this.scene.time.delayedCall(80, () => this.clearTint());

        // Small knockback + brief stun so hits have impact
        if (this.player && this.player.active) {
            this.setVelocityX(this.x < this.player.x ? -130 : 130);
            this.knockbackUntil = this.scene.time.now + 150;
        }

        if (this.health <= 0) {
            this.destroyEnemy();
        }
    }

    destroyEnemy() {

        if (this.dead) return;

        this.dead = true;

        this.scene.events.emit("enemy-killed", this.x, this.y);

        this.healthBar.destroy();
        this.healthBarBG.destroy();

        // Quick squash-and-fade "pop" instead of an instant vanish
        this.scene.tweens.killTweensOf(this);
        this.scene.tweens.add({
            targets: this,
            alpha: 0,
            y: this.y - 18,
            scaleX: 1.2,
            scaleY: 0.8,
            duration: 170,
            ease: "Quad.Out",
            onComplete: () => this.destroy()
        });
    }
}
