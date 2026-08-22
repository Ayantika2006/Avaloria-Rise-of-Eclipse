import Phaser from "phaser";
import AssetManager from "../managers/AssetManager.js";
import { createAnimations } from "../utils/AnimationUtils.js";


export default class PreloadScene extends Phaser.Scene {

    constructor() {
        super("PreloadScene");
    }

    preload() {
        new AssetManager().load(this);

        const { width, height } = this.scale;

        this.cameras.main.setBackgroundColor("#05070D");

        // ==========================
        // Loading Title
        // ==========================

        const title = this.add.text(

            width / 2,
            height / 2 - 120,

            "INITIALIZING AETHER ENGINE",

            {

                fontFamily: "Orbitron",

                fontSize: "36px",

                color: "#00F5FF"

            }

        ).setOrigin(0.5);

        // ==========================
        // Progress Box
        // ==========================

        const progressBox = this.add.rectangle(

            width / 2,

            height / 2,

            520,

            26,

            0x111827

        );

        progressBox.setStrokeStyle(2, 0x00F5FF);

        // ==========================
        // Progress Bar
        // ==========================

        const progressBar = this.add.rectangle(

            width / 2 - 255,

            height / 2,

            4,

            18,

            0x00F5FF

        ).setOrigin(0, 0.5);

        // ==========================
        // Percentage
        // ==========================

        const percentText = this.add.text(

            width / 2,

            height / 2 + 45,

            "0%",

            {

                fontFamily: "Oxanium",

                fontSize: "24px",

                color: "#FFFFFF"

            }

        ).setOrigin(0.5);

        // ==========================
        // Current File
        // ==========================

        const assetText = this.add.text(

            width / 2,

            height / 2 + 85,

            "Preparing Assets...",

            {

                fontFamily: "Oxanium",

                fontSize: "18px",

                color: "#7FDFFF"

            }

        ).setOrigin(0.5);

        // ==========================
        // Fake Loading List
        // ==========================

        const loadingSteps = [

            "Loading UI...",
            "Loading Characters...",
            "Loading Buildings...",
            "Loading Audio...",
            "Loading Effects...",
            "Initializing City...",
            "Preparing Missions..."

        ];

        let currentStep = 0;

        this.time.addEvent({

            delay: 250,

            repeat: loadingSteps.length - 1,

            callback: () => {

                assetText.setText(loadingSteps[currentStep]);

                currentStep++;

            }

        });

        // ==========================
        // Real Progress
        // ==========================

        this.load.on("progress", (value) => {

            progressBar.width = 510 * value;

            percentText.setText(Math.floor(value * 100) + "%");

        });

        this.load.on("complete", () => {

            percentText.setText("100%");

        });

        // ===================================================
        // ASSETS
        // ===================================================
        //
        // We will start adding assets here one by one.
        //
        // Example:
        //
        // this.load.image(
        //     "menuBackground",
        //     "assets/images/backgrounds/menu-bg.png"
        // );
        //
        // this.load.image(
        //     "player",
        //     "assets/images/characters/player.png"
        // );
        //
        // this.load.audio(
        //     "menuMusic",
        //     "assets/audio/music/menu/theme.mp3"
        // );
        //
        // ===================================================

    }

    create() {

        createAnimations(this);

        this.cameras.main.fadeOut(600);

        this.time.delayedCall(700, () => {

            this.scene.start("SplashScene");

        });

    }

}