import Phaser from "phaser";
import GameConfig from "../data/GameConfig.js";

// ============================================================
// WorldBuilder
//
// Handcrafted, layered "Verdant Vale" environment built only
// from the GandalfHardcore packs. Everything is placed from
// explicit tables (no random scattering), every sprite is
// anchored so its base sits exactly on the ground, and the
// layout is validated at build time with an overlap check.
//
// Ground + platform art is generated at runtime by extracting
// the real grass/dirt frames from the Gandalf tilesheets, so
// the terrain always matches the pack.
// ============================================================

const DEPTH = {
    SKY: 0,
    PARALLAX_1: 1,
    PARALLAX_2: 2,
    PARALLAX_3: 3,
    PARALLAX_4: 4,
    PARALLAX_5: 5,
    WATER: 5.8,
    LANDMARK: 5.2,
    HILLS: 6,
    TREE_STRIP: 6.2,
    TREES: 7,
    GROUND: 8,
    GROUND_DETAIL: 8.1,
    GROUND_STRATA: 8.15,
    PLATFORMS: 9,
    ROCKS: 9.5,
    PROPS_BACK: 9.2,
    PROPS: 10,
    GLOW: 9.9,
    COLLECTIBLES: 20,
    GOAL: 30,
    ENEMY: 40,
    PLAYER: 850,
    VIGNETTE: 950
};

const WORLD_W = GameConfig.world.width;
const WORLD_H = GameConfig.world.height;
const GROUND_Y = GameConfig.platformer.groundY;
const EARTH_BOTTOM = WORLD_H;

// ------------------------------------------------------------
// Terrain
// ------------------------------------------------------------

// Jumpable platforms. Physics (gravity 2200, jump 950 -> apex ~205px):
//  - Single-layer platforms top at 830-870 so their ore (top-28) is
//    reachable straight from the ground (max ~158px rise).
//  - The climb tower is a strict staircase: steps <= 70px up with
//    overlapping edges, ending on a bonus platform with its own ore.
const PLATFORMS = [
    // Climb tower (mid-map challenge) --------------------------------
    { x: 2600, top: 845, w: 170 },   // tower base  (ore reachable from ground)
    { x: 2780, top: 775, w: 160 },   // +70
    { x: 2950, top: 705, w: 160 },   // +70
    { x: 3110, top: 635, w: 160 },   // +70
    { x: 3260, top: 520, w: 150 },   // tower top / bonus ore

    // Single-layer meadow platforms ---------------------------------
    // (no platform over the spawn camp tent; none in the village finale)
    { x: 1050, top: 845, w: 220 },
    { x: 1500, top: 860, w: 200 },
    { x: 1950, top: 840, w: 220 },
    { x: 2400, top: 865, w: 240 },
    { x: 3650, top: 830, w: 200 },
    { x: 4250, top: 855, w: 240 },
    { x: 4850, top: 870, w: 240 },
    { x: 5050, top: 845, w: 200 },
    { x: 5450, top: 855, w: 220 },
    { x: 6000, top: 865, w: 240 },
    { x: 6600, top: 840, w: 220 }
];

// Gentle, walkable ridges on top of the flat ground
const RIDGES = [
    { x: 2600, w: 320 },
    { x: 5800, w: 380 }
];

// ------------------------------------------------------------
// Backdrop / atmosphere
// ------------------------------------------------------------

// Rolling hills silhouettes behind the trees (non-collidable)
const HILLS = [
    { x: 450,  w: 420 },
    { x: 1350, w: 460 },
    { x: 2800, w: 540 },
    { x: 6100, w: 560 }
];

// Pine "forest line" strips placed behind the single trees
const TREE_STRIPS = [
    { key: "gandalf_pine_forest", x: 1350, scale: 1.4 },
    { key: "gandalf_pine_trees",  x: 3350, scale: 1.2 },
    { key: "gandalf_pine_forest", x: 6050, scale: 1.4 }
];

// ------------------------------------------------------------
// Hand-placed decor. Origins are all bottom-centered (base on
// the ground) unless overridden; spacing was computed so no
// two sprites in the same layer overlap.
// ------------------------------------------------------------

const TREES = [
    { key: "gandalf_birch",           x: 300,  scale: 2.4 },
    { key: "gandalf_tree",            x: 680,  scale: 1.8 },
    { key: "gandalf_pine",            x: 1120, scale: 2.6 },
    { key: "gandalf_birch_2",         x: 1500, scale: 2.2 },
    { key: "gandalf_weeping_willow",  x: 1880, scale: 2.0 },
    { key: "gandalf_birch_3",         x: 2280, scale: 2.3 },
    { key: "gandalf_flower_tree",     x: 2540, scale: 2.2 },
    { key: "gandalf_tree",            x: 2960, scale: 1.7 },
    { key: "gandalf_pine",            x: 3420, scale: 2.5 },
    { key: "gandalf_tree_2",          x: 3900, scale: 1.6 },
    { key: "gandalf_pine",            x: 4370, scale: 2.4 },
    { key: "gandalf_weeping_willow",  x: 4820, scale: 2.1 },
    { key: "gandalf_flower_tree",     x: 5210, scale: 2.2 },
    { key: "gandalf_weeping_willow",  x: 5600, scale: 2.0 },
    { key: "gandalf_pine",            x: 6060, scale: 2.3 },
    { key: "gandalf_birch_2",         x: 6390, scale: 2.2 },
    { key: "gandalf_pine",            x: 6720, scale: 2.4 },
    { key: "gandalf_birch_2",         x: 7000, scale: 2.0 }
];

