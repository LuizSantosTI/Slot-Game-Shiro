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

        this.symbolSpacing =
            CONFIG.SYMBOL_HEIGHT;

        this.stopQueue = [];

        this.isStopping = false;

        this.currentSpeed = this.spinSpeed;

        // ⭐ NOVO — símbolo compartilhado (vitória)
        this.sharedWinSymbol = null;

        // cria símbolos iniciais
        for (let i = -1; i < 4; i++) {

            const key =
                Phaser.Utils.Array.GetRandom(
                    CONFIG.SYMBOLS
                );

            const symbol =
                scene.add.sprite(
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

    scaleSymbol(symbol) {

        const maxW = 120;

        const maxH =
            CONFIG.SYMBOL_HEIGHT - 10;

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

        this.currentSpeed =
            this.spinSpeed;

    }



    // 🎰 PARADA COM PROBABILIDADE

    stopSequence(sharedSymbol = null) {

        this.isStopping = true;

        // ⭐ PROBABILIDADE 35%

        const winChance = 0.35;

        const shouldWin =
            Math.random() < winChance;

        // ⭐ se vier símbolo do GameScene usa ele
        if (sharedSymbol) {

            this.sharedWinSymbol =
                sharedSymbol;

        }

        // ⭐ se não tiver, cria um

        else if (shouldWin) {

            this.sharedWinSymbol =
                Phaser.Utils.Array.GetRandom(
                    CONFIG.SYMBOLS
                );

        }

        else {

            this.sharedWinSymbol =
                null;

        }

        // ⭐ GERA FILA NORMAL

        this.stopQueue =
            Phaser.Utils.Array.Shuffle(
                [...CONFIG.SYMBOLS]
            ).slice(0, 3);

    }



    finalizeStop() {

        this.isSpinning = false;

        this.isStopping = false;

        // REPOSICIONA TODOS PERFEITAMENTE
        for (let i = 0; i < this.symbols.length; i++) {

            this.symbols[i].y =
                (i - 1) *
                this.symbolSpacing;

        }

        // ⭐ FORÇA LINHA DO MEIO (index 2)

        if (this.sharedWinSymbol) {

            const middleIndex = 2;

            if (this.symbols[middleIndex]) {

                this.symbols[middleIndex]
                    .setTexture(
                        this.sharedWinSymbol
                    );

                this.scaleSymbol(
                    this.symbols[middleIndex]
                );

            }

        }

        // pequeno bounce final
        this.scene.tweens.add({

            targets: this,

            y: this.y + 6,

            duration: 120,

            yoyo: true,

            ease: 'Back.easeOut'

        });

    }



    preUpdate(time, delta) {

        if (!this.isSpinning)
            return;

        // desaceleração suave
        if (this.isStopping) {

            this.currentSpeed *= 0.985;

            if (this.currentSpeed <
                this.stopSlowSpeed)
                this.currentSpeed =
                    this.stopSlowSpeed;

        }

        const move =
            this.currentSpeed *
            (delta / 16.6);

        let aligned = false;

        for (let symbol of this.symbols) {

            symbol.y += move;

            // quando sai do fundo
            if (symbol.y >=
                3 * this.symbolSpacing) {

                symbol.y -=
                    this.symbols.length *
                    this.symbolSpacing;

                aligned = true;

                // troca textura
                if (
                    this.isStopping &&
                    this.stopQueue.length > 0
                ) {

                    symbol.setTexture(
                        this.stopQueue.shift()
                    );

                }

                else {

                    symbol.setTexture(
                        Phaser.Utils.Array.GetRandom(
                            CONFIG.SYMBOLS
                        )
                    );

                }

                this.scaleSymbol(symbol);

            }

        }

        // FINALIZA somente quando alinhado
        if (
            this.isStopping &&
            this.stopQueue.length === 0 &&
            aligned
        ) {

            this.finalizeStop();

        }

    }

}