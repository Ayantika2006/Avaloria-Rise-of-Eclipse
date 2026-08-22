import Phaser from "phaser";

export default class BootScene extends Phaser.Scene {

    constructor() {

        super("BootScene");

    }

    preload() {

        console.log("Boot Scene Loaded");

    }

    create() {

        this.cameras.main.setBackgroundColor("#05070D");

        this.scene.start("PreloadScene");

    }

}