// Large structures / wide props drawn behind the front row
const PROPS_BACK = [
    { key: "gandalf_cooking_area",    x: 250,  scale: 1.2 },
    { key: "gandalf_boat",            x: 5600, scale: 1.1 },
    { key: "gandalf_decor",           x: 7920, scale: 1.1, oy: 511 / 544 }
];

// Foreground props / set pieces (camp, workshop, shrine, path)
const PROPS = [
    { key: "gandalf_statue",          x: 300,  scale: 2.2 },
    { key: "gandalf_tent",            x: 520,  scale: 2.0 },
    { key: "gandalf_campfire_sheet",  x: 700,  scale: 2.4, anim: "campfire_anim" },
    { key: "gandalf_torch",           x: 820,  scale: 2.0, anim: "torch_anim" },
    { key: "gandalf_small_tent",      x: 980,  scale: 2.0 },
    { key: "gandalf_wheat",           x: 1320, scale: 1.6 },
    { key: "gandalf_torch",           x: 1750, scale: 1.8, anim: "torch_anim" },
    { key: "gandalf_altar",           x: 1960, scale: 1.6 },
    { key: "gandalf_torch",           x: 2150, scale: 1.8, anim: "torch_anim" },
    { key: "gandalf_wheat",           x: 2450, scale: 1.6 },
    { key: "gandalf_bonsai",          x: 2760, scale: 1.5 },
    { key: "gandalf_garden_decor",    x: 3040, scale: 1.5 },
    { key: "gandalf_bonsai",          x: 3300, scale: 1.5 },
    { key: "gandalf_campfire_sheet",  x: 3700, scale: 2.4, anim: "campfire_anim" },
    { key: "gandalf_furnace_sawmill", x: 4060, scale: 1.4 },
    { key: "gandalf_altar",           x: 4520, scale: 1.6 },
    { key: "gandalf_torch",           x: 4690, scale: 1.8, anim: "torch_anim" },
    { key: "gandalf_statue",          x: 5450, scale: 2.2 },
    { key: "gandalf_bonsai",          x: 5630, scale: 1.5 },
    { key: "gandalf_wheat",           x: 5950, scale: 1.6 },
    { key: "gandalf_wheat",           x: 6420, scale: 1.6 },
    { key: "gandalf_bonsai",          x: 6720, scale: 1.5 },
    { key: "gandalf_torch",           x: 6870, scale: 1.8, anim: "torch_anim" },
    { key: "gandalf_tent",            x: 7060, scale: 1.9 },
    { key: "gandalf_campfire_sheet",  x: 7240, scale: 2.4, anim: "campfire_anim" },
    { key: "gandalf_torch",           x: 7360, scale: 1.8, anim: "torch_anim" },
    { key: "gandalf_statue",          x: 7520, scale: 2.2 },
    { key: "gandalf_torch",           x: 7680, scale: 1.8, anim: "torch_anim" }
];

// Small boulders from the "Other Tiles" sheets (verified cells: row 0
// cell 6, row 2 cell 16, row 5 cells 25/26). Every position was
// computed against the real frame widths of the foreground props so
// each boulder sits in an open meadow gap (>=8px clear each side).
const ROCKS = [
    { key: "gandalf_rocks_sheet_2", frame: 6,  x: 110,  scale: 1.4 },
    { key: "gandalf_rocks_sheet",   frame: 16, x: 165,  scale: 1.2 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 1080, scale: 1.4 },
    { key: "gandalf_rocks_sheet_2", frame: 26, x: 2212, scale: 1.3 },
    { key: "gandalf_rocks_sheet_2", frame: 26, x: 4360, scale: 1.3 },
    { key: "gandalf_rocks_sheet_2", frame: 16, x: 4795, scale: 1.3 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 5334, scale: 1.4 },
    { key: "gandalf_rocks_sheet",   frame: 16, x: 5712, scale: 1.4 },
    { key: "gandalf_rocks_sheet",   frame: 6,  x: 6804, scale: 1.3 },
    { key: "gandalf_rocks_sheet_2", frame: 16, x: 7419, scale: 1.2 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 7620, scale: 1.2 },
    { key: "gandalf_rocks_sheet_2", frame: 6,  x: 7860, scale: 1.3 }
];

// Warm light pools placed at every torch / campfire flame and around
// the goal portal. Tints match fire orange and arcane violet.
const GLOWS = [
    { x: 700,  y: 858, r: 190, tint: 0xffb45e, key: "campfire" },
    { x: 820,  y: 758, r: 150, tint: 0xffc878, key: "torch" },
    { x: 1750, y: 758, r: 140, tint: 0xffc878, key: "torch" },
    { x: 2150, y: 758, r: 140, tint: 0xffc878, key: "torch" },
    { x: 3700, y: 858, r: 190, tint: 0xffb45e, key: "campfire" },
    { x: 4690, y: 758, r: 140, tint: 0xffc878, key: "torch" },
    { x: 6870, y: 758, r: 140, tint: 0xffc878, key: "torch" },
    { x: 7240, y: 858, r: 190, tint: 0xffb45e, key: "campfire" },
    { x: 7360, y: 758, r: 140, tint: 0xffc878, key: "torch" },
    { x: 7680, y: 758, r: 140, tint: 0xffc878, key: "torch" },
    { x: 7800, y: 958, r: 230, tint: 0xb06cff, key: "portal" }
];

