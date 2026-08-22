const GameConfig = {

    // ==========================================
    // GAME
    // ==========================================

    game: {

        title: "Avaloria: Rise of Eclipse",

        version: "0.1.0 Alpha",

        width: 1920,

        height: 1080,

        fps: 60

    },



    // ==========================================
    // PLAYER
    // ==========================================

    player: {

        maxHealth: 100,

        maxEnergy: 100,

        walkSpeed: 260,

        sprintSpeed: 340,

        acceleration: 3000,

        friction: 2200,

        jumpVelocity: 950,

        maxFallSpeed: 1600,

        dashSpeed: 700,

        dashCooldown: 900,

        dashDuration: 180,

        coyoteTime: 120,

        jumpBuffer: 130,

        level: 1

    },



    // ==========================================
    // CAMERA
    // ==========================================

    camera: {

        zoom: 1.25,

        lerpX: 0.12,

        lerpY: 0.12,

        lookAhead: 130

    },



    // ==========================================
    // WORLD
    // ==========================================

    world: {

        width: 8000,

        height: 1600,

        district: "Verdant Vale"

    },



    // ==========================================
    // PLATFORMER
    // ==========================================

    platformer: {

        groundY: 1000,

        killY: 1500,

        gravity: 2200,

        jumpVelocity: 950,

        maxFallSpeed: 1600,

        spawn: {
            x: 180,
            y: 900
        },

        platformEdgePadding: 24

    },



    // ==========================================
    // COMBAT
    // ==========================================

    combat: {

        meleeDamage: 20,

        rangedDamage: 10,

        criticalChance: 0.15,

        criticalMultiplier: 2,

        invincibleTime: 500,

        attackDistance: 90,

        energyCost: 10,

        attackDuration: 350

    },



    // ==========================================
    // ENEMIES
    // ==========================================

    enemies: {

        normalHealth: 40,

        eliteHealth: 120,

        bossHealth: 1000,

        normalDamage: 10,

        eliteDamage: 18,

        bossDamage: 30

    },



    // ==========================================
    // EXPERIENCE
    // ==========================================

    experience: {

        baseXP: 100,

        growthMultiplier: 1.25

    },



    // ==========================================
    // CITY
    // ==========================================

    city: {

        buildingCount: 80,

        npcCount: 40,

        droneCount: 12,

        trafficCount: 20

    },



    // ==========================================
    // AUDIO
    // ==========================================

    audio: {

        master: 1,

        music: 0.7,

        sfx: 0.9,

        ui: 0.8

    },



    // ==========================================
    // UI
    // ==========================================

    ui: {

        buttonWidth: 340,

        buttonHeight: 70,

        animationSpeed: 180

    }

};

export default GameConfig;