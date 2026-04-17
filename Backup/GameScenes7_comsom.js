import Phaser from 'phaser';
import { CONFIG } from '../config.js';
import Reel from '../entities/Reel.js';

export default class GameScene extends Phaser.Scene {

    constructor() {
        super('GameScene');

        this.coins = CONFIG.INITIAL_COINS;
        this.betAmount = CONFIG.SPIN_COST || 1;
        this.reels = [];
        this.isSpinning = false;
        this.customBetActive = false;
        this.inputValue = '';
        this.allInActive = false;
        this.spinSound = null; // Som do spin
    }

    preload() {
        this.load.image('background', 'assets/caca-niquel.png');
        this.load.image('cat-symbol', 'assets/shiro.png');
        this.load.image('bull-symbol', 'assets/Touro.png');
        this.load.image('bear-symbol', 'assets/bear-symbol.webp');
        this.load.image('cherry-symbol', 'assets/cereja.png');
        this.load.image('diamond-symbol', 'assets/diamond-symbol.webp');
        this.load.image('coins-symbol', 'assets/coins-symbol.webp');
        this.load.image('coins-total', 'assets/coins-total.png');
        this.load.image('input-box', 'assets/input-box.png');

        // Carregar som
        this.load.audio('spin-sound', 'assets/spin-sound.mp3');
    }