// Ground-collected ores (sit on the grass)
const GROUND_ORES = [
    360, 500, 800, 1300, 2050, 2620, 3180, 3720, 4300, 4800, 5360, 5880, 6440, 7000, 7450, 7700
];

// Boulders buried in the earth wall below the playable surface. They sit
// behind every foreground layer (depth 8.15) and break up the flat soil.
// y stays inside the on-screen dirt band (1000..1424) so every rock reads
// in normal camera framing. Outcrop rocks sit at the grass line and poke
// up through it, half-buried like bedrock breaking the sod.
const EMBEDDED = [
    { key: "gandalf_rocks_sheet",   frame: 6,  x: 380,  y: 1180, scale: 2.6 },
    { key: "gandalf_rocks_sheet_2", frame: 16, x: 700,  y: 1320, scale: 2.4 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 1050, y: 1100, scale: 2.8 },
    { key: "gandalf_rocks_sheet_2", frame: 26, x: 1400, y: 1290, scale: 2.5 },
    { key: "gandalf_rocks_sheet",   frame: 16, x: 1700, y: 1140, scale: 3.0 },
    { key: "gandalf_rocks_sheet_2", frame: 6,  x: 2050, y: 1360, scale: 2.4 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 2400, y: 1200, scale: 2.8 },
    { key: "gandalf_rocks_sheet_2", frame: 16, x: 2700, y: 1340, scale: 2.5 },
    { key: "gandalf_rocks_sheet",   frame: 6,  x: 3050, y: 1120, scale: 3.0 },
    { key: "gandalf_rocks_sheet_2", frame: 26, x: 3400, y: 1300, scale: 2.6 },
    { key: "gandalf_rocks_sheet",   frame: 16, x: 3750, y: 1180, scale: 2.4 },
    { key: "gandalf_rocks_sheet_2", frame: 6,  x: 4100, y: 1350, scale: 2.8 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 4450, y: 1090, scale: 2.6 },
    { key: "gandalf_rocks_sheet_2", frame: 16, x: 4800, y: 1280, scale: 3.0 },
    { key: "gandalf_rocks_sheet",   frame: 6,  x: 5150, y: 1160, scale: 2.5 },
    { key: "gandalf_rocks_sheet_2", frame: 26, x: 5500, y: 1330, scale: 2.7 },
    { key: "gandalf_rocks_sheet",   frame: 16, x: 5850, y: 1210, scale: 2.4 },
    { key: "gandalf_rocks_sheet_2", frame: 6,  x: 6200, y: 1380, scale: 2.6 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 6550, y: 1130, scale: 2.9 },
    { key: "gandalf_rocks_sheet_2", frame: 16, x: 6900, y: 1310, scale: 2.5 },
    { key: "gandalf_rocks_sheet",   frame: 6,  x: 7250, y: 1190, scale: 2.7 },
    { key: "gandalf_rocks_sheet_2", frame: 26, x: 7600, y: 1360, scale: 2.5 },
    { key: "gandalf_rocks_sheet_2", frame: 16, x: 120,  y: 1012, scale: 2.8 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 1250, y: 1010, scale: 3.2 },
    { key: "gandalf_rocks_sheet_2", frame: 6,  x: 1950, y: 1012, scale: 2.6 },
    { key: "gandalf_rocks_sheet",   frame: 16, x: 2600, y: 1010, scale: 3.0 },
    { key: "gandalf_rocks_sheet_2", frame: 26, x: 3150, y: 1012, scale: 2.7 },
    { key: "gandalf_rocks_sheet",   frame: 6,  x: 3550, y: 1010, scale: 3.1 },
    { key: "gandalf_rocks_sheet_2", frame: 16, x: 4350, y: 1012, scale: 2.6 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 5100, y: 1010, scale: 3.0 },
    { key: "gandalf_rocks_sheet_2", frame: 6,  x: 5750, y: 1012, scale: 2.8 },
    { key: "gandalf_rocks_sheet",   frame: 16, x: 6400, y: 1010, scale: 3.2 },
    { key: "gandalf_rocks_sheet_2", frame: 26, x: 7000, y: 1012, scale: 2.7 },
    { key: "gandalf_rocks_sheet",   frame: 25, x: 7450, y: 1010, scale: 3.0 }
];

const ENEMY_SPAWNS = [
    { x: 1280, range: 170 },
    { x: 1730, range: 160 },
    { x: 2330, range: 180 },
    { x: 2880, range: 170 },
    { x: 3380, range: 170 },
    { x: 3980, range: 180 },
    { x: 4480, range: 170 },
    { x: 5030, range: 170 },
    { x: 5580, range: 170 },
    { x: 6130, range: 180 },
    { x: 6680, range: 170 },
    { x: 7280, range: 170 }
];

// ------------------------------------------------------------
// Textures generated from the Gandalf tilesheets.
// Cell indices were verified cell-by-cell in the browser:
//  - Floor Tiles1.png is 9 cols x 18 rows; row 0 is the solid
//    grass top (cols 1-3 fully opaque).
//  - BG Dirt1.png is 6 cols x 4 rows; only some cells are solid
//    dirt (col 1 and several others are transparent). We use the
//    >=95% opaque cells only.
// ------------------------------------------------------------

