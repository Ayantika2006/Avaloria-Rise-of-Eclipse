import Phaser from "phaser";
import phaserConfig from "./config/phaser.config.js";

window.addEventListener("load", () => {

    console.clear();

    console.log("%cAVALORIA : RISE OF ECLIPSE", "color:#00F5FF;font-size:24px;font-weight:bold;");
    console.log("%cInitializing Aether Engine...", "color:#8AE8FF;font-size:14px;");
    console.log("%cVersion : Alpha 0.1.0", "color:#AAAAAA;font-size:13px;");

    const game = new Phaser.Game(phaserConfig);

    window.game = game;

});