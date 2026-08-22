import Phaser from "phaser";
import Button from "../ui/Button.js";
import SfxManager from "../managers/SfxManager.js";

export default class PauseScene extends Phaser.Scene {

    constructor() {
        super("PauseScene");
    }

    create() {

        const { width, height } = this.scale;

        this.sfx = new SfxManager(this);
        this.sfx.uiOpen();

        // =====================================
        // Dimmed overlay
        // =====================================

        this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.6)
            .setDepth(0);

        // =====================================
        // Title
        // =====================================

        this.add.text(
            width / 2,
            260,
            "PAUSED",
            {
                fontFamily: "Orbitron",
                fontSize: "72px",
                color: "#00F5FF",
                stroke: "#5B2EFF",
                strokeThickness: 5
            }
        ).setOrigin(0.5);

        this.add.text(
            width / 2,
            330,
            "The Eclipse waits for no one — but it can wait a moment.",
            {
                fontFamily: "Oxanium",
                fontSize: "22px",
                color: "#B8C4D8"
            }
        ).setOrigin(0.5);

        // =====================================
        // Buttons
        // =====================================

        const resume = new Button(
            this,
            width / 2,
            460,
            "RESUME",
            () => {
                this.sfx.uiClose();
                this.scene.stop();
                this.scene.resume("CityScene");
            }
        );

        const restart = new Button(
            this,
            width / 2,
            560,
            "RESTART",
            () => {
                this.scene.stop("CityScene");
                this.scene.start("CityScene");
            }
        );

        const settings = new Button(
            this,
            width / 2,
            660,
            "SETTINGS",
            () => {
                this.scene.stop();
                this.scene.launch("SettingsScene", { returnScene: "PauseScene" });
            }
        );

        const menu = new Button(
            this,
            width / 2,
            760,
            "MAIN MENU",
            () => {
                this.scene.stop("CityScene");
                this.scene.start("MainMenuScene");
            }
        );

        const buttons = [resume, restart, settings, menu];

        buttons.forEach((btn, index) => {
            btn.alpha = 0;
            this.tweens.add({
                targets: btn,
                alpha: 1,
                duration: 400,
                delay: 120 + index * 90
            });
        });

        // =====================================
        // Resume on ESC / P
        // =====================================

        const escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        const pKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);

        this.input.keyboard.on("keydown", (event) => {

            if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.ESC ||
                event.keyCode === Phaser.Input.Keyboard.KeyCodes.P) {
                this.sfx.uiClose();
                this.scene.stop();
                this.scene.resume("CityScene");
            }
        });

        this.events.once("shutdown", () => {
            this.input.keyboard.off("keydown");
        });

        this.cameras.main.fadeIn(200);
    }
}
