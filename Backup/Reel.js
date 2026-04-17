import Phaser from 'phaser';
import { CONFIG } from '../config.js';

export default class Reel extends Phaser.GameObjects.Container {
    constructor(scene, x, y, reelIndex) {
        super(scene, x, y);
        this.reelIndex = reelIndex;
        this.symbols = [];
        this.isSpinning = false;
        this.spinSpeed = 0;
        this.maxSpinSpeed = 25;
        this.symbolSpacing = CONFIG.SYMBOL_HEIGHT;

        // Create a mask for the reel area - PRECISE CLIPPING to the 400x391 area
        const maskShape = scene.make.graphics();
        maskShape.fillStyle(0xffffff);
        // Position mask strictly in screen space
        maskShape.fillRect(CONFIG.REEL_AREA_X, CONFIG.REEL_AREA_Y, CONFIG.REEL_AREA_W, CONFIG.REEL_AREA_H);
        const mask = maskShape.createGeometryMask();
        this.setMask(mask);

        // Initial symbols
        for (let i = -1; i < 4; i++) {
            const symbolKey = Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS);
            const symbol = scene.add.sprite(0, (i) * this.symbolSpacing, symbolKey);
            
            // Maintain original proportions, fit inside cell (max width approx 120px)
            const maxW = 120;
            const maxH = CONFIG.SYMBOL_HEIGHT - 10;
            const scale = Math.min(maxW / symbol.width, maxH / symbol.height);
            symbol.setScale(scale);
            
            this.add(symbol);
            this.symbols.push(symbol);
        }

        scene.add.existing(this);
    }

    spin() {
        this.isSpinning = true;
        this.spinSpeed = this.maxSpinSpeed;
    }

    stop(targetSymbols) {
        this.isSpinning = false;
        
        // Update symbol textures to the result
        // symbols[1], symbols[2], symbols[3] are visible
        this.symbols[1].setTexture(targetSymbols[0]); // top visible
        this.symbols[2].setTexture(targetSymbols[1]); // mid visible
        this.symbols[3].setTexture(targetSymbols[2]); // bot visible
        
        const maxW = 120;
        const maxH = CONFIG.SYMBOL_HEIGHT - 10;
        
        for (let i = 1; i <= 3; i++) {
            const scale = Math.min(maxW / this.symbols[i].width, maxH / this.symbols[i].height);
            this.symbols[i].setScale(scale);
        }
        
        // Reset positions to snap
        for (let i = 0; i < this.symbols.length; i++) {
            this.symbols[i].y = (i - 1) * this.symbolSpacing;
        }

        // Little bounce animation
        this.scene.tweens.add({
            targets: this,
            y: this.y + 5,
            duration: 100,
            yoyo: true,
            ease: 'Back.easeOut'
        });
    }

    preUpdate(time, delta) {
        if (!this.isSpinning) return;

        const moveAmount = this.spinSpeed * (delta / 16.6);
        for (let symbol of this.symbols) {
            symbol.y += moveAmount;
            
            // Recycle symbols
            if (symbol.y > 3 * this.symbolSpacing) {
                symbol.y -= this.symbols.length * this.symbolSpacing;
                symbol.setTexture(Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS));
                
                const maxW = 120;
                const maxH = CONFIG.SYMBOL_HEIGHT - 10;
                const scale = Math.min(1, maxW / symbol.width, maxH / symbol.height);
                symbol.setScale(scale);
            }
        }
    }
}