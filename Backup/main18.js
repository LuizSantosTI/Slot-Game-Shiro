console.log("MAIN.JS CARREGADO");

import GameScene from './scenes/GameScene.js';
import { CONFIG } from './config.js';

window.devicePixelRatio = 1;

const config = {

    type: Phaser.AUTO,

    width: CONFIG.BASE_WIDTH,
    height: CONFIG.BASE_HEIGHT,

    parent: 'game-container',

    scale: {

        mode: Phaser.Scale.FIT,

        autoCenter: Phaser.Scale.CENTER_BOTH,

        width: CONFIG.BASE_WIDTH,
        height: CONFIG.BASE_HEIGHT

    },

    backgroundColor: '#000000',

    scene: [GameScene],

    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    }

};

new Phaser.Game(config);