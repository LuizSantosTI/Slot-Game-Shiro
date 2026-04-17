import Phaser from 'phaser';
import { CONFIG } from '../config.js';
import Reel from '../entities/Reel.js';

export default class GameScene extends Phaser.Scene {

    constructor() {
        super('GameScene');

        this.coins = CONFIG.INITIAL_COINS;
        this.reels = [];
        this.isSpinning = false;
    }

    preload() {

        // =========================
        // BACKGROUND
        // =========================

        this.load.image('background', 'assets/caca-niquel.png');

        // =========================
        // SYMBOLS
        // =========================

        this.load.image('cat-symbol', 'assets/shiro.png');
        this.load.image('bull-symbol', 'assets/Touro.png');
        this.load.image('bear-symbol', 'assets/bear-symbol.webp');
        this.load.image('cherry-symbol', 'assets/cereja.png');
        this.load.image('diamond-symbol', 'assets/diamond-symbol.webp');
        this.load.image('coins-symbol', 'assets/coins-symbol.webp');

    }

    create() {

        // =========================
        // BACKGROUND
        // =========================

        this.add.image(0, 0, 'background').setOrigin(0, 0);

        // =========================
        // LOGO GATO
        // =========================

        this.logoCat = this.add.image(105, 105, 'cat-symbol').setDisplaySize(80, 80);

        // =========================
        // COINS UI
        // =========================

        this.add.image(CONFIG.COIN_TEXT_X - 25, CONFIG.COIN_TEXT_Y, 'coins-symbol').setDisplaySize(20, 20);

        this.coinText = this.add.text(CONFIG.COIN_TEXT_X, CONFIG.COIN_TEXT_Y, `${this.coins}`, {
            fontFamily: '"Press Start 2P"',
            fontSize: '14px',
            fill: '#ffd700',
            stroke: '#000',
            strokeThickness: 3
        }).setOrigin(0, 0.5);

        // =========================
        // WIN MESSAGE
        // =========================

        this.winMessage = this.add.text(
            CONFIG.BASE_WIDTH / 2,
            CONFIG.REEL_AREA_Y + 50,
            '',
            {
                fontFamily: '"Press Start 2P"',
                fontSize: '18px',
                fill: '#ffffff',
                stroke: '#000',
                strokeThickness: 4
            }
        ).setOrigin(0.5).setAlpha(0);

        // =========================
        // FUNDO DOS REELS (ARREDONDADO)
        // =========================

        const g = this.add.graphics();
        g.fillStyle(0xf5edd6, 1);
        const cornerRadius = 18;
        g.fillRoundedRect(CONFIG.REEL_AREA_X, CONFIG.REEL_AREA_Y, CONFIG.REEL_AREA_W, CONFIG.REEL_AREA_H, cornerRadius);

        // =========================
        // BORDA DECORATIVA (opcional)
        // =========================

        g.lineStyle(3, 0xffffff, 0.5);
        g.strokeRoundedRect(CONFIG.REEL_AREA_X, CONFIG.REEL_AREA_Y, CONFIG.REEL_AREA_W, CONFIG.REEL_AREA_H, cornerRadius);

        // =========================
        // MÁSCARA ARREDONDADA
        // =========================

        const maskGraphics = this.make.graphics();
        maskGraphics.fillStyle(0xffffff);
        maskGraphics.fillRoundedRect(CONFIG.REEL_AREA_X, CONFIG.REEL_AREA_Y, CONFIG.REEL_AREA_W, CONFIG.REEL_AREA_H, cornerRadius);
        const mask = maskGraphics.createGeometryMask();

        // =========================
        // CRIAR REELS
        // =========================

        CONFIG.REEL_X.forEach((x, i) => {

            const firstSymbolY = CONFIG.REEL_AREA_Y + CONFIG.SYMBOL_HEIGHT / 2;

            const reel = new Reel(this, x, firstSymbolY, i);

            // aplicar máscara arredondada
            reel.setMask(mask);

            this.reels.push(reel);
        });

        // =========================
        // SPIN BUTTON
        // =========================

        this.spinHitZone = this.add.zone(CONFIG.SPIN_BTN_X, CONFIG.SPIN_BTN_Y, CONFIG.SPIN_BTN_W, CONFIG.SPIN_BTN_H)
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.spinHitZone.on('pointerdown', () => this.onSpinPressed());

        // 🔴 DEBUG VISUAL DO BOTÃO SPIN
        this.spinDebug = this.add.rectangle(
            CONFIG.SPIN_BTN_X,
            CONFIG.SPIN_BTN_Y,
            CONFIG.SPIN_BTN_W,
            CONFIG.SPIN_BTN_H,
            0xff0000 // vermelho
        )
        .setOrigin(0.5)
        .setAlpha(0.5);

        // =========================
        // HOME BUTTON
        // =========================

        this.homeHitZone = this.add.zone(CONFIG.HOME_BTN_X, CONFIG.HOME_BTN_Y, CONFIG.HOME_BTN_W, CONFIG.HOME_BTN_H)
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.homeHitZone.on('pointerdown', () => {
            window.open('https://shop.shironeko.life/', '_blank');
        });

        // 🔵 DEBUG VISUAL DO BOTÃO HOME
        this.homeDebug = this.add.rectangle(
            CONFIG.HOME_BTN_X,
            CONFIG.HOME_BTN_Y,
            CONFIG.HOME_BTN_W,
            CONFIG.HOME_BTN_H,
            0x0000ff // azul
        )
        .setOrigin(0.5)
        .setAlpha(0.5);

    }

    // =========================
    // SPIN
    // =========================

    onSpinPressed() {

        if (this.isSpinning || this.coins < CONFIG.SPIN_COST) return;

        this.coins -= CONFIG.SPIN_COST;
        this.coinText.setText(`${this.coins}`);

        this.isSpinning = true;
        this.winMessage.setAlpha(0);

        this.reels.forEach(reel => reel.spin());

        this.time.delayedCall(CONFIG.SPIN_DURATION, () => this.stopSpin());
    }

    stopSpin() {

        const isWin = Math.random() < CONFIG.WIN_CHANCE;
        const forcedSymbol = Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS);

        this.reels.forEach((reel, index) => {

            let finalSymbols;

            if (isWin) {
                finalSymbols = [
                    Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS),
                    forcedSymbol,
                    Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS)
                ];
            } else {
                finalSymbols = [
                    Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS),
                    Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS),
                    Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS)
                ];
            }

            this.time.delayedCall(index * 300, () => {

                reel.stop(finalSymbols);

                if (index === this.reels.length - 1) {
                    this.isSpinning = false;
                    this.checkWin();
                }

            });

        });

    }

    checkWin() {

        const middleSymbols = this.reels.map(reel => reel.symbols[2].texture.key);

        if (middleSymbols[0] === middleSymbols[1] && middleSymbols[1] === middleSymbols[2]) {

            this.coins += CONFIG.WIN_REWARD;
            this.coinText.setText(`${this.coins}`);
            this.showWinMessage();

        }

    }

    showWinMessage() {

        this.winMessage.setText('YOU WIN!');

        this.tweens.add({
            targets: this.winMessage,
            alpha: 1,
            scale: 1.2,
            duration: 500,
            yoyo: true,
            hold: 1000,
            onComplete: () => {
                this.winMessage.setAlpha(0);
                this.winMessage.setScale(1);
            }
        });

    }

    update(time, delta) {
        this.reels.forEach(reel => reel.preUpdate(time, delta));
    }

}