import Phaser from "phaser";
import GameConfig from "../data/GameConfig.js";
import CharacterFactory, { MALE_CHARACTER } from "../utils/CharacterFactory.js";
import { getHero } from "../data/HeroData.js";

export default class Player extends Phaser.Physics.Arcade.Sprite {

    constructor(scene, x, y, heroId) {

        super(scene, x, y);

        const hero = getHero(heroId || "aether");
        this.heroId = hero.id;
        this.heroName = hero.name;
        this.heroColor = hero.color;

        const character = {
            ...MALE_CHARACTER,
            layers: MALE_CHARACTER.layers.map(key => {
                if (key === "gandalf_player_clothes" && hero.tints.clothes) {
                    return { key, tint: hero.tints.clothes };
                }
                if (key === "gandalf_player_hair" && hero.tints.hair) {
                    return { key, tint: hero.tints.hair };
                }
                return key;
            })
        };

        const { textureKey, frameWidth, frameHeight } = CharacterFactory.build(scene, character);

        this.setTexture(textureKey);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.anims.play("player_idle", true);

        this.setOrigin(0.5, 1);
        this.setDepth(GameConfig.world.height / 2 + 50);
        this.setFlipX(false);

        // =========================
        // PHYSICS
        // =========================

        this.body.setAllowGravity(true);
        this.body.setCollideWorldBounds(true);
        this.body.setSize(12, frameHeight);
        this.body.setMaxVelocityY(GameConfig.player.maxFallSpeed);
        this.body.setDragX(GameConfig.player.friction);
        this.body.setMaxVelocityX(GameConfig.player.walkSpeed);

        // =========================
        // PLAYER STATS
        // =========================

        this.maxHealth = GameConfig.player.maxHealth;
        this.health = this.maxHealth;

        this.maxEnergy = GameConfig.player.maxEnergy;
        this.energy = this.maxEnergy;
        this.energyRegenRate = 10;

        this.level = GameConfig.player.level;
        this.experience = 0;

        this.isAttacking = false;
        this.isDead = false;
        this.invincibleUntil = 0;

        // =========================
        // INPUT
        // =========================

        this.keys = scene.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
            sprint: Phaser.Input.Keyboard.KeyCodes.SHIFT,
            attack: Phaser.Input.Keyboard.KeyCodes.J
        });

        // =========================
        // STATE
        // =========================

        this.facing = 1;
        this.lastFloorY = y;
        this.wasGrounded = true;
        this.stepAccumulator = 0;

        // =========================
        // DASH STATE
        // =========================

        this.dashing = false;
        this.dashDir = 0;
        this.dashEndAt = 0;
        this.dashCooldownUntil = 0;
        this.dashGhostTimer = 0;
        this.lastTap = { left: 0, right: 0 };

        // =========================
        // AIR STATE (for jump/fall poses)
        // =========================

        this.airState = "ground";

        // =========================
        // JUMP FEEL (coyote time + buffer)
        // =========================

        this.coyoteUntil = 0;
        this.bufferUntil = 0;
    }

    update() {

        if (this.isDead) return;

        this.handleDashInput();

        if (this.dashing) {
            this.updateDash();
        } else {
            this.handleMovement();
            this.handleJump();
        }

        this.updateAnimation();

        if (this.body.blocked.down && this.body.onFloor()) {
            this.lastFloorY = this.y;
        }

        this.handleFootsteps();

        // Landing impact on air -> ground transition
        if (!this.wasGrounded && this.body.blocked.down) {

            const fallSpeed = Math.abs(this.body.velocity.y);
            const impact = Math.min(1, fallSpeed / 1200);

            if (this.scene.effects?.createLandingImpact) {
                this.scene.effects.createLandingImpact(this.x, this.y, impact);
            } else if (this.scene.effects?.createDust) {
                this.scene.effects.createDust(this.x, this.y);
            }

            if (this.scene.sfx?.land) {
                this.scene.sfx.land(impact);
            }

            if (fallSpeed > 320) {
                this.squashLand();
            }

            if (impact > 0.7 && this.scene.cameras.main) {
                this.scene.cameras.main.shake(70, 0.003);
            }
        }
        this.wasGrounded = this.body.blocked.down;

        // Slow passive energy regeneration
        if (this.energy < this.maxEnergy) {
            this.energy = Math.min(
                this.maxEnergy,
                this.energy + this.energyRegenRate * (this.scene.game.loop.delta / 1000)
            );
        }
    }

    // Brief squash + stretch on hard landing
    squashLand() {

        this.scene.tweens.killTweensOf(this);

        this.setScale(1.06, 0.94);

        this.scene.tweens.add({
            targets: this,
            scaleX: 1,
            scaleY: 1,
            duration: 160,
            ease: "Quad.Out"
        });
    }

    // =========================
    // FOOTSTEPS
    // =========================

    handleFootsteps() {

        if (!this.body.blocked.down) return;
        if (this.isAttacking) return;

        const speed = Math.abs(this.body.velocity.x);
        if (speed < 40) {
            this.stepAccumulator = 0;
            return;
        }

        const interval = this.keys.sprint.isDown ? 220 : 300;

        this.stepAccumulator += this.scene.game.loop.delta;

        if (this.stepAccumulator >= interval) {
            this.stepAccumulator = 0;
            if (this.scene.sfx?.footstep) {
                this.scene.sfx.footstep(speed / 400);
            }
        }
    }

    // =========================
    // DASH (double-tap A / D)
    // =========================

    handleDashInput() {

        const now = this.scene.time.now;

        if (now < this.dashCooldownUntil) return;

        if (Phaser.Input.Keyboard.JustDown(this.keys.left)) {
            if (now - this.lastTap.left < 260) {
                this.startDash(-1);
                return;
            }
            this.lastTap.left = now;
        }

        if (Phaser.Input.Keyboard.JustDown(this.keys.right)) {
            if (now - this.lastTap.right < 260) {
                this.startDash(1);
            }
            this.lastTap.right = now;
        }
    }

    startDash(dir) {

        if (this.dashing || this.isDead) return;

        this.dashing = true;
        this.dashDir = dir;
        this.facing = dir;

        const playerCfg = GameConfig.player;

        this.dashEndAt = this.scene.time.now + playerCfg.dashDuration;
        this.dashCooldownUntil = this.scene.time.now + playerCfg.dashCooldown;

        // Brief invincibility while dashing
        this.invincibleUntil = this.scene.time.now + playerCfg.dashDuration + 80;

        this.body.setAccelerationX(0);
        this.body.setVelocityX(dir * playerCfg.dashSpeed);
        if (this.body.velocity.y > 0) {
            this.body.setVelocityY(0);
        }

        this.dashGhostTimer = 0;
        this.spawnDashGhost();

        if (this.scene.sfx?.dash) {
            this.scene.sfx.dash();
        }
    }

    updateDash() {

        this.body.setAccelerationX(0);
        this.body.setVelocityX(this.dashDir * GameConfig.player.dashSpeed);

        this.dashGhostTimer += this.scene.game.loop.delta;

        if (this.dashGhostTimer >= 45) {
            this.dashGhostTimer = 0;
            this.spawnDashGhost();
        }

        if (this.scene.time.now >= this.dashEndAt) {
            this.dashing = false;
            this.body.setDragX(GameConfig.player.friction);
        }
    }

    spawnDashGhost() {

        if (this.scene.effects?.createDashEffect) {
            this.scene.effects.createDashEffect(this);
        }
    }

    // =========================
    // MOVEMENT
    // =========================

    handleMovement() {

        if (this.isAttacking) return;

        const playerCfg = GameConfig.player;

        const sprinting = this.keys.sprint.isDown;
        const maxSpeed = sprinting ? playerCfg.sprintSpeed : playerCfg.walkSpeed;

        let dirX = 0;
        if (this.keys.right.isDown) dirX += 1;
        if (this.keys.left.isDown) dirX -= 1;

        if (dirX !== 0) {
            this.body.setAccelerationX(dirX * playerCfg.acceleration);
            this.facing = dirX;
        } else {
            this.body.setAccelerationX(0);
        }

        this.body.setMaxVelocityX(maxSpeed);
    }

    // =========================
    // JUMP
    // =========================

    handleJump() {

        const cfg = GameConfig.player;
        const now = this.scene.time.now;
        const grounded = this.body.blocked.down;

        // Refresh coyote time while on the ground
        if (grounded) {
            this.coyoteUntil = now + cfg.coyoteTime;
        }

        // Buffer the jump press for a short window
        if (Phaser.Input.Keyboard.JustDown(this.keys.jump) || Phaser.Input.Keyboard.JustDown(this.keys.up)) {
            this.bufferUntil = now + cfg.jumpBuffer;
        }

        // Jump if the buffer is active and we're grounded (or within coyote time)
        if (this.bufferUntil > now && (grounded || now < this.coyoteUntil)) {

            this.bufferUntil = 0;
            this.coyoteUntil = 0;

            this.body.setVelocityY(-cfg.jumpVelocity);

            if (this.scene.effects?.createDust) {
                this.scene.effects.createDust(this.x, this.y);
            }
            if (this.scene.sfx?.jump) {
                this.scene.sfx.jump();
            }
        }

        // Variable jump: releasing early cuts upward momentum
        if ((Phaser.Input.Keyboard.JustUp(this.keys.jump) || Phaser.Input.Keyboard.JustUp(this.keys.up))
            && this.body.velocity.y < -150) {

            this.body.setVelocityY(this.body.velocity.y * 0.35);
        }
    }

    // =========================
    // ATTACK
    // =========================

    attack() {

        if (this.isAttacking || this.isDead) return;

        this.isAttacking = true;
        this.anims.play("player_attack", true);
        this.body.setAccelerationX(0);

        if (this.scene.sfx?.attack) {
            this.scene.sfx.attack();
        }

        this.scene.time.delayedCall(400, () => {
            this.isAttacking = false;
            if (this.anims.currentAnim?.key === "player_attack") {
                this.anims.play("player_idle", true);
            }
        });
    }

    // =========================
    // ANIMATION
    // =========================

    updateAnimation() {

        this.setFlipX(this.facing < 0);

        if (this.isAttacking) return;

        if (this.dashing) {
            this.anims.play("player_run", true);
            return;
        }

        const grounded = this.body.blocked.down;

        if (!grounded) {

            const rising = this.body.velocity.y < 0;
            const airState = rising ? "rise" : "fall";

            if (this.airState !== airState) {

                this.airState = airState;

                if (rising) {
                    this.anims.play("player_jump", true);
                } else {
                    // Hold a mid-air descending pose for the fall
                    this.anims.play("player_jump", false, 2);
                    this.anims.pause();
                }
            }

            return;
        }

        this.airState = "ground";

        const speed = Math.abs(this.body.velocity.x);

        if (speed < 20) {
            this.anims.play("player_idle", true);
        } else if (this.keys.sprint.isDown) {
            this.anims.play("player_run", true);
        } else {
            this.anims.play("player_walk", true);
        }
    }

    // =========================
    // COMBAT
    // =========================

    takeDamage(amount) {

        if (this.isDead || this.isInvincible()) return;

        this.health = Math.max(0, this.health - amount);

        this.setTint(0xff5555);
        this.scene.time.delayedCall(120, () => this.clearTint());

        this.invincibleUntil = this.scene.time.now + GameConfig.combat.invincibleTime;

        this.scene.events.emit("player-hurt", this);

        if (this.scene.sfx?.playerHurt) {
            this.scene.sfx.playerHurt();
        }

        this.scene.cameras.main.shake(120, 0.008);

        if (this.scene.effects?.createHitSparks) {
            this.scene.effects.createHitSparks(this.x, this.y - 30);
        }

        if (this.health <= 0) {
            this.die();
        }
    }

    isInvincible() {
        return this.scene.time.now < this.invincibleUntil;
    }

    die() {

        if (this.isDead) return;

        this.isDead = true;
        this.body.setVelocity(0, 0);
        this.body.setAcceleration(0, 0);
        this.setVisible(false);

        if (this.scene.sfx?.death) {
            this.scene.sfx.death();
        }

        this.scene.events.emit("player-death", this);
    }

    respawn() {

        const spawn = this.scene.worldBuilder?.spawn || GameConfig.platformer.spawn;

        this.isDead = false;
        this.health = this.maxHealth;
        this.energy = this.maxEnergy;

        this.setVisible(true);
        this.setPosition(spawn.x, spawn.y);
        this.body.setVelocity(0, 0);
        this.body.setAcceleration(0, 0);
    }

    heal(amount) {

        this.health += amount;
        if (this.health > this.maxHealth)
            this.health = this.maxHealth;
    }

    restoreEnergy(amount) {

        this.energy += amount;
        if (this.energy > this.maxEnergy)
            this.energy = this.maxEnergy;
    }

    consumeEnergy(amount) {

        this.energy -= amount;
        if (this.energy < 0)
            this.energy = 0;
    }
}