const TILE = 32;
const PLATFORM_H = 40;
const GRASS_CELLS = [1, 2, 3];   // Floor Tiles1 row 0, cols 1-3
const DIRT_CELLS = [6, 8, 9, 10, 12, 15, 18, 20, 21, 22]; // BG Dirt1 solid cells
const FLOOR_COLS = 9;
const DIRT_COLS = 6;

export default class WorldBuilder {

    constructor(scene) {
        this.scene = scene;
        this.W = WORLD_W;
        this.enemySpawns = ENEMY_SPAWNS;
    }

    build() {
        this._makeGroundTexture();
        this._makePlatformTexture();
        this._drawSky();
        this._drawBackdrop();
        this._drawCastleLandmark();
        this._buildLake();
        this._drawHills();
        this._drawTreeStrips();
        this._drawTrees();
        this._buildGround();
        this._buildRidges();
        this._buildEmbeddedRocks();
        this._buildPlatforms();
        this._drawPropsBack();
        this._drawProps();
        this._buildRocks();
        this._buildLighting();
        this._scatterGrass();
        this._buildAmbience();
        this._buildCollectibles();
        this._buildGoal();
        this._assertNoOverlaps();

        this.spawn = {
            x: GameConfig.platformer.spawn.x,
            y: GROUND_Y
        };
    }

    // ============================================================
    // Generated ground / platform textures
    // ============================================================

    _makeGroundTexture() {
        const s = this.scene;

        if (s.textures.exists("avaloria_ground")) return;

        const earthH = EARTH_BOTTOM - GROUND_Y;

        const tex = s.textures.createCanvas("avaloria_ground", 96, earthH);
        const ctx = tex.getContext();
        const floorSrc = s.textures.get("gandalf_ground").getSourceImage();
        const dirtSrc = s.textures.get("gandalf_dirt").getSourceImage();

        // Grass surface: three adjacent grass-top cells (row 0)
        for (let k = 0; k < 3; k++) {
            const cell = GRASS_CELLS[k % GRASS_CELLS.length];
            const row = Math.floor(cell / FLOOR_COLS);
            const col = cell % FLOOR_COLS;
            ctx.drawImage(floorSrc, col * TILE, row * TILE, TILE, TILE, k * TILE, 0, TILE, TILE);
        }

        // Soil: solid dirt cells all the way down
        let y = TILE;
        let i = 0;
        while (y < earthH) {
            const cell = DIRT_CELLS[i % DIRT_CELLS.length];
            const row = Math.floor(cell / DIRT_COLS);
            const col = cell % DIRT_COLS;
            const h = Math.min(TILE, earthH - y);
            for (let k = 0; k < 3; k++) {
                ctx.drawImage(dirtSrc, col * TILE, row * TILE, TILE, h, k * TILE, y, TILE, h);
            }
            y += TILE;
            i++;
        }

        // Organic strata so the soil reads as layered earth instead of a
        // flat wall: warm topsoil, wavy dark subsoil bands fading to a
        // deeper base, and scattered pebbles for soil texture. The wave
        // period divides 96 so the pattern tiles seamlessly side by side.
        const wave = (x, phase, amp) => amp * Math.sin((x + phase) / 96 * Math.PI * 4);

        ctx.fillStyle = "rgba(206, 168, 118, 0.18)";
        ctx.fillRect(0, TILE, 96, 48);

        const bands = [
            { y: 96,  amp: 8,  alpha: 0.20 },
            { y: 176, amp: 14, alpha: 0.30 },
            { y: 256, amp: 10, alpha: 0.40 },
            { y: 336, amp: 16, alpha: 0.50 },
            { y: 416, amp: 12, alpha: 0.60 }
        ];
        bands.forEach((b) => {
            ctx.fillStyle = `rgba(26, 18, 10, ${b.alpha})`;
            for (let x = 0; x < 96; x++) {
                const yy = Math.round(b.y + wave(x, b.y, b.amp));
                ctx.fillRect(x, yy, 1, 72);
            }
        });

        // Scattered soil speckles (deterministic, tiles every 96px)
        let seed = 1337;
        const next = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
        for (let i = 0; i < 460; i++) {
            const x = Math.floor(next() * 96);
            const y = TILE + Math.floor(next() * (earthH - TILE));
            const dark = next() > 0.5;
            ctx.fillStyle = dark
                ? `rgba(30, 22, 12, ${0.08 + next() * 0.12})`
                : `rgba(200, 170, 130, ${0.06 + next() * 0.10})`;
            ctx.fillRect(x, y, 2, 2);
        }

        tex.refresh();
    }

    _makePlatformTexture() {
        const s = this.scene;

        if (s.textures.exists("avaloria_platform")) return;

        const tex = s.textures.createCanvas("avaloria_platform", 96, PLATFORM_H);
        const ctx = tex.getContext();
        const floorSrc = s.textures.get("gandalf_ground").getSourceImage();
        const dirtSrc = s.textures.get("gandalf_dirt").getSourceImage();

        // Grass-topped block body
        for (let k = 0; k < 3; k++) {
            const cell = GRASS_CELLS[k % GRASS_CELLS.length];
            const row = Math.floor(cell / FLOOR_COLS);
            const col = cell % FLOOR_COLS;
            ctx.drawImage(floorSrc, col * TILE, row * TILE, TILE, TILE, k * TILE, 0, TILE, TILE);
        }
        // Dirt underhang (bottom sliver of a solid dirt cell)
        const under = PLATFORM_H - TILE;
        const dirtCell = DIRT_CELLS[0];
        const dRow = Math.floor(dirtCell / DIRT_COLS);
        const dCol = dirtCell % DIRT_COLS;
        for (let k = 0; k < 3; k++) {
            ctx.drawImage(dirtSrc, dCol * TILE, dRow * TILE + TILE - under, TILE, under, k * TILE, TILE, TILE, under);
        }

        tex.refresh();
    }

