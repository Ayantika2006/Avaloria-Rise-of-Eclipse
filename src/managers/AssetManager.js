// ============================================================
// AssetManager
//
// Single source of truth for every game asset. Only the assets
// actually referenced by the live game are loaded (verified by a
// source-wide usage audit); everything else in the GandalfHardcore
// packs is left out to keep boot time and memory in check.
//
//   resources/GandalfHardcore FREE Platformer Assets
//   resources/GandalfHardcore FREE Character Asset Pack
//   resources/GandalfHardcore Hp bar
// ============================================================

const platformerRoot = "resources/GandalfHardcore FREE Platformer Assets/GandalfHardcore FREE Platformer Assets";
const characterRoot = "resources/GandalfHardcore FREE Character Asset Pack/GandalfHardcore Character Asset Pack";
const hpBarRoot = "resources/GandalfHardcore Hp bar/GandalfHardcore Hp bar";

const normalBg = `${platformerRoot}/GandalfHardcore Background layers/Normal BG`;
const animatedRoot = `${platformerRoot}/Animated Sprites`;

const skinColors = `${characterRoot}/Character skin colors`;
const maleClothing = `${characterRoot}/Male Clothing`;
const femaleClothing = `${characterRoot}/Female Clothing`;
const maleHair = `${characterRoot}/Male Hair`;
const femaleHair = `${characterRoot}/Female Hair`;

export default class AssetManager {

