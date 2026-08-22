import Phaser from "phaser";

import WorldBuilder from "../managers/WorldBuilder.js";
import GameConfig from "../data/GameConfig.js";
import HUD from "../ui/HUD.js";
import Player from "../entities/Player.js";
import EffectsManager from "../managers/EffectsManager.js";
import EnemyManager from "../managers/EnemyManager.js";
import CombatSystem from "../systems/CombatSystem.js";
import SfxManager from "../managers/SfxManager.js";
import AudioManager from "../managers/AudioManager.js";

export default class CityScene extends Phaser.Scene {

    constructor() {

        super("CityScene");

    }

    create() {

        // =====================================
        // World Bounds
        // =====================================

        this.physics.world.setBounds(
            0,
            0,
            GameConfig.world.width,
            GameConfig.world.height
        );

        this.cameras.main.setBounds(
            0,
            0,
            GameConfig.world.width,
            GameConfig.world.height
        );

        // =====================================
        // Generate World
        // =====================================

        this.worldBuilder = new WorldBuilder(this);
        this.worldBuilder.build();

        // =====================================
        // Ambient music (owned by AudioManager so
        // scene changes can never duplicate it)
        // =====================================

        AudioManager.playMusic(this);

        // =====================================
        // Procedural SFX
        // =====================================

        this.sfx = new SfxManager(this);

        // =====================================
        // Hero
        // =====================================

        const spawn = this.worldBuilder.spawn;

        const heroId = this.registry.get("hero")
            || localStorage.getItem("avaloria_hero")
            || "aether";

        this.player = new Player(this, spawn.x, spawn.y, heroId);

        // =====================================
        // Effects
        // =====================================

        this.effects = new EffectsManager(this);
        this.effects.createHeroAura(this.player);

        // =====================================
        // Enemies
        // =====================================

        this.enemyManager = new EnemyManager(this, this.player);
        this.enemyManager.createEnemies();

        // =====================================
        // Combat
        // =====================================

        this.combat = new CombatSystem(this, this.player, this.enemyManager);

        // =====================================
        // HUD
        // =====================================

        this.hud = new HUD(this, this.player);

        // =====================================
        // Collisions
        // =====================================

        this.physics.add.collider(this.player, this.worldBuilder.platforms);

        // =====================================
        // Overlaps: collectibles + goal
        // =====================================

        this.physics.add.overlap(
            this.player,
            this.worldBuilder.collectibles,
            this.collectOre,
            null,
            this
        );

        this.physics.add.overlap(
            this.player,
            this.worldBuilder.goal,
            this.reachGoal,
            null,
            this
        );

        // =====================================
        // Pause (ESC / P)
        // =====================================

        this.pauseKeys = this.input.keyboard.addKeys({
            esc: Phaser.Input.Keyboard.KeyCodes.ESC,
            p: Phaser.Input.Keyboard.KeyCodes.P
        });

        // =====================================
        // Camera
        // =====================================

        this.cameras.main.startFollow(
            this.player,
            true,
            GameConfig.camera.lerpX,
            GameConfig.camera.lerpY
        );

        this.cameras.main.setZoom(GameConfig.camera.zoom);
        this.cameras.main.setFollowOffset(0, -90);

        // =====================================
        // Screen-space HUD
        // =====================================

        // scrollFactor(0) elements are still scaled around the camera's
        // centre point by the camera zoom, which drags the HUD off the
        // top-left edge of the screen. Every HUD element is wrapped in a
        // container that is counter-scaled by 1/zoom and counter-shifted by
        // origin * (1 - 1/zoom), so each element's coordinates map straight
        // onto screen pixels. anchorHUD() recomputes this every frame from
        // the live camera state, keeping the HUD pinned to the top-left of
        // the actual viewport regardless of camera scroll, zoom or resize.

        // Safe margins (screen px) kept between the HUD frame and the
        // viewport edges.
        this.hudMargin = { x: 20, y: 20 };

        this.hudRoot = this.add.container(0, 0);
        this.hudRoot.setScrollFactor(0);
        this.hudRoot.setDepth(1000);

        this.hudRoot.add(this.hud.elements);

        // The damage vignette is a 1920x1080 full-screen overlay: inside the
        // counter-scaled container its local box must cover screen 0..1920 x
        // 0..1080, which (screen = margin + local) means local centre 940,520.
        this.hud.damageFlash.setPosition(940, 520).setDisplaySize(1920, 1080);

        this.anchorHUD();

        // =====================================
        // Events
        // =====================================

        // Persistent scene listeners are registered once per scene instance so
        // restarting the scene never stacks duplicate handlers that would fire
        // multiple Game Over transitions after a few retries.
        if (!this._lifecycleRegistered) {
            this._lifecycleRegistered = true;

            this.events.on("player-death", this.onPlayerDeath, this);
            this.events.on("player-hurt", this.onPlayerHurt, this);
            this.events.on("enemy-killed", this.onEnemyKilled, this);
        }
    }