    create() {
        this.add.image(0, 0, 'background').setOrigin(0, 0);

        // Moedas
        this.coinText = this.add.text(CONFIG.COIN_TEXT_X, CONFIG.COIN_TEXT_Y, `${this.coins}`, {
            fontFamily: '"Press Start 2P"',
            fontSize: '21px',
            fill: '#ffd700',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0, 0.5);

        this.totalCoinIcon = this.add.image(this.coinText.x - 6, CONFIG.COIN_TEXT_Y, 'coins-total')
            .setOrigin(1, 0.5)
            .setDisplaySize(40, 40);

        // Bet - ocultamos a exibição
        this.betText = this.add.text(CONFIG.BASE_WIDTH / 2, CONFIG.SPIN_BTN_Y - 50, '', {
            fontFamily: '"Press Start 2P"',
            fontSize: '14px',
            fill: '#00ff00',
            stroke: '#000',
            strokeThickness: 3
        }).setOrigin(0.5);

        // Mensagem de vitória
        this.winMessage = this.add.text(CONFIG.BASE_WIDTH / 2, CONFIG.REEL_AREA_Y + 50, '', {
            fontFamily: '"Press Start 2P"',
            fontSize: '18px',
            fill: '#ffffff',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5).setAlpha(0);

        // Máscara para reels
        const maskGraphics = this.make.graphics();
        maskGraphics.fillStyle(0xffffff);
        maskGraphics.fillRect(CONFIG.REEL_AREA_X, CONFIG.REEL_AREA_Y, CONFIG.REEL_AREA_W, CONFIG.REEL_AREA_H);
        const mask = maskGraphics.createGeometryMask();

        // Criação dos reels
        CONFIG.REEL_X.forEach((x, i) => {
            const firstSymbolY = CONFIG.REEL_AREA_Y + CONFIG.SYMBOL_HEIGHT / 2;
            const reel = new Reel(this, x, firstSymbolY, i);
            reel.setMask(mask);
            this.reels.push(reel);
        });

        this.createButtons();

        // Input personalizado
        const centerX = CONFIG.BASE_WIDTH / 2;
        const centerY = CONFIG.BASE_HEIGHT / 2;

        this.inputBox = this.add.image(centerX, centerY, 'input-box')
            .setOrigin(0.5)
            .setDisplaySize(180, 40)
            .setVisible(false)
            .setInteractive({ useHandCursor: true });

        this.inputText = this.add.text(centerX, centerY, '', {
            fontFamily: '"Press Start 2P"',
            fontSize: '16px',
            fill: '#ffffff'
        }).setOrigin(0.5).setVisible(false);

        this.inputBox.on('pointerdown', () => {
            this.customBetActive = true;
            this.inputValue = '';
            this.inputText.setText('');
        });

        this.input.keyboard.on('keydown', (event) => {
            if (!this.customBetActive) return;

            if (event.key === 'Enter') {
                this.customBetActive = false;
                this.inputBox.setVisible(false);
                this.inputText.setVisible(false);
                const val = parseInt(this.inputValue) || CONFIG.SPIN_COST;
                this.betAmount = Math.min(val, this.coins);
                return;
            }

            if (event.key === 'Backspace') this.inputValue = this.inputValue.slice(0, -1);
            else if (!isNaN(parseInt(event.key))) this.inputValue += event.key;

            if (parseInt(this.inputValue) > this.coins) this.inputValue = `${this.coins}`;
            this.inputText.setText(this.inputValue);
        });

        // Inicializar som
        this.spinSound = this.sound.add('spin-sound');
    }

    createButtons() {
        const centerX = CONFIG.BASE_WIDTH / 2;
        const centerY = CONFIG.BASE_HEIGHT / 2;

        // BTN1 - All in
        this.leftBtn1HitZone = this.add.zone(CONFIG.LEFT_BTN1_X, CONFIG.LEFT_BTN1_Y, CONFIG.LEFT_BTN_W, CONFIG.LEFT_BTN_H)
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.leftBtn1HitZone.on('pointerdown', () => {
            this.betAmount = this.coins;
            this.allInActive = true;
            this.inputBox.setVisible(false);
            this.inputText.setVisible(false);
        });

        // BTN2 - Custom input
        this.leftBtn2HitZone = this.add.zone(CONFIG.LEFT_BTN2_X, CONFIG.LEFT_BTN2_Y, CONFIG.LEFT_BTN_W, CONFIG.LEFT_BTN_H)
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.leftBtn2HitZone.on('pointerdown', () => {
            this.inputBox.setPosition(centerX, centerY).setVisible(true);
            this.inputText.setPosition(centerX, centerY).setVisible(true);
            this.customBetActive = true;
        });

        // Spin
        this.spinHitZone = this.add.zone(CONFIG.SPIN_BTN_X, CONFIG.SPIN_BTN_Y, CONFIG.SPIN_BTN_W, CONFIG.SPIN_BTN_H)
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.spinHitZone.on('pointerdown', () => this.onSpinPressed());

        // Home
        this.homeHitZone = this.add.zone(CONFIG.HOME_BTN_X, CONFIG.HOME_BTN_Y, CONFIG.HOME_BTN_W, CONFIG.HOME_BTN_H)
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.homeHitZone.on('pointerdown', () => window.open('https://shop.shironeko.life/', '_blank'));
    }

    onSpinPressed() {
        if (this.isSpinning) return;

        if (this.customBetActive && this.inputValue) this.betAmount = Math.min(parseInt(this.inputValue), this.coins);
        else this.betAmount = Math.min(this.betAmount || CONFIG.SPIN_COST, this.coins);

        if (this.coins < this.betAmount) return;

        this.coins -= this.betAmount;
        this.coinText.setText(`${this.coins}`);

        this.isSpinning = true;
        this.inputValue = '';
        this.customBetActive = false;
        this.inputBox.setVisible(false);
        this.inputText.setVisible(false);
        this.allInActive = false;

        // Toca o som de spin em loop
        if (this.spinSound) this.spinSound.play({ loop: true });

        this.reels.forEach(reel => reel.spin());

        this.time.delayedCall(1200, () => this.stopSpin());
    }

    stopSpin() {
        const isWin = Math.random() < CONFIG.WIN_CHANCE;
        const forcedSymbol = Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS);

        this.reels.forEach((reel, index) => {
            let finalSymbols;
            if (isWin) finalSymbols = [
                Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS),
                forcedSymbol,
                Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS)
            ];
            else finalSymbols = [
                Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS),
                Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS),
                Phaser.Utils.Array.GetRandom(CONFIG.SYMBOLS)
            ];

            this.time.delayedCall(200 + index * 300, () => reel.stop(finalSymbols));

            // Quando última roleta para, para o som
            if (index === this.reels.length - 1) {
                this.time.delayedCall(1000 + index * 300, () => {
                    this.isSpinning = false;
                    this.checkWin();
                    if (this.spinSound) this.spinSound.stop();
                });
            }
        });
    }

    checkWin() {
        const middleSymbols = this.reels.map(reel => reel.symbols[1].texture.key);
        if (middleSymbols[0] === middleSymbols[1] && middleSymbols[1] === middleSymbols[2]) {
            this.coins += CONFIG.WIN_REWARD;
            this.coinText.setText(`${this.coins}`);
        }
    }

    update(time, delta) {
        this.reels.forEach(reel => reel.preUpdate(time, delta));
    }
}