    // ============================================================
    // Sky
    // ============================================================

    _drawSky() {
        const s = this.scene;
        const g = s.add.graphics().setDepth(DEPTH.SKY);

        g.fillGradientStyle(0x6db3e8, 0x9fd8f2, 0xc9ecf0, 0xedf7f5, 1);
        g.fillRect(0, 0, this.W, GROUND_Y);

        if (s.textures.exists("gandalf_sun")) {
            s.add.image(WORLD_W * 0.08, 200, "gandalf_sun")
                .setDepth(DEPTH.SKY + 1)
                .setScrollFactor(0.08, 0)
                .setScale(2.6);
        }

        const cloudKeys = ["gandalf_cloud_4", "gandalf_cloud_1", "gandalf_cloud_3", "gandalf_cloud_2", "gandalf_cloud_6"];
        const clouds = [
            [250, 150, 0.12, 0.8], [1100, 220, 0.16, 1.0], [2000, 130, 0.20, 0.9],
            [2900, 240, 0.13, 1.1], [3800, 160, 0.22, 0.8], [4700, 210, 0.15, 1.0],
            [5600, 140, 0.19, 0.9], [6500, 230, 0.13, 1.1], [7400, 170, 0.17, 0.8]
        ];
        clouds.forEach(([x, y, factor, scale], i) => {
            const cloud = s.add.image(x, y, cloudKeys[i % cloudKeys.length])
                .setDepth(DEPTH.SKY + 2)
                .setScrollFactor(factor, 0)
                .setAlpha(0.9)
                .setScale(scale);

            s.tweens.add({
                targets: cloud,
                y: y + 16,
                duration: 2600 + i * 340,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
            });
        });

        const birdKeys = ["gandalf_bird_1", "gandalf_bird_2"];
        const birds = [
            [1500, 300, 0.28], [3200, 340, 0.30], [4800, 280, 0.26], [6300, 330, 0.32]
        ];
        birds.forEach(([x, y, factor], i) => {
            const bird = s.add.image(x, y, birdKeys[i % birdKeys.length])
                .setDepth(DEPTH.SKY + 3)
                .setScrollFactor(factor, 0)
                .setScale(1.4);

            s.tweens.add({
                targets: bird,
                y: y + 12,
                scaleY: 1.12,
                duration: 1500 + i * 240,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
            });
        });
    }

    // ============================================================
    // Parallax backdrop layers
    // ============================================================

    _drawBackdrop() {
        const s = this.scene;
        const layerKeys = [
            "gandalf_bg_layer_1",
            "gandalf_bg_layer_2",
            "gandalf_bg_layer_3",
            "gandalf_bg_layer_4",
            "gandalf_bg_layer_5"
        ];

        layerKeys.forEach((key, index) => {
            if (!s.textures.exists(key)) return;
            s.add.tileSprite(0, GROUND_Y, this.W, 346, key)
                .setOrigin(0, 1)
                .setDepth(DEPTH.PARALLAX_1 + index)
                .setScrollFactor(0.06 + index * 0.09, 1)
                .setAlpha(index < 2 ? 1 : 0.98);
        });
    }

    // Distant castle landmark. The camera clamps at
    // WORLD_W - viewportW/zoom, so the castle is placed so it sits
    // centered behind the portal exactly at maximum scroll.
    _drawCastleLandmark() {
        const s = this.scene;
        if (!s.textures.exists("gandalf_bg_castle_normal")) return;

        const factor = 0.12;
        const goalX = 7800;
        const maxScrollX = WORLD_W - (1920 / GameConfig.camera.zoom);
        // At max scroll the portal's screen position is (goalX - maxScrollX) * zoom.
        // For a parallax landmark with scrollFactor `factor` to land on that same
        // spot, its world x must satisfy  castleX - maxScrollX * factor = goalX - maxScrollX.
        const castleX = goalX - maxScrollX + maxScrollX * factor;

        s.add.image(castleX, GROUND_Y, "gandalf_bg_castle_normal")
            .setOrigin(0.5, 1)
            .setDepth(DEPTH.LANDMARK)
            .setScrollFactor(factor, 1)
            .setScale(1.6);
    }

    // ============================================================
    // Hills (stepped grass silhouettes)
    // ============================================================

    _drawHills() {
        const s = this.scene;
        if (!s.textures.exists("avaloria_ground")) return;

        HILLS.forEach((hill) => {
            const layers = [
                { w: hill.w,        y: 0 },
                { w: hill.w * 0.72, y: 34 },
                { w: hill.w * 0.44, y: 68 }
            ];
            layers.forEach((layer) => {
                s.add.tileSprite(hill.x, GROUND_Y - layer.y, layer.w, 44, "avaloria_ground")
                    .setOrigin(0.5, 1)
                    .setDepth(DEPTH.HILLS)
                    .setScrollFactor(1, 1);
            });
        });
    }