    // =====================================
    // Collectible pickup
    // =====================================

    collectOre(player, ore) {

        if (!ore.active) return;

        ore.disableBody(true, true);

        this.hud.crystals += 1;
        this.hud.credits += 5;

        this.sfx.collect();

        if (this.effects?.createDust) {
            this.effects.createDust(ore.x, ore.y);
        }

        if (this.hud.crystals >= this.worldBuilder.collectiblesTotal) {
            this.unlockPortal();
        }
    }

    // =====================================
    // Portal unlock (all ores collected)
    // =====================================

    unlockPortal() {

        const goal = this.worldBuilder.goal;

        if (!goal || !goal.portalLocked) return;

        goal.portalLocked = false;
        goal.clearTint();

        if (goal.lockGroup) {
            this.tweens.killTweensOf(goal.lockGroup);
            goal.lockGroup.destroy();
            goal.lockGroup = null;
        }

        this.sfx.portal();

        if (this.effects?.createCollectBurst) {
            this.effects.createCollectBurst(goal.x, goal.y - 50, 0x00f5ff);
            this.effects.createCollectBurst(goal.x, goal.y - 50, 0xffffff);
        }

        for (let i = 0; i < 3; i++) {
            this.time.delayedCall(i * 130, () => {
                const ring = this.add.circle(goal.x, goal.y - 50, 8, 0x00f5ff, 0.5);
                this.tweens.add({
                    targets: ring,
                    radius: 100 + i * 24,
                    alpha: 0,
                    duration: 500,
                    ease: "Quad.Out",
                    onComplete: () => ring.destroy()
                });
            });
        }

        if (this.hud.objectiveText) {
            this.hud.objectiveText.setText("PORTAL UNLOCKED");
            this.hud.objectiveText.setColor("#32FF7E");
            this.time.delayedCall(2200, () => {
                if (this.hud.objectiveText) {
                    this.hud.objectiveText.setText(this.hud.objectiveDefault);
                    this.hud.objectiveText.setColor("#FFFFFF");
                }
            });
        }
    }

    // =====================================
    // Goal reached
    // =====================================

    reachGoal(player, goal) {

        if (this.victoryShown) return;

        if (goal.portalLocked) {
            this.sfx.deny();

            const now = this.time.now;
            if (!this.lastDenyAt || now - this.lastDenyAt > 900) {
                this.lastDenyAt = now;

                const hint = this.add.text(
                    goal.x,
                    goal.y - 150,
                    "PORTAL LOCKED — collect all ores",
                    {
                        fontFamily: "Orbitron",
                        fontSize: "18px",
                        color: "#ff5566",
                        stroke: "#2a0a0a",
                        strokeThickness: 4
                    }
                ).setOrigin(0.5).setDepth(1000);

                this.tweens.add({
                    targets: hint,
                    y: hint.y - 30,
                    alpha: 0,
                    duration: 900,
                    ease: "Quad.Out",
                    onComplete: () => hint.destroy()
                });
            }
            return;
        }

        this.victoryShown = true;
        player.body.setVelocity(0, 0);
        player.body.setAcceleration(0, 0);

        this.cameras.main.fadeOut(600, 0, 0, 0);

        this.cameras.main.once("camerafadeoutcomplete", () => {
            this.scene.start("VictoryScene", {
                crystals: this.hud.crystals,
                credits: this.hud.credits,
                totalOres: this.worldBuilder.collectiblesTotal
            });
        });
    }

