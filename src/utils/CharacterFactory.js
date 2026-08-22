// ============================================================
// CharacterFactory
//
// Composites the layered GandalfHardcore character sprites
// (skin, clothing, hair) into single animated spritesheet
// textures at runtime. All character sheets share the same
// frame grid:
//
//   cell origin  : (32, 20)
//   cell pitch   : 80px x 64px
//
// Each row is one animation. Crop rects below were measured
// directly from the source PNGs (tight bounding box of every
// layer across the row, feet always at the bottom of the crop).
// ============================================================

const CELL_PITCH_X = 80;

// ------------------------------------------------------------
// Male hero (player)
// ------------------------------------------------------------

export const MALE_CHARACTER = {
    id: "player",
    layers: [
        "gandalf_player_skin",
        "gandalf_player_clothes",
        "gandalf_player_pants",
        "gandalf_player_hair"
    ],
    animations: {
        idle:   { src: [31, 18],  size: [17, 70], cols: 5, frameRate: 6  },
        walk:   { src: [31, 82],  size: [19, 70], cols: 8, frameRate: 12 },
        run:    { src: [28, 146], size: [26, 70], cols: 8, frameRate: 14 },
        jump:   { src: [30, 208], size: [21, 72], cols: 4, frameRate: 8  },
        attack: { src: [29, 273], size: [29, 71], cols: 4, frameRate: 14 }
    }
};

// ------------------------------------------------------------
// Female (enemy)
// ------------------------------------------------------------

export const FEMALE_CHARACTER = {
    id: "enemy",
    layers: [
        "gandalf_enemy_skin",
        "gandalf_enemy_clothes",
        "gandalf_enemy_hair"
    ],
    animations: {
        idle:   { src: [33, 19],  size: [15, 69], cols: 5, frameRate: 6  },
        walk:   { src: [30, 83],  size: [21, 69], cols: 8, frameRate: 10 },
        jump:   { src: [28, 208], size: [25, 72], cols: 4, frameRate: 8  },
        attack: { src: [28, 272], size: [29, 72], cols: 4, frameRate: 12 }
    }
};

// ------------------------------------------------------------
// Build
// ------------------------------------------------------------

export default class CharacterFactory {

    /**
     * Builds a composed spritesheet texture for a character and
     * registers its animations. Returns { textureKey, frameWidth, frameHeight }.
     */
    static build(scene, character) {

        const { id, layers, animations } = character;

        const frameW = Math.max(...Object.values(animations).map(a => a.size[0]));
        const frameH = Math.max(...Object.values(animations).map(a => a.size[1])) + 2;
        const totalCols = Object.values(animations).reduce((sum, a) => sum + a.cols, 0);

        const sourceKey = `char_${id}_src`;
        const sheetKey = `char_${id}`;

        if (scene.textures.exists(sheetKey)) {
            return {
                textureKey: sheetKey,
                frameWidth: frameW,
                frameHeight: frameH
            };
        }

        const canvasTex = scene.textures.createCanvas(sourceKey, frameW * totalCols, frameH);
        const ctx = canvasTex.getContext();

        // Each layer may be a plain texture key or { key, tint }. Tints are
        // applied on a per-layer offscreen pass so they never bleed onto the
        // layers drawn underneath.
        const sources = layers.map(layer => {
            const key = typeof layer === "string" ? layer : layer.key;
            const tint = (typeof layer === "string" || !layer.tint) ? null : layer.tint;
            return { img: scene.textures.get(key).getSourceImage(), tint };
        });

        const tintCanvas = document.createElement("canvas");
        tintCanvas.width = frameW;
        tintCanvas.height = frameH;
        const tctx = tintCanvas.getContext("2d");

        let colOffset = 0;

        for (const animName of Object.keys(animations)) {

            const anim = animations[animName];
            const [srcX, srcY] = anim.src;
            const [w, h] = anim.size;
            const drawX = Math.floor((frameW - w) / 2);
            const drawY = frameH - h;

            for (let c = 0; c < anim.cols; c++) {

                const sx = srcX + c * CELL_PITCH_X;
                const dx = (colOffset + c) * frameW + drawX;

                for (const src of sources) {

                    if (src.tint) {

                        tctx.clearRect(0, 0, frameW, frameH);
                        tctx.drawImage(src.img, sx, srcY, w, h, 0, 0, w, h);
                        tctx.globalCompositeOperation = "source-atop";
                        tctx.fillStyle = src.tint;
                        tctx.globalAlpha = 0.55;
                        tctx.fillRect(0, 0, w, h);
                        tctx.globalAlpha = 1;
                        tctx.globalCompositeOperation = "source-over";

                        ctx.drawImage(tintCanvas, 0, 0, w, h, dx, drawY, w, h);

                    } else {

                        ctx.drawImage(src.img, sx, srcY, w, h, dx, drawY, w, h);
                    }
                }
            }

            colOffset += anim.cols;
        }

        canvasTex.refresh();

        scene.textures.addSpriteSheet(sheetKey, canvasTex.getCanvas(), {
            frameWidth: frameW,
            frameHeight: frameH
        });

        colOffset = 0;

        for (const animName of Object.keys(animations)) {

            const anim = animations[animName];
            const animKey = `${id}_${animName}`;

            if (!scene.anims.exists(animKey)) {

                scene.anims.create({
                    key: animKey,
                    frames: scene.anims.generateFrameNumbers(sheetKey, {
                        start: colOffset,
                        end: colOffset + anim.cols - 1
                    }),
                    frameRate: anim.frameRate,
                    repeat: animName === "idle" ? -1 : 0
                });
            }

            colOffset += anim.cols;
        }

        return {
            textureKey: sheetKey,
            frameWidth: frameW,
            frameHeight: frameH
        };
    }
}
