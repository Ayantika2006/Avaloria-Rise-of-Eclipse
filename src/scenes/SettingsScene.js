import Phaser from "phaser";
import Button from "../ui/Button.js";
import SfxManager from "../managers/SfxManager.js";
import AudioManager from "../managers/AudioManager.js";

export default class SettingsScene extends Phaser.Scene {

    constructor() {
        super("SettingsScene");
    }

    init(data) {
        this.returnScene = (data && data.returnScene) || "MainMenuScene";
    }

    create() {

        const { width, height } = this.scale;

        this.sfx = new SfxManager(this);

        this.cameras.main.setBackgroundColor("#05070D");

        // =====================================
        // Stars
        // =====================================

        for (let i = 0; i < 80; i++) {

            const star = this.add.circle(
                Phaser.Math.Between(0, width),
                Phaser.Math.Between(0, height),
                Phaser.Math.FloatBetween(0.5, 1.6),
                0xffffff,
                Phaser.Math.FloatBetween(0.15, 0.7)
            );

            this.tweens.add({
                targets: star,
                alpha: Phaser.Math.FloatBetween(0.15, 0.7),
                duration: Phaser.Math.Between(1200, 2800),
                repeat: -1,
                yoyo: true
            });
        }

        // =====================================
        // Title
        // =====================================

        this.add.text(
            width / 2,
            140,
            "SETTINGS",
            {
                fontFamily: "Orbitron",
                fontSize: "64px",
                color: "#00F5FF",
                stroke: "#5B2EFF",
                strokeThickness: 4
            }
        ).setOrigin(0.5);

        this.add.text(
            width / 2,
            205,
            "Music and SFX are controlled independently.",
            {
                fontFamily: "Oxanium",
                fontSize: "22px",
                color: "#B8C4D8"
            }
        ).setOrigin(0.5);

        // =====================================
        // Volume rows
        // =====================================

        this.addVolumeRow(width / 2, 330, "MUSIC", "music");

        this.addVolumeRow(width / 2, 460, "SFX", "sfx");

        // =====================================
        // Back
        // =====================================

        const back = new Button(
            this,
            width / 2,
            640,
            "BACK",
            () => {
                this.cameras.main.fadeOut(300);
                this.time.delayedCall(300, () => {
                    this.scene.start(this.returnScene);
                });
            },
            { width: 300, height: 64, fontSize: 26 }
        );

        back.alpha = 0;

        this.tweens.add({
            targets: back,
            alpha: 1,
            duration: 500,
            delay: 300
        });

        this.cameras.main.fadeIn(500);
    }

    // ----------------------------------------------------------
    // A labelled volume row: [ON/OFF toggle]  LABEL  [slider]
    // [value%]. Both the slider and the toggle read from and
    // write to the central AudioManager, so the UI always
    // reflects the live audio state and changes apply instantly.
    // ----------------------------------------------------------

    addVolumeRow(x, y, label, kind) {

        const audio = AudioManager;
        const isMusic = kind === "music";

        const container = this.add.container(x, y);

        // Toggle (ON / OFF)
        const toggleBg = this.add.rectangle(-440, 0, 96, 44, 0x162033, 1)
            .setStrokeStyle(2, 0x32ff7e);

        const toggleText = this.add.text(-440, 0, "ON", {
            fontFamily: "Orbitron",
            fontSize: "22px",
            color: "#32FF7E"
        }).setOrigin(0.5);

        // Label
        const labelText = this.add.text(-300, 0, label, {
            fontFamily: "Orbitron",
            fontSize: "26px",
            color: "#FFFFFF"
        }).setOrigin(0, 0.5);

        // Slider
        const barWidth = 420;

        const bg = this.add.rectangle(40, 0, barWidth, 18, 0x1A2437, 1)
            .setStrokeStyle(2, 0x00f5ff, 0.5);

        const fill = this.add.rectangle(40 - barWidth / 2, 0, 0, 18, 0x00f5ff, 0.85)
            .setOrigin(0, 0.5);

        const knob = this.add.circle(40, 0, 13, 0xffffff)
            .setStrokeStyle(3, 0x00f5ff);

        const valueText = this.add.text(350, 0, "", {
            fontFamily: "Oxanium",
            fontSize: "24px",
            color: "#FFD93D"
        }).setOrigin(0.5);

        container.add([toggleBg, toggleText, labelText, bg, fill, knob, valueText]);

        // Sync the whole row to the current AudioManager state
        const syncUI = () => {

            const vol = isMusic ? audio.musicVolume : audio.sfxVolume;
            const muted = isMusic ? audio.musicMuted : audio.sfxMuted;

            fill.setSize(barWidth * vol, 18);
            knob.x = 40 - barWidth / 2 + barWidth * vol;
            valueText.setText(Math.round(vol * 100) + "%");

            toggleText.setText(muted ? "OFF" : "ON");
            toggleText.setColor(muted ? "#8899AA" : "#32FF7E");
            toggleBg.setStrokeStyle(2, muted ? 0x556677 : 0x32ff7e);

            container.setAlpha(muted ? 0.55 : 1);
        };

        const setVol = (v) => {

            if (isMusic) {
                audio.setMusicVolume(v);
            } else {
                audio.setSfxVolume(v);
            }

            syncUI();
        };

        const toggleMute = () => {

            this.sfx?.uiClick();

            if (isMusic) {
                audio.setMusicMuted(!audio.musicMuted);
            } else {
                audio.setSfxMuted(!audio.sfxMuted);
            }

            syncUI();
        };

        const barLeft = x + 40 - barWidth / 2;

        const updateFromPointer = (pointer) => {
            setVol(Phaser.Math.Clamp((pointer.x - barLeft) / barWidth, 0, 1));
        };

        bg.setInteractive({ useHandCursor: true });

        bg.on("pointerdown", (pointer) => {
            this.sfx?.uiClick();
            updateFromPointer(pointer);
        });

        bg.on("pointermove", (pointer) => {
            if (pointer.isDown) {
                updateFromPointer(pointer);
            }
        });

        bg.on("pointerover", () => {
            this.sfx?.uiHover();
        });

        toggleBg.setInteractive({ useHandCursor: true });

        toggleBg.on("pointerdown", toggleMute);

        toggleBg.on("pointerover", () => {
            this.sfx?.uiHover();
            toggleBg.setScale(1.08);
        });

        toggleBg.on("pointerout", () => {
            toggleBg.setScale(1);
        });

        syncUI();

        container.alpha = 0;

        this.tweens.add({
            targets: container,
            alpha: 1,
            duration: 450,
            delay: 150,
            onComplete: syncUI
        });

        return container;
    }
}
