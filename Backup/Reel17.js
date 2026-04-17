import { CONFIG } from '../config.js';

export default class Reel extends Phaser.GameObjects.Container {

    constructor(scene, x, y, reelIndex) {

        super(scene, x, y);

        this.reelIndex = reelIndex;

        this.symbols = [];

        this.isSpinning = false;
        this.isStopping = false;

        this.spinSpeed = 38;
        this.stopSlowSpeed = 12;

        this.symbolSpacing = CONFIG.SYMBOL_HEIGHT;

        this.stopQueue = [];

        this.currentSpeed = this.spinSpeed;

        this.forceColumn = null;

        for (let i = -1; i < 4; i++) {

            const key = Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS);

            const symbol = scene.add.sprite(
                0,
                i * this.symbolSpacing,
                key
            );

            this.scaleSymbol(symbol);

            this.add(symbol);

            this.symbols.push(symbol);
        }

        scene.add.existing(this);
    }

    // =========================
    // SCALE PERSONALIZADO
    // =========================
    scaleSymbol(symbol) {

        // 🔥 BASE MAIOR PARA TELAS MODERNAS
        let maxW = 150;
        let maxH = CONFIG.SYMBOL_HEIGHT - 5;
    
        // CHERRY
        if (symbol.texture.key === 'cherry-symbol') {
            maxW = 120;
            maxH = CONFIG.SYMBOL_HEIGHT - 10;
        }
    
        // COINS
        if (symbol.texture.key === 'coins-symbol') {
            maxW = 145;
            maxH = CONFIG.SYMBOL_HEIGHT - 15;
        }
    
        const scale = Math.min(
            maxW / symbol.width,
            maxH / symbol.height
        );
    
        symbol.setScale(scale);
    }

    spin() {

        this.isSpinning = true;
        this.isStopping = false;

        this.stopQueue = [];
        this.currentSpeed = this.spinSpeed;

        this.forceColumn = null;
    }

    stopSequence(forceSymbol = null) {

        this.isStopping = true;

        this.forceColumn = forceSymbol;

        this.stopQueue =
            Phaser.Utils.Array.Shuffle([...CONFIG.SYMBOLS]).slice(0, 3);
    }

    finalizeStop() {

        this.isSpinning = false;
        this.isStopping = false;

        for (let i = 0; i < this.symbols.length; i++) {
            this.symbols[i].y = (i - 1) * this.symbolSpacing;
        }

        // 🔥 FORÇA SÍMBOLO FINAL NO MEIO
        if (this.forceColumn) {

            const middleIndex = 2;

            this.symbols[middleIndex]
                .setTexture(this.forceColumn);

            this.scaleSymbol(this.symbols[middleIndex]);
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
                    symbol.setTexture(
                        Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS)
                    );
                }

                this.scaleSymbol(symbol);
            }
        }

        if (this.isStopping && this.stopQueue.length === 0 && aligned) {
            this.finalizeStop();
        }
    }
}