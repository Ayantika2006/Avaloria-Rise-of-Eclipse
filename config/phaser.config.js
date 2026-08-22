import Phaser from "phaser";


import BootScene from "../src/scenes/BootScene.js";
import PreloadScene from "../src/scenes/PreloadScene.js";
import SplashScene from "../src/scenes/SplashScene.js";
import MainMenuScene from "../src/scenes/MainMenuScene.js";
import CharacterSelectScene from "../src/scenes/CharacterSelectScene.js";
import CityScene from "../src/scenes/CityScene.js";
import PauseScene from "../src/scenes/PauseScene.js";
import SettingsScene from "../src/scenes/SettingsScene.js";
import GameOverScene from "../src/scenes/GameOverScene.js";
import CreditsScene from "../src/scenes/CreditsScene.js";
import VictoryScene from "../src/scenes/VictoryScene.js";
import RulesScene from "../src/scenes/RulesScene.js";

const phaserConfig = {

    type: Phaser.AUTO,

    parent: "game-container",

    width: 1920,

    height: 1080,

    backgroundColor: "#05070D",

    physics: {

        default: "arcade",

        arcade: {

            debug: false,

            gravity: {
                y: 2200
            }

        }

    },

    scale: {

        mode: Phaser.Scale.FIT,

        autoCenter: Phaser.Scale.CENTER_BOTH

    },

    render: {

        antialias: true,

        pixelArt: false,

        roundPixels: false

    },

    scene: [

    BootScene,

    PreloadScene,

    SplashScene,

    MainMenuScene,

    CharacterSelectScene,

    CityScene,

    PauseScene,

    SettingsScene,

    GameOverScene,

    CreditsScene,

    VictoryScene,

    RulesScene

]

};

export default phaserConfig;