import Phaser from 'phaser';
import GameScene from './scenes/GameScene.js';
import { CONFIG } from './config.js';

const config = {

    type: Phaser.AUTO,

    width: CONFIG.BASE_WIDTH,
    height: CONFIG.BASE_HEIGHT,

 scale: {
        mode: Phaser.Scale.FIT, // 🔥 MELHORA NITIDEZ
        autoCenter: Phaser.Scale.CENTER_BOTH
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