    // =====================================
    // Death / respawn
    // =====================================

    onPlayerDeath() {

        // Once the goal is reached the victory flow is already in motion; a
        // death that lands during the transition must not redirect to the
        // Game Over screen.
        if (this.victoryShown) return;

        this.time.delayedCall(900, () => {

            this.scene.start("GameOverScene", {
                crystals: this.hud?.crystals || 0,
                credits: this.hud?.credits || 0,
                totalOres: this.worldBuilder?.collectiblesTotal || 0,
                hero: this.player?.heroName || "Aether"
            });
        });
    }

    onPlayerHurt() {

        if (this.hud?.flashDamage) {
            this.hud.flashDamage();
        }
    }

    onEnemyKilled(x, y) {

        if (this.sfx?.enemyDeath) {
            this.sfx.enemyDeath();
        }

        if (this.effects?.createExplosion) {
            this.effects.createExplosion(x, y);
        }
    }

    // =====================================
    // Update loop
    // =====================================

    update() {

        // Pause toggle
        if (Phaser.Input.Keyboard.JustDown(this.pauseKeys.esc) ||
            Phaser.Input.Keyboard.JustDown(this.pauseKeys.p)) {
            if (!this.scene.isActive("PauseScene")) {
                this.scene.pause();
                this.scene.launch("PauseScene");
            }
            return;
        }

        // Fall death
        if (this.player.active && !this.player.isDead && this.player.y > GameConfig.platformer.killY) {
            this.player.die();
        }

        this.player.update();
        this.hud.update();
        this.enemyManager.update();
        this.enemyManager.cleanup();
        this.combat.update();

        this.updateCameraLookAhead();
        this.anchorHUD();
    }

    // =====================================
    // Screen-space HUD anchor
    // =====================================

    // Positions/scales the HUD container from the live camera state so the
    // HUD always sits in the top-left of the actual viewport. scrollFactor(0)
    // objects are still scaled around the camera's centre point by the camera
    // zoom; counter-scaling by 1/zoom and counter-shifting by origin*(1-1/zoom)
    // maps every HUD element's own coordinates directly onto screen pixels.
    anchorHUD() {

        if (!this.hudRoot || !this.cameras) return;

        const cam = this.cameras.main;
        const zoom = cam.zoomX;

        const ox = cam.width * cam.originX;
        const oy = cam.height * cam.originY;

        // The container position is itself scaled by the camera zoom, so the
        // margin is divided by zoom to keep it an exact, zoom-independent
        // screen-pixel offset.
        this.hudRoot.setPosition(
            ox * (1 - 1 / zoom) + this.hudMargin.x / zoom,
            oy * (1 - 1 / zoom) + this.hudMargin.y / zoom
        );

        this.hudRoot.setScale(1 / zoom);
    }

    // =====================================
    // Camera look-ahead
    // =====================================

    updateCameraLookAhead() {

        const cam = this.cameras.main;
        const p = this.player;

        if (!p || !p.active) return;

        const maxSpeed = GameConfig.player.walkSpeed;
        const moving = Phaser.Math.Clamp(p.body.velocity.x / maxSpeed, -1, 1);

        const look = Phaser.Math.Clamp(p.facing * 0.35 + moving * 0.65, -1, 1)
            * GameConfig.camera.lookAhead;

        const next = Phaser.Math.Linear(cam.followOffset.x || 0, look, 0.08);

        cam.setFollowOffset(next, -90);
    }
}
