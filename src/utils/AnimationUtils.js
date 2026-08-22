// ============================================================
// AnimationUtils
//
// Central registry for every animation that lives on the
// GandalfHardcore spritesheets. Call createAnimations(scene)
// from a scene's create() to register them all.
//
// NOTE: Character animations (player_*, enemy_*) are NOT here;
// they are composed and registered at runtime by
// CharacterFactory.build().
//
// Water sheets (pixel-verified grids): in BOTH the animated tiles
// sheet (20 cols x 11 rows) and the static sheet (5 cols x 6 rows)
// the animation is a HORIZONTAL 5-frame loop per row, and rows are
// tile variants. The lake surface loop therefore uses row 6 of the
// animated sheet (frames 120-124).
// ============================================================

const sheet = (textureKey, start, end) => ({ textureKey, start, end });

// Portal is also created defensively inside WorldBuilder.buildGoal,
// so every entry below is guarded by scene.anims.exists().
const ANIMATIONS = [
    // Portal: 640x64 @ 64x64 -> 10 frames
    { ...sheet("gandalf_portal_sheet", 0, 9),         key: "portal_anim",       frameRate: 8, repeat: -1 },

    // Torch: 192x128 @ 32x128 -> 6 flame frames
    { ...sheet("gandalf_torch", 0, 5),                key: "torch_anim",        frameRate: 8, repeat: -1 },

    // Campfire: 160x256 @ 32x64 -> 5x4 = 20 frames
    { ...sheet("gandalf_campfire_sheet", 0, 19),      key: "campfire_anim",     frameRate: 10, repeat: -1 },

    // Campfire with food: 160x256 @ 32x64 -> 20 frames
    { ...sheet("gandalf_campfire_food_sheet", 0, 19), key: "campfire_food_anim", frameRate: 10, repeat: -1 },

    // Snow blizzard overlay: 2420x1644 @ 484x274 -> 5x6 = 30 frames
    { ...sheet("gandalf_blizzard", 0, 29),            key: "blizzard_anim",     frameRate: 8, repeat: -1 },

    // Animated water tiles: 640x352 @ 32x32 -> 20 cols x 11 rows.
    // Pixel-verified layout: rows are tile variants, the animation is a
    // HORIZONTAL 5-frame loop per row (columns repeat the same loop).
    // Row 6 (bright, sunlit surface) is the "lake surface" variant:
    // frames 120-124.
    { frameIndexes: [120, 121, 122, 123, 124], textureKey: "gandalf_water_tiles_animated", key: "water_surface_anim", frameRate: 8, repeat: -1 },

    // Static water tile sheet: 160x192 @ 32x32 -> 5 cols x 6 rows.
    // Not an animation strip; rows are variants, columns repeat. Kept as
    // a gentle horizontal loop of row 0 so the key stays usable.
    { frameIndexes: [0, 1, 2, 3, 4], textureKey: "gandalf_water_tiles",                    key: "water_tiles_anim",  frameRate: 6, repeat: -1 }
];

export function createAnimations(scene) {

    for (const config of ANIMATIONS) {

        if (scene.anims.exists(config.key)) {
            continue;
        }

        const { key, textureKey, frameRate, repeat, start, end, frameIndexes } = config;

        const animFrames = frameIndexes
            ? scene.anims.generateFrameNumbers(textureKey, { frames: frameIndexes })
            : scene.anims.generateFrameNumbers(textureKey, { start, end });

        scene.anims.create({
            key,
            frames: animFrames,
            frameRate,
            repeat
        });

    }

}