    _drawTreeStrips() {
        const s = this.scene;
        TREE_STRIPS.forEach((strip) => {
            if (!s.textures.exists(strip.key)) return;
            s.add.image(strip.x, GROUND_Y, strip.key)
                .setOrigin(0.5, 1)
                .setDepth(DEPTH.TREE_STRIP)
                .setScale(strip.scale);
        });
    }

    // ============================================================
    // Lake (animated band on the far horizon, behind the hills)
    // ============================================================

    _buildLake() {
        const s = this.scene;
        if (!s.textures.exists("gandalf_water_tiles_animated")) return;

        const src = s.textures.get("gandalf_water_tiles_animated").getSourceImage();
        const keys = [];
        for (let f = 0; f < 5; f++) {
            const key = `avaloria_lake_${f}`;
            if (!s.textures.exists(key)) {
                const tex = s.textures.createCanvas(key, 96, 32);
                const ctx = tex.getContext();
                const sx = f * TILE;
                const sy = 6 * TILE;
                for (let k = 0; k < 3; k++) {
                    ctx.drawImage(src, sx, sy, TILE, TILE, k * TILE, 0, TILE, TILE);
                }
                tex.refresh();
            }
            keys.push(key);
        }

        const lake = s.add.tileSprite(0, GROUND_Y - 56, this.W, 32, keys[0])
            .setOrigin(0, 1)
            .setDepth(DEPTH.WATER);

        let i = 0;
        s.time.addEvent({
            delay: 150,
            loop: true,
            callback: () => {
                i = (i + 1) % keys.length;
                lake.setTexture(keys[i]);
            }
        });
    }

    // ============================================================
    // Rocks (foreground boulders on the meadow)
    // ============================================================

    _buildRocks() {
        const s = this.scene;
        ROCKS.forEach((rock) => {
            if (!s.textures.exists(rock.key)) return;
            s.add.image(rock.x, GROUND_Y, rock.key, rock.frame)
                .setOrigin(0.5, 1)
                .setDepth(DEPTH.ROCKS)
                .setScale(rock.scale);
        });
    }

    // ============================================================
    // Strata boulders (buried in the earth wall, below the surface)
    // ============================================================

    _buildEmbeddedRocks() {
        const s = this.scene;
        EMBEDDED.forEach((rock) => {
            if (!s.textures.exists(rock.key)) return;
            s.add.image(rock.x, rock.y, rock.key, rock.frame)
                .setOrigin(0.5, 0.5)
                .setDepth(DEPTH.GROUND_STRATA)
                .setScale(rock.scale);
        });
    }

    // ============================================================
    // Lighting (additive glows, sun halo, vignette, subtle bloom)
    // ============================================================

