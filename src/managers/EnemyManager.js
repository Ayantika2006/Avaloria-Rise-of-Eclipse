import Phaser from "phaser";
import Enemy from "../entities/Enemy.js";
import GameConfig from "../data/GameConfig.js";

export default class EnemyManager {

    constructor(scene, player) {

        this.scene = scene;
        this.player = player;

        this.enemies = [];

    }

    // =====================================
    // Spawn Initial Enemies at level waypoints
    // =====================================

    createEnemies(spawns) {

        const list = spawns || this.scene.worldBuilder?.enemySpawns || [];

        list.forEach((spawn) => {

            this.spawnEnemy(spawn.x, GameConfig.platformer.groundY - 30, spawn);
        });
    }

    // =====================================
    // Update
    // =====================================

    update() {

        this.enemies.forEach(enemy => {

            if (enemy.active) {

                enemy.update();

            }

        });

    }

    // =====================================
    // Spawn One Enemy
    // =====================================

    spawnEnemy(x, y, config) {

        const enemy = new Enemy(

            this.scene,

            x,

            y,

            config

        );

        enemy.setPlayer(this.player);

        this.enemies.push(enemy);

        // Wire up platform collision + player body collision.
        // Each collider is stored on the enemy so it can be destroyed
        // when the enemy dies — otherwise dead enemies would leak
        // colliders into the physics world forever.
        const platforms = this.scene.worldBuilder?.platforms;
        if (platforms) {
            enemy.platformCollider = this.scene.physics.add.collider(enemy, platforms);
        }
        enemy.playerCollider = this.scene.physics.add.collider(this.player, enemy);

    }

    // =====================================
    // Remove Dead Enemies (and their colliders)
    // =====================================

    cleanup() {

        const dead = this.enemies.filter(enemy => !enemy.active);

        dead.forEach(enemy => {
            if (enemy.playerCollider) {
                this.scene.physics.world.removeCollider(enemy.playerCollider);
                enemy.playerCollider = null;
            }
            if (enemy.platformCollider) {
                this.scene.physics.world.removeCollider(enemy.platformCollider);
                enemy.platformCollider = null;
            }
        });

        this.enemies = this.enemies.filter(
            enemy => enemy.active
        );

    }

    // =====================================
    // Reset all enemies (used on player respawn)
    // =====================================

    resetEnemies() {

        this.enemies.forEach(enemy => {

            if (enemy.active) enemy.destroyEnemy();

        });

        this.enemies = [];

        this.createEnemies();

    }

}
