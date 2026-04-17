console.log("MAIN.JS CARREGADO");

import GameScene from './scenes/GameScene.js';
import { CONFIG } from './config.js';

// ==========================
// AJUSTE DPI (telas diferentes)
// ==========================

const DPR =
    Math.min(window.devicePixelRatio, 2);

// ==========================
// CONFIG PHASER
// ==========================

const config = {

    type: Phaser.AUTO,

    width: CONFIG.BASE_WIDTH,
    height: CONFIG.BASE_HEIGHT,

    parent: 'game-container',

    resolution: DPR,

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

// ==========================
// CRIAR JOGO
// ==========================

const game =
    new Phaser.Game(config);

// ==========================
// FUNÇÃO GLOBAL
// POSIÇÃO REAL DO CANVAS
// ==========================

window.getGameCanvasRect =
function () {

    const canvas =
        document.querySelector("canvas");

    if (!canvas)
        return null;

    return canvas.getBoundingClientRect();

};

// ==========================
// DEBUG OPCIONAL
// ==========================

window.addEventListener(
    "resize",
    () => {

        const rect =
            window.getGameCanvasRect();

        if (rect) {

            console.log(
                "Canvas posição:",
                rect.left,
                rect.top,
                rect.width,
                rect.height
            );

        }

    }

);