    _buildLighting() {
        const s = this.scene;

        if (!s.textures.exists("avaloria_glow")) {
            const tex = s.textures.createCanvas("avaloria_glow", 256, 256);
            const ctx = tex.getContext();
            const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 128);
            grad.addColorStop(0, "rgba(255,255,255,1)");
            grad.addColorStop(0.4, "rgba(255,255,255,0.35)");
            grad.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 256, 256);
            tex.refresh();
        }

        GLOWS.forEach((glow) => {
            const size = glow.r * 2;
            const light = s.add.image(glow.x, glow.y, "avaloria_glow")
                .setDepth(DEPTH.GLOW)
                .setBlendMode(Phaser.BlendModes.ADD)
                .setTint(glow.tint)
                .setAlpha(0.55)
                .setDisplaySize(size, size);

            s.tweens.add({
                targets: light,
                alpha: 0.35,
                scale: 1.12,
                duration: 520 + (glow.r % 130),
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
            });
        });

        if (s.textures.exists("gandalf_sun")) {
            s.add.image(WORLD_W * 0.08, 200, "avaloria_glow")
                .setDepth(DEPTH.SKY + 0.5)
                .setScrollFactor(0.08, 0)
                .setBlendMode(Phaser.BlendModes.ADD)
                .setScale(3)
                .setAlpha(0.28);
        }

        if (!s.textures.exists("avaloria_vignette")) {
            const v = s.textures.createCanvas("avaloria_vignette", 1920, 1080);
            const vctx = v.getContext();
            const vgrad = vctx.createRadialGradient(960, 540, 380, 960, 540, 1080);
            vgrad.addColorStop(0, "rgba(0,0,0,0)");
            vgrad.addColorStop(0.72, "rgba(0,0,0,0)");
            vgrad.addColorStop(1, "rgba(10,16,26,0.42)");
            vctx.fillStyle = vgrad;
            vctx.fillRect(0, 0, 1920, 1080);
            v.refresh();
        }

        s.add.image(960, 540, "avaloria_vignette")
            .setDepth(DEPTH.VIGNETTE)
            .setScrollFactor(0);
    }

    // ============================================================
    // Ambient atmosphere: drifting haze bands + floating pollen
    // ============================================================

    _buildAmbience() {
        const s = this.scene;

        // Soft mist bands drifting along the horizon, behind the trees.
        for (let b = 0; b < 14; b++) {
            const g = s.add.graphics().setDepth(DEPTH.WATER + 0.1);
            const x = (b / 14) * WORLD_W + 160;
            const y = 520 + ((b * 137) % 160);
            g.fillStyle(0xcfd8ff, 0.05 + (b % 3) * 0.015);
            g.fillEllipse(0, 0, 480 + (b % 4) * 180, 90 + (b % 3) * 40);
            g.setPosition(x, y);
            s.tweens.add({
                targets: g,
                x: x + 44,
                duration: 6000 + (b % 5) * 900,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
            });
        }

        // Tiny drifting pollen sparks floating through the air.
        const moteColors = [0xffffff, 0xfff4c2, 0xaef3ff, 0xd6ffb8];
        for (let i = 0; i < 40; i++) {
            const x = (i / 40) * WORLD_W + ((i * 997) % 320);
            const y = 300 + ((i * 173) % 640);
            const mote = s.add.circle(x, y, 1 + (i % 3), moteColors[i % moteColors.length], 0.16 + (i % 4) * 0.07);
            mote.setDepth(DEPTH.TREES + 0.5);
            const driftX = ((i % 5) - 2) * 16;
            s.tweens.add({
                targets: mote,
                y: y - 90 - (i % 4) * 30,
                x: x + driftX,
                alpha: mote.alpha * 0.35,
                duration: 4200 + (i % 6) * 800,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
            });
        }
    }

    // ============================================================
    // Trees (behind the ground line -> planted look)
    // ============================================================

    _drawTrees() {
        const s = this.scene;
        TREES.forEach((tree) => {
            if (!s.textures.exists(tree.key)) return;
            s.add.image(tree.x, GROUND_Y, tree.key)
                .setOrigin(0.5, 1)
                .setDepth(DEPTH.TREES)
                .setScale(tree.scale);
        });
    }

    // ============================================================
    // Ground
    // ============================================================

    _buildGround() {
        const s = this.scene;
        const earthH = EARTH_BOTTOM - GROUND_Y;

        s.add.tileSprite(0, GROUND_Y, this.W, earthH, "avaloria_ground")
            .setOrigin(0, 0)
            .setDepth(DEPTH.GROUND);

        const groundBody = s.physics.add.staticImage(this.W / 2, GROUND_Y + earthH / 2, "avaloria_ground");
        groundBody.setVisible(false);
        groundBody.setDisplaySize(this.W, earthH);
        groundBody.refreshBody();
        groundBody.setDepth(DEPTH.GROUND);

        this.platforms = s.physics.add.staticGroup([groundBody]);
    }

    _buildRidges() {
        const s = this.scene;
        RIDGES.forEach((ridge) => {
            const top = GROUND_Y - 16;

            s.add.tileSprite(ridge.x, top, ridge.w, 16, "avaloria_ground")
                .setOrigin(0.5, 1)
                .setDepth(DEPTH.GROUND_DETAIL);

            const body = s.physics.add.staticImage(ridge.x, top, "avaloria_ground");
            body.setVisible(false);
            body.setDisplaySize(ridge.w, 16);
            body.refreshBody();
            this.platforms.add(body);
        });
    }

    // ============================================================
    // Platforms
    // ============================================================

    _buildPlatforms() {
        const s = this.scene;

        PLATFORMS.forEach((platform) => {
            const top = platform.top;
            const cy = top + PLATFORM_H / 2;

            s.add.tileSprite(platform.x, cy, platform.w, PLATFORM_H, "avaloria_platform")
                .setOrigin(0.5, 0.5)
                .setDepth(DEPTH.PLATFORMS);

            const body = s.physics.add.staticImage(platform.x, cy, "avaloria_platform");
            body.setVisible(false);
            body.setDisplaySize(platform.w, PLATFORM_H);
            body.refreshBody();

            this.platforms.add(body);
        });
    }

    // ============================================================
    // Props (back + front rows)
    // ============================================================

    _placeProp(prop, depth) {
        const s = this.scene;
        if (!s.textures.exists(prop.key)) return;

        const oy = prop.oy ?? 1;
        const base = prop.anim
            ? s.add.sprite(prop.x, GROUND_Y, prop.key, 0).play(prop.anim)
            : s.add.image(prop.x, GROUND_Y, prop.key);

        return base
            .setOrigin(0.5, oy)
            .setDepth(depth)
            .setScale(prop.scale);
    }

    _drawPropsBack() {
        PROPS_BACK.forEach((prop) => this._placeProp(prop, DEPTH.PROPS_BACK));
    }

    _drawProps() {
        PROPS.forEach((prop) => this._placeProp(prop, DEPTH.PROPS));
    }

    _scatterGrass() {
        const s = this.scene;
        if (!s.textures.exists("gandalf_grass")) return;

        const spots = [
            200, 480, 620, 850, 1150, 1420, 1680, 1900, 2100, 2330,
            2550, 2850, 3000, 3250, 3450, 3780, 4020, 4180, 4420, 4630,
            4900, 5150, 5400, 5700, 6020, 6250, 6550, 6900, 7100, 7400,
            7600, 7860
        ];
        spots.forEach((x, i) => {
            s.add.image(x, GROUND_Y - 2, "gandalf_grass")
                .setOrigin(0.5, 1)
                .setDepth(DEPTH.GROUND_DETAIL)
                .setScale(1.2)
                .setFrame(i % 3);
        });
    }

    // ============================================================
    // Collectibles
    // ============================================================

    _buildCollectibles() {
        const s = this.scene;
        this.collectibles = s.physics.add.group({ allowGravity: false });

        const platformOres = PLATFORMS
            .filter((p) => p.top <= 920)
            .map((p) => ({ x: p.x, y: p.top - 28 }));

        const positions = [...platformOres, ...GROUND_ORES.map((x) => ({ x, y: GROUND_Y - 48 }))];

        positions.forEach((pos) => {
            const ore = this.collectibles.create(pos.x, pos.y, "gandalf_ore", Phaser.Math.Between(0, 3));
            ore.setDepth(DEPTH.COLLECTIBLES);
            ore.setScale(0.8);
            ore.body.setSize(40, 30);
            ore.body.setOffset(12, 17);

            s.tweens.add({
                targets: ore,
                y: pos.y - 8,
                duration: 900,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
            });

            ore.refreshOffset = pos.y;
        });

        this.collectiblesTotal = positions.length;
    }

    // ============================================================
    // Goal portal
    // ============================================================

    _buildGoal() {
        const s = this.scene;
        const x = 7800;

        this.goal = s.add.sprite(x, GROUND_Y, "gandalf_portal_sheet")
            .setOrigin(0.5, 1)
            .setDepth(DEPTH.GOAL)
            .setScale(1.3);

        this.goal.play("portal_anim");

        s.physics.add.existing(this.goal);
        this.goal.body.setAllowGravity(false);
        this.goal.body.setImmovable(true);
        this.goal.body.setSize(40, 40);
        this.goal.body.setOffset(12, 24);

        // --------------------------------------------------------
        // Locked portal: inert until every ore has been collected.
        // --------------------------------------------------------
        this.goal.portalLocked = true;
        this.goal.setTint(0x4a587a);

        this.goal.lockGroup = s.add.container(x, GROUND_Y);
        this.goal.lockGroup.setDepth(DEPTH.GOAL + 0.5);

        // Dim barrier ring pulsing at the portal base while locked.
        const ring = s.add.circle(0, -50, 46, 0xff3344, 0.10)
            .setStrokeStyle(3, 0xff3344, 0.9);
        this.goal.lockGroup.add(ring);
        s.tweens.add({
            targets: ring,
            scale: 1.15,
            duration: 700,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });

        // Padlock badge floating above the portal.
        const lock = s.add.graphics().setPosition(0, -112);
        lock.fillStyle(0xffd93d, 1);
        lock.fillRoundedRect(-11, -8, 22, 20, 3);
        lock.lineStyle(2, 0x6b5410, 1);
        lock.strokeRoundedRect(-11, -8, 22, 20, 3);
        lock.fillStyle(0x3a2a00, 1);
        lock.fillRect(-2.5, -2, 5, 7);
        lock.fillCircle(0, 0, 3.4);
        lock.lineStyle(4, 0xffd93d, 1);
        lock.strokeCircle(0, -13, 7);
        this.goal.lockGroup.add(lock);

        // "LOCKED" caption.
        const label = s.add.text(0, -140, "LOCKED", {
            fontFamily: "Orbitron",
            fontSize: "18px",
            color: "#ff5566",
            stroke: "#2a0a0a",
            strokeThickness: 4
        }).setOrigin(0.5);
        this.goal.lockGroup.add(label);

        // Soft idle bob for the whole badge.
        s.tweens.add({
            targets: this.goal.lockGroup,
            y: GROUND_Y - 4,
            duration: 900,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });
    }

    // ============================================================
    // Layout validation
    // ============================================================

    _frameSize(key) {
        const frame = this.scene.textures.getFrame(key, 0);
        if (!frame) return { w: 0, h: 0 };
        return { w: frame.realWidth, h: frame.realHeight };
    }

    _assertNoOverlaps() {
        const s = this.scene;

        const toBoxes = (items) => items
            .map((item) => {
                const size = this._frameSize(item.key);
                return {
                    item,
                    left: item.x - (size.w * item.scale) / 2,
                    right: item.x + (size.w * item.scale) / 2
                };
            })
            .filter((b) => b.left > 0)
            .sort((a, b) => a.left - b.left);

        const groups = [
            { label: "trees",      items: TREES,      depth: DEPTH.TREES },
            { label: "rocks",      items: ROCKS,      depth: DEPTH.ROCKS },
            { label: "props",      items: PROPS,      depth: DEPTH.PROPS },
            { label: "props_back", items: PROPS_BACK, depth: DEPTH.PROPS_BACK }
        ];

        groups.forEach((group) => {
            const boxes = toBoxes(group.items);
            for (let i = 1; i < boxes.length; i++) {
                const pad = 12;
                if (boxes[i].left < boxes[i - 1].right + pad) {
                    console.error(
                        `[WorldBuilder] ${group.label} overlap: "${boxes[i - 1].item.key}" @ ${boxes[i - 1].item.x}` +
                        ` and "${boxes[i].item.key}" @ ${boxes[i].item.x}`
                    );
                }
            }
        });

        // Foreground boulders must never sit inside a foreground prop.
        const rockBoxes = toBoxes(ROCKS);
        const propBoxes = toBoxes(PROPS);
        rockBoxes.forEach((rock) => {
            propBoxes.forEach((prop) => {
                if (rock.right < prop.left - 8 || rock.left > prop.right + 8) return;
                console.error(
                    `[WorldBuilder] rock @ ${rock.item.x} overlaps prop "${prop.item.key}" @ ${prop.item.x}`
                );
            });
        });
    }

}
