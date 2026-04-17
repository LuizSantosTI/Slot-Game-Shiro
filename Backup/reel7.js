import Phaser from 'phaser';
import { CONFIG } from '../config.js';

export default class Reel extends Phaser.GameObjects.Container {

    constructor(scene, x, y, reelIndex) {
        super(scene, x, y);

        this.reelIndex = reelIndex;

        this.symbols = [];
        this.isSpinning = false;
        this.spinSpeed = 38;
        this.stopSlowSpeed = 12;
        this.symbolSpacing = CONFIG.SYMBOL_HEIGHT;
        this.stopQueue = [];
        this.isStopping = false;

        // Inicializa símbolos
        for (let i = -1; i < 4; i++) {
            const key = Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS);
            const symbol = scene.add.sprite(0, i * this.symbolSpacing, key);
            this.scaleSymbol(symbol);
            this.add(symbol);
            this.symbols.push(symbol);
        }

        scene.add.existing(this);
    }

    scaleSymbol(symbol) {
        const maxW = 120;
        const maxH = CONFIG.SYMBOL_HEIGHT - 10;
        const scale = Math.min(maxW / symbol.width, maxH / symbol.height);
        symbol.setScale(scale);
    }

    spin() {
        this.isSpinning = true;
        this.isStopping = false;
        this.stopQueue = [];
        this.currentSpeed = this.spinSpeed;
    }

    stop(targetSymbols) {
        this.isStopping = true;
        this.stopQueue = [];

        for (let i = 0; i < 3; i++) {
            const nextSymbol = targetSymbols[i] || Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS);
            this.stopQueue.push(nextSymbol);
        }
    }

    finalizeStop() {
        this.isSpinning = false;
        this.isStopping = false;

        for (let i = 0; i < this.symbols.length; i++) {
            this.symbols[i].y = (i - 1) * this.symbolSpacing;
        }

        this.scene.tweens.add({
            targets: this,
            y: this.y + 6,
            duration: 120,
            yoyo: true,
            ease: 'Back.easeOut'
        });
    }

    preUpdate(time, delta) {
        if (!this.isSpinning) return;

        if (this.isStopping) {
            this.currentSpeed *= 0.985;
            if (this.currentSpeed < this.stopSlowSpeed) {
                this.currentSpeed = this.stopSlowSpeed;
            }
        }

        const move = this.currentSpeed * (delta / 16.6);
        let aligned = false;

        for (let symbol of this.symbols) {
            symbol.y += move;

            if (symbol.y >= 3 * this.symbolSpacing) {
                symbol.y -= this.symbols.length * this.symbolSpacing;
                aligned = true;

                if (this.isStopping && this.stopQueue.length > 0) {
                    symbol.setTexture(this.stopQueue.shift());
                } else {
                    symbol.setTexture(Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS));
                }

                this.scaleSymbol(symbol);
            }
        }

        if (this.isStopping && this.stopQueue.length === 0 && aligned) {
            this.finalizeStop();
        }
    }

}