    load(scene) {

        const img = (key, path) => scene.load.image(key, path);
        const sheet = (key, path, frameWidth, frameHeight) => {
            scene.load.spritesheet(key, path, { frameWidth, frameHeight });
        };

        // ============================================================
        // BACKGROUNDS (parallax layers + castle for the vale)
        // ============================================================

        img("gandalf_bg_layer_1", `${normalBg}/GandalfHardcore Background layers_layer 1.png`);
        img("gandalf_bg_layer_2", `${normalBg}/GandalfHardcore Background layers_layer 2.png`);
        img("gandalf_bg_layer_3", `${normalBg}/GandalfHardcore Background layers_layer 3.png`);
        img("gandalf_bg_layer_4", `${normalBg}/GandalfHardcore Background layers_layer 4.png`);
        img("gandalf_bg_layer_5", `${normalBg}/GandalfHardcore Background layers_layer 5.png`);
        img("gandalf_bg_castle_normal", `${normalBg}/Background Castle .png`);

        // ============================================================
        // SKY (sun, clouds, birds)
        // ============================================================

        img("gandalf_sun", `${platformerRoot}/sun.png`);

        img("gandalf_cloud_1", `${platformerRoot}/cloud1.png`);
        img("gandalf_cloud_2", `${platformerRoot}/cloud2.png`);
        img("gandalf_cloud_3", `${platformerRoot}/cloud3.png`);
        img("gandalf_cloud_4", `${platformerRoot}/cloud4.png`);
        img("gandalf_cloud_6", `${platformerRoot}/cloud6.png`);

        img("gandalf_bird_1", `${platformerRoot}/birds1.png`);
        img("gandalf_bird_2", `${platformerRoot}/birds2.png`);

        // ============================================================
        // NATURE (trees, plants)
        // ============================================================

        img("gandalf_birch", `${platformerRoot}/Birch1.png`);
        img("gandalf_birch_2", `${platformerRoot}/Birch2.png`);
        img("gandalf_birch_3", `${platformerRoot}/Birch3.png`);

        img("gandalf_tree", `${platformerRoot}/Tree1.png`);
        img("gandalf_tree_2", `${platformerRoot}/Tree2.png`);

        img("gandalf_weeping_willow", `${platformerRoot}/Weeping Willow1.png`);

        img("gandalf_flower_tree", `${platformerRoot}/Flowering Tree.png`);
        img("gandalf_pine", `${platformerRoot}/Large Pine Tree.png`);
        img("gandalf_pine_trees", `${platformerRoot}/Pine Trees.png`);
        img("gandalf_pine_forest", `${platformerRoot}/Pine forest sheet.png`);

        img("gandalf_bonsai", `${platformerRoot}/Pixel Art Bonsai.png`);
        img("gandalf_wheat", `${platformerRoot}/Pixel Art Wheat.png`);

        // ============================================================
        // PROPS & BUILDINGS
        // ============================================================

        img("gandalf_statue", `${platformerRoot}/Angel Statue.png`);
        img("gandalf_boat", `${platformerRoot}/Boat.png`);
        img("gandalf_tent", `${platformerRoot}/Large Tent.png`);
        img("gandalf_small_tent", `${platformerRoot}/Small Tent.png`);
        img("gandalf_cooking_area", `${platformerRoot}/Cooking area.png`);
        img("gandalf_furnace_sawmill", `${platformerRoot}/Pixel Art Furnace and Sawmill.png`);
        img("gandalf_altar", `${platformerRoot}/Alchemy Decor.png`);
        img("gandalf_decor", `${platformerRoot}/Decor.png`);
        img("gandalf_garden_decor", `${platformerRoot}/Garden Decorations.png`);

        // ============================================================
        // TILESETS (tileSprite sources + rock frames)
        // ============================================================

        img("gandalf_ground", `${platformerRoot}/Floor Tiles1.png`);
        img("gandalf_dirt", `${platformerRoot}/BG Dirt1.png`);

        sheet("gandalf_rocks_sheet", `${platformerRoot}/Other Tiles1.png`, 32, 32);
        sheet("gandalf_rocks_sheet_2", `${platformerRoot}/Other Tiles2.png`, 32, 32);

        // ============================================================
        // ANIMATED SPRITESHEETS
        // ============================================================

        sheet("gandalf_ore", `${platformerRoot}/Ores.png`, 64, 64);
        sheet("gandalf_grass", `${platformerRoot}/Tall Grass.png`, 32, 32);
        sheet("gandalf_portal_sheet", `${animatedRoot}/GandalfHardcore Portal sheet.png`, 64, 64);
        sheet("gandalf_campfire_sheet", `${animatedRoot}/Campfire sheet.png`, 32, 64);
        sheet("gandalf_campfire_food_sheet", `${animatedRoot}/Campfire with food sheet.png`, 32, 64);
        sheet("gandalf_torch", `${platformerRoot}/Torch.png`, 32, 128);
        sheet("gandalf_blizzard", `${platformerRoot}/Snow blizzard sheet frame size 484x274.png`, 484, 274);
        sheet("gandalf_water_tiles_animated", `${animatedRoot}/GandalfHardcore Animated Water Tiles.png`, 32, 32);
        sheet("gandalf_water_tiles", `${animatedRoot}/GandalfHardcore Water Tiles sheet.png`, 32, 32);

        // ============================================================
        // CHARACTER PIECES (composed at runtime by CharacterFactory)
        // ============================================================

        img("gandalf_player_skin", `${skinColors}/Male Skin1.png`);
        img("gandalf_player_hair", `${maleHair}/Male Hair1.png`);
        img("gandalf_player_clothes", `${maleClothing}/Shirt v2.png`);
        img("gandalf_player_pants", `${maleClothing}/Pants.png`);

        img("gandalf_enemy_skin", `${skinColors}/Female Skin1.png`);
        img("gandalf_enemy_hair", `${femaleHair}/Female Hair1.png`);
        img("gandalf_enemy_clothes", `${femaleClothing}/Blue Corset.png`);

        // ============================================================
        // HUD / HP BARS
        // ============================================================

        img("gandalf_hp_bar_frame", `${hpBarRoot}/Hp bar.png`);
        img("gandalf_hp_bar_fill", `${hpBarRoot}/Blue bar.png`);
        img("gandalf_energy_bar_fill", `${hpBarRoot}/yellow bar.png`);
        img("gandalf_heart", `${hpBarRoot}/red bar.png`);

        // ============================================================
        // AUDIO
        // ============================================================

        scene.load.audio("cyberpunkMusic", [
            "assets/audio/music/cyberpunk-street.ogg",
            "assets/audio/music/cyberpunk-street.mp3"
        ]);

    }

}
