import { CONFIG } from '../config.js';
import Reel from '../entities/Reel.js';

export default class GameScene extends Phaser.Scene {

constructor() {

super('GameScene');

console.log("GameScene carregou");
this.winInProgress = false;
this.coins = CONFIG.INITIAL_COINS;
this.betAmount = 1;
this.maxBetMode = false;

this.reels = [];
this.isSpinning = false;

}

preload() {
    
this.load.audio('fireworks-sound', 'assets/fogos.mp3');
this.load.audio('bull-sound', 'assets/som-touro.mp3');  
this.load.audio('cash-sound', 'assets/cash.mp3');    
this.load.audio('bear-failed', 'assets/bear-failed.mp3');
this.load.image('background', 'assets/caca-niquel.png');
this.load.audio('good-shiro', 'assets/good-shiro.mp3');

this.load.image('cat-symbol', 'assets/shiro.png');
this.load.image('bull-symbol', 'assets/Touro.png');
this.load.image('bear-symbol', 'assets/bear-symbol.png');
this.load.image('cherry-symbol', 'assets/cereja.png');
this.load.image('diamond-symbol', 'assets/diamond-symbol.png');
this.load.image('coins-symbol', 'assets/coins-symbol.png');

this.load.image('coins-total', 'assets/coins-total.png');
this.load.image('input-box', 'assets/input-box.png');

// 🔥 NOVO: Versão do Shiro festejando (Minha versão)
this.load.image('shiro-victory', 'assets/shiro-victory.png');
this.load.image('firework', 'assets/firework-particle.png');
this.load.image('bear-defeated', 'assets/bear-defeated-new.png');
this.load.image('chest-open', 'assets/treasure-chest-open.png');
this.load.image('bull-muscular', 'assets/bull-muscular.png');

// 🔥 NOVO: imagem redes sociais
this.load.image('redes', 'assets/redes.png');

this.load.audio('spin-sound', 'assets/spin-sound.mp3');
this.load.audio('background-sound', 'assets/background-sound.mp3');
this.load.audio('bear-failed-sound', 'assets/bear-failed.mp3');
this.load.audio('good-shiro-sound', 'assets/good-shiro.mp3');

this.load.html('fontfix', 'assets/fontfix.html');

}

create() {


    this.winMessage = this.add.text(
        CONFIG.BASE_WIDTH / 2,
        110,
        '',
        {
            fontFamily: '"Press Start 2P"',
            fontSize: '36px',
            fill: '#ffff00',
            stroke: '#000',
            strokeThickness: 4,
            align: 'center'
        }
    )
    .setOrigin(0.5, 0.6)
    .setDepth(5000)
    .setAlpha(0)
    .setPadding(0, 12, 0, 0); // 👈 ISSO AQUI resolve o corte

    
    console.log(this.textures.exists('shiro-victory'));
    console.log(this.textures.exists('bear-defeated'));
    console.log(this.textures.exists('bull-muscular'));


    this.cameras.main.setRoundPixels(true);

    setInterval(() => {
        console.log(
            "computed font:",
            window.getComputedStyle(this.coinText.canvas).fontFamily
        );
    }, 2000);

this.fireworksSound = this.sound.add('fireworks-sound', {volume: 0.8});
this.touroSound = this.sound.add('bull-sound', { volume: 0.3 });
this.cashSound = this.sound.add('cash-sound', { volume: 1.0 });
this.spinSound = this.sound.add('spin-sound', { loop: true, volume: 0.5 });
this.backgroundSound = this.sound.add('background-sound', { loop: true, volume: 0.3 });

// 🔥 NOVO SOM GOOD SHIRO
this.goodShiroSound = this.sound.add('good-shiro', { volume: 1.0 });

// 🐻 SOM DO URSO
this.bearFailedSound = this.sound.add(
    'bear-failed',
    { volume: 3.0 }
);

this.backgroundSound.play();

this.background = this.add.image(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.BASE_HEIGHT / 2,
    'background'
)
.setOrigin(0.5);

// 🔥 escala proporcional real
this.background.displayWidth = CONFIG.BASE_WIDTH;
this.background.displayHeight = CONFIG.BASE_HEIGHT;

// =====================
// CELEBRATION SPRITES
// =====================
this.shiroWinSprite = this.add.image(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2,
    'shiro-victory'
)
.setOrigin(0.5)
.setDepth(2000)
.setScale(0)
.setAlpha(0);

this.bearWinSprite = this.add.image(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2,
    'bear-defeated'
)
.setOrigin(0.5)
.setDepth(2000)
.setScale(0)
.setAlpha(0);

this.chestWinSprite = this.add.image(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2 + 30,
    'chest-open'
)
.setOrigin(0.5)
.setDepth(2000)
.setScale(0)
.setAlpha(0);

// 🔥 NOVO: Sprite do Touro Musculoso
this.bullWinSprite = this.add.image(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2,
    'bull-muscular'
)
.setOrigin(0.5)
.setDepth(2000)
.setScale(0)
.setAlpha(0);

this.fireworks = this.add.particles(0, 0, 'firework', {
    lifespan: 2300,
    speed: { min: 100, max: 200 },
    scale: { start: 0.1, end: 0 },
    alpha: { start: 1, end: 0 },
    gravityY: 100,
    blendMode: 'ADD',
    emitting: false
}).setDepth(1900);

this.coinParticles = this.add.particles(0, 0, 'coins-total', {
    lifespan: 1500,
    speed: { min: 200, max: 400 },
    angle: { min: 240, max: 300 },
    scale: { start: 0.5, end: 0.2 },
    gravityY: 400,
    emitting: false,
    rotate: { start: 0, end: 360 }
}).setDepth(2100);

this.sayGoodShiro = () => {
    if ('speechSynthesis' in window) {
        // Cancela vozes anteriores para não sobrepor
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance("GOOD SHIRO!");
        utterance.pitch = 2.0; // Voz bem aguda e fofa
        utterance.rate = 1.3;  // Um pouco mais rápido
        utterance.volume = 1.0;
        utterance.lang = 'en-US';
        window.speechSynthesis.speak(utterance);
    }
};

this.playShiroCelebration = (duration = 4000) => {

this.fireworksSound.stop();
this.fireworksSound.play();


    this.shiroWinSprite.setAlpha(1).setScale(0);

    this.shiroWinSprite.y =
        CONFIG.REEL_AREA_Y +
        CONFIG.REEL_AREA_H / 2;

    // 🎆 Fogos
    for (let i = 0; i < 8; i++) {

        this.time.delayedCall(i * 400, () => {

            const x = Phaser.Math.Between(
                50,
                CONFIG.BASE_WIDTH - 50
            );

            const y = Phaser.Math.Between(
                100,
                300
            );

            this.fireworks.explode(20, x, y);

        });

    }

    // 🔊 TOCAR GOOD SHIRO
    this.goodShiroSound.stop();
    this.goodShiroSound.play();

    // 🎯 Entrada (POP)
    this.tweens.add({

        targets: this.shiroWinSprite,
        scale: 0.7,
        ease: 'Back.easeOut',
        duration: 500

    });

    // 🐱 Pulo
    this.celebrationTween = this.tweens.add({

        targets: this.shiroWinSprite,

        y:
            (CONFIG.REEL_AREA_Y +
             CONFIG.REEL_AREA_H / 2) - 20,

        yoyo: true,
        repeat: -1,
        duration: 300,
        ease: 'Sine.easeInOut'

    });

    // 🔄 Balanço
    this.rockingTween = this.tweens.add({

        targets: this.shiroWinSprite,

        angle: { from: -5, to: 5 },

        yoyo: true,
        repeat: -1,
        duration: 200,
        ease: 'Sine.easeInOut'

    });

    // ⏱ Finalizar
    this.time.delayedCall(duration, () => {

        this.tweens.add({

            targets: this.shiroWinSprite,

            scale: 0,
            alpha: 0,

            duration: 300,

            onComplete: () => {

                if (this.celebrationTween)
                    this.celebrationTween.stop();

                if (this.rockingTween)
                    this.rockingTween.stop();

                this.shiroWinSprite.setAngle(0);

                this.shiroWinSprite.y =
                    CONFIG.REEL_AREA_Y +
                    CONFIG.REEL_AREA_H / 2;

            }

        });

    });

};

this.playBearTrapCelebration = (duration = 4000) => {
    this.bearWinSprite.setAlpha(1).setScale(0);
    this.bearWinSprite.y = CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2;

    // 🔥 Som do Urso
    this.bearFailedSound.stop();
    this.bearFailedSound.play();

    // 🎯 Entrada (POP)
    this.tweens.add({
        targets: this.bearWinSprite,
        scale: 0.7,
        ease: 'Back.easeOut',
        duration: 500
    });

    // 😵 Tremer (Tonto)
    this.shakeTween = this.tweens.add({
        targets: this.bearWinSprite,
        x: { from: (CONFIG.BASE_WIDTH / 2) - 3, to: (CONFIG.BASE_WIDTH / 2) + 3 },
        yoyo: true,
        repeat: -1,
        duration: 50,
        ease: 'Linear'
    });

    // ⏱ Finalizar
    this.time.delayedCall(duration, () => {
        this.tweens.add({
            targets: this.bearWinSprite,
            scale: 0,
            alpha: 0,
            duration: 300,
            onComplete: () => {
                if (this.shakeTween) this.shakeTween.stop();
                this.bearWinSprite.y = CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2;
                this.bearWinSprite.x = CONFIG.BASE_WIDTH / 2;
            }
        });
    });
};

this.playChestCelebration = (duration = 4000) => {

    // 🔊 CASH SOUND (AQUI!)
    if (this.cashSound) {
        this.cashSound.stop();
        this.cashSound.play();
    }

    this.chestWinSprite.setAlpha(1).setScale(0);
    this.chestWinSprite.y = CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2 + 30;

    // 🎯 Entrada (POP)
    this.tweens.add({
        targets: this.chestWinSprite,
        scale: 0.7,
        ease: 'Back.easeOut',
        duration: 500
    });

    // 💰 Moedas
    const coinTimer = this.time.addEvent({
        delay: 100,
        repeat: 20,
        callback: () => {
            this.coinParticles.explode(5, this.chestWinSprite.x, this.chestWinSprite.y - 10);
        }
    });

    // ⏱ Finalizar
    this.time.delayedCall(duration, () => {
        this.tweens.add({
            targets: this.chestWinSprite,
            scale: 0,
            alpha: 0,
            duration: 300,
            onComplete: () => {
                this.chestWinSprite.y = CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2 + 30;
            }
        });
    });
};

this.playBullCelebration = (duration = 4000) => {

    this.bullWinSprite.setAlpha(1).setScale(0);
    this.bullWinSprite.y = CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2;

    // 🔥 Som do Touro
this.touroSound.stop();
this.touroSound.play();

    // 🎯 Entrada (POP)
    this.tweens.add({
        targets: this.bullWinSprite,
        scale: 0.8,
        ease: 'Back.easeOut',
        duration: 500
    });

    // 🧠 animação CONTROLADA (sem loop infinito)
    this.tweens.add({
        targets: this.bullWinSprite,
        y: this.bullWinSprite.y - 10,
        duration: 600,
        ease: 'Sine.easeInOut'
    });

    // ⏱ Finalizar (igual os outros)
    this.time.delayedCall(duration, () => {

        this.tweens.add({
            targets: this.bullWinSprite,
            scale: 0,
            alpha: 0,
            duration: 300,
            onComplete: () => {

                this.bullWinSprite.y =
                    CONFIG.REEL_AREA_Y +
                    CONFIG.REEL_AREA_H / 2;

                this.bullWinSprite.setScale(0);
            }
        });

    });
};

// ----------------------------------------------
// VISUALIZAÇÃO TESTE (Sequência Completa)
// ----------------------------------------------

// this.playShiroCelebration(2500);
// this.time.delayedCall(3000, () => this.playBearTrapCelebration(2500));
// this.time.delayedCall(6000, () => this.playChestCelebration(2500));
// this.time.delayedCall(9000, () => this.playBullCelebration(2500));

// ----------------------------------------------
// =====================
// COINS (VERSÃO FINAL LIMPA)
// =====================

// container (ícone + texto juntos)
this.coinContainer = this.add.container(
    CONFIG.COIN_TEXT_X,
    CONFIG.COIN_TEXT_Y
);

// ícone moeda
const coinIcon = this.add.image(-12, 0, 'coins-total')
    .setDisplaySize(60, 60)
    .setOrigin(1, 0.5);

// texto moedas (FIXO - NÃO MUDA FONTE)
this.coinText = this.add.text(0, 0, String(this.coins), {
    fontFamily: 'Arial',
    fontSize: '60px',
    color: '#ffd700',
    stroke: '#000000',
    strokeThickness: 3
})
.setOrigin(0, 0.5)
.setResolution(2);

// adiciona tudo no container
this.coinContainer.add([coinIcon, this.coinText]);


// valor inicial
this.coinText.setText(String(this.coins));

// =====================
// INPUT BOX
// =====================
this.inputBox = this.add.image(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.BASE_HEIGHT / 2,
    'input-box'
)
.setDepth(900)
.setAlpha(0);


// =====================
// BET INPUT TEXT (FIX ESTABILIZADO)
// =====================
this.betInputText = this.add.text(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.BASE_HEIGHT / 2,
    '',
    {
        fontFamily: '"Press Start 2P"',
        fontSize: '18px',
        fill: '#ffffff',
        stroke: '#000',
        strokeThickness: 3
    }
)
.setOrigin(0.5)
.setDepth(901)
.setAlpha(0)
.setResolution(2); // 🔥 IMPORTANTE






// =====================
// SOUND
// =====================

this.spinSound = this.sound.add('spin-sound', { loop: true, volume: 0.5 });

this.backgroundSound = this.sound.add(
'background-sound',
{ loop: true, volume: 0.3 }
);

// 🔥 SOM DO GOOD SHIRO
this.goodShiroSound = this.sound.add(
'good-shiro',
{ volume: 1.0 }
);

this.backgroundSound.play();



// =====================
// MASK
// =====================
const g = this.make.graphics();

g.fillStyle(0xffffff);

g.fillRect(
CONFIG.REEL_AREA_X,
CONFIG.REEL_AREA_Y,
CONFIG.REEL_AREA_W,
CONFIG.REEL_AREA_H
);

const mask = g.createGeometryMask();

// =====================
// REELS
// =====================
CONFIG.REEL_X.forEach((x, i) => {

const y = CONFIG.REEL_AREA_Y + CONFIG.SYMBOL_HEIGHT / 2;

const reel = new Reel(this, x, y, i);
reel.setMask(mask);

this.reels.push(reel);

});


// =====================
// IMAGEM BASE
// =====================
this.redesImg = this.add.image(75, 55, 'redes')

.setScale(0.25)
.setDepth(1500);


// =====================================================
// CALCULO REAL DO TAMANHO
// =====================================================
const imgWidth = this.redesImg.width * 0.20;
const imgHeight = this.redesImg.height * 0.20;

// metade exata
const halfW = imgWidth / 2;

// =====================================================
// 🔴 X (ESQUERDA)
// =====================================================
this.btn3 = this.add.zone(
60 - halfW / 2,
35,
halfW,
imgHeight
)
.setInteractive({ useHandCursor: true })
.on('pointerdown', () => {
window.open('https://x.com/shiro', '_blank');
});

// =====================================================
// 🟢 TELEGRAM (DIREITA)
// =====================================================
this.btn4 = this.add.zone(
75 + halfW / 2,
38,
halfW,
imgHeight
)
.setInteractive({ useHandCursor: true })
.on('pointerdown', () => {
window.open('https://t.me/Shiro_Community', '_blank');
});

// =====================
// BOTÕES EXISTENTES
// =====================
this.createButtons();
this.createKeyboardInput();

}

// =====================
// BOTÕES
// =====================
createButtons() {

    // =========================
    // SPIN HITZONE
    // =========================
    this.spinHitZone = this.add.zone(
        CONFIG.SPIN_BTN_X,
        CONFIG.SPIN_BTN_Y,
        CONFIG.SPIN_BTN_W,
        CONFIG.SPIN_BTN_H
    )
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () => this.onSpinPressed());


    // =========================
    // BET HITZONE
    // =========================
    this.betHitZone = this.add.zone(
        CONFIG.LEFT_BTN2_X,
        CONFIG.LEFT_BTN2_Y,
        CONFIG.LEFT_BTN_W,
        CONFIG.LEFT_BTN_H
    )
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () => this.openBetInput());


    // =========================
    // MAXBET HITZONE
    // =========================
    this.maxBetHitZone = this.add.zone(
        CONFIG.LEFT_BTN1_X,
        CONFIG.LEFT_BTN1_Y,
        CONFIG.LEFT_BTN_W,
        CONFIG.LEFT_BTN_H
    )
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () => this.activateMaxBet());


    // =========================
    // HOME HITZONE
    // =========================
    this.homeHitZone = this.add.zone(
        CONFIG.HOME_BTN_X,
        CONFIG.HOME_BTN_Y,
        CONFIG.HOME_BTN_W,
        CONFIG.HOME_BTN_H
    )
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () => {
        window.open('https://shop.shironeko.life/', '_blank');
    });


    // =========================
    // DEBUG VISUAL (FRONT LAYER)
    // =========================
    if (this.debugButtons) {

        const drawDebug = (x, y, w, h, color) => {
            const r = this.add.rectangle(x, y, w, h, color, 0.5);

            r.setDepth(999999);        // 🔥 sempre na frente de tudo
            r.setScrollFactor(0);      // 🔥 não move com câmera
            r.setOrigin(0.5);

            return r;
        };

        // 🔴 SPIN
        this.spinDebug = drawDebug(
            CONFIG.SPIN_BTN_X,
            CONFIG.SPIN_BTN_Y,
            CONFIG.SPIN_BTN_W,
            CONFIG.SPIN_BTN_H,
            0xff0000
        );

        // 🔵 BET
        this.betDebug = drawDebug(
            CONFIG.LEFT_BTN2_X,
            CONFIG.LEFT_BTN2_Y,
            CONFIG.LEFT_BTN_W,
            CONFIG.LEFT_BTN_H,
            0x0000ff
        );

        // 🟢 MAXBET
        this.maxBetDebug = drawDebug(
            CONFIG.LEFT_BTN1_X,
            CONFIG.LEFT_BTN1_Y,
            CONFIG.LEFT_BTN_W,
            CONFIG.LEFT_BTN_H,
            0x00ff00
        );

        // 🟡 HOME
        this.homeDebug = drawDebug(
            CONFIG.HOME_BTN_X,
            CONFIG.HOME_BTN_Y,
            CONFIG.HOME_BTN_W,
            CONFIG.HOME_BTN_H,
            0xffff00
        );
    }
}


// =====================
// INPUT
// =====================
createKeyboardInput() {

this.inputValue = '';

this.input.keyboard.on('keydown', (event) => {

if (this.inputBox.alpha === 0) return;

if (event.key >= '0' && event.key <= '9') {

this.inputValue += event.key;

let value = parseInt(this.inputValue);

if (value > this.coins) {
value = this.coins;
this.inputValue = `${this.coins}`;
}

let coinText = (value === 1) ? "coin" : "coins";

this.betInputText.setText(`${value} ${coinText}`);

}

if (event.key === 'Backspace') {
this.inputValue = this.inputValue.slice(0, -1);
this.betInputText.setText(this.inputValue);
}

});

}

openBetInput() {

this.betInputText.setText('0 coins');
this.maxBetMode = false;
this.inputValue = '';

this.inputBox.setAlpha(1);
this.betInputText.setAlpha(1);

}

activateMaxBet() {

this.maxBetMode = true;
this.betAmount = this.coins;

}

onSpinPressed() {

    if (this.isSpinning) return;
    if (this.coins <= 0) return;

    this.isSpinning = true;

    // =====================
    // DEFINIR APOSTA
    // =====================

    if (this.maxBetMode) {
        this.betAmount = this.coins;
    }
    else if (this.inputBox.alpha === 1) {
        this.betAmount = parseInt(this.inputValue) || 1;
    }
    else {
        this.betAmount = 1;
    }

    // =====================
    // DESCONTAR
    // =====================

    this.coins -= this.betAmount;

    if (this.coins < 0)
        this.coins = 0;

    this.coinText.setText(`${this.coins}`);

    // =====================
    // RESET INPUT
    // =====================

    this.inputBox.setAlpha(0);
    this.betInputText.setAlpha(0);

    this.inputValue = '';
    this.maxBetMode = false;

    // =====================
    // RESET ANIMAÇÕES WIN
    // =====================

    this.tweens.add({
        targets: this.shiroWinSprite,
        scale: 0,
        alpha: 0,
        duration: 100,
        onComplete: () => {
            if (this.celebrationTween) this.celebrationTween.stop();
            if (this.rockingTween) this.rockingTween.stop();
            if (this.shakeTween) this.shakeTween.stop();

            this.shiroWinSprite.setAngle(0);
        }
    });

    // =====================
    // SPIN SOUND (START)
    // =====================

    this.spinSound.stop();
    this.spinSound.setVolume(0.5);
    this.spinSound.play();

    // =====================
    // SPIN REELS
    // =====================

    const result = this.generateResult();

    this.reels.forEach(reel => reel.spin());

    const stopTimes = [1200, 1800, 2400];

    this.reels.forEach((reel, index) => {

        this.time.delayedCall(stopTimes[index], () => {
            reel.stopSequence(result[index]);
        });

    });

    // =====================
    // FINALIZAÇÃO SINCRONIZADA
    // =====================

    const finalStopTime = Math.max(...stopTimes);

    this.time.delayedCall(finalStopTime + 300, () => {

        // fade out suave do som (opcional mais profissional)
        this.tweens.add({
            targets: this.spinSound,
            volume: 0,
            duration: 200,
            onComplete: () => {
                this.spinSound.stop();
                this.spinSound.setVolume(0.5); // reset para próxima rodada
            }
        });

        this.isSpinning = false;

        this.checkWin();
    });
}

generateResult() {

const symbols = CONFIG.SYMBOLS;

const isWin = Math.random() < CONFIG.WIN_CHANCE;

if (isWin) {

const symbol =
Phaser.Utils.Array.GetRandom(symbols);

return [symbol, symbol, symbol];

}

let r1 =
Phaser.Utils.Array.GetRandom(symbols);

let r2 =
Phaser.Utils.Array.GetRandom(symbols);

let r3 =
Phaser.Utils.Array.GetRandom(symbols);

while (r1 === r2 && r2 === r3) {

r3 =
Phaser.Utils.Array.GetRandom(symbols);

}

return [r1, r2, r3];

}

// =====================
// CHECK WIN (ATUALIZADO)
// =====================
checkWin() {

    this.time.delayedCall(100, () => {

        try {



            if (this.celebrationTween) this.celebrationTween.stop();
            if (this.rockingTween) this.rockingTween.stop();
            if (this.shakeTween) this.shakeTween.stop();

            const middleRowIndex = 2;

            const middleSymbols = this.reels.map(reel => {

                const symbol = reel.symbols?.[middleRowIndex];

                if (!symbol || !symbol.texture) return null;

                return symbol.texture.key;
            });

            if (middleSymbols.includes(null)) return;

            const [s1, s2, s3] = middleSymbols;

            if (!(s1 === s2 && s2 === s3)) return;

            let reward = 0;

            // 🔥 IMPORTANTE: reset visual antes de nova animação
            const resetSprite = (sprite) => {
                if (!sprite) return;
                sprite.setAlpha(0);
                sprite.setScale(0);
                sprite.setAngle(0);
            };

            resetSprite(this.shiroWinSprite);
            resetSprite(this.bearWinSprite);
            resetSprite(this.chestWinSprite);
            resetSprite(this.bullWinSprite);

            switch (s1) {

                case 'cat-symbol':
                    reward = 100;
                    this.playShiroCelebration(1500);
                    break;

                case 'bear-symbol':
                    reward = -20;
                    this.playBearTrapCelebration(1500);
                    break;

                case 'bull-symbol':
                    reward = 30;
                    this.playBullCelebration(1500);
                    break;

                case 'coins-symbol':
                    reward = 20;
                    this.playChestCelebration(1500);
                    break;

                case 'diamond-symbol':
                    reward = 10;
                    break;

                case 'cherry-symbol':
                    reward = 10;
                    break;
            }

            const totalWin = this.betAmount + reward;

            this.coins += totalWin;

            if (this.coins < 0) this.coins = 0;

            this.coinText.setText(String(this.coins));

            this.showWinMessage(
                `${reward >= 0 ? '+' : ''}${reward} Coins`
            );

        } catch (e) {

            console.error("CHECKWIN ERROR:", e);

        }

    });
}

// =====================
// WIN UI
// =====================
showWinMessage(text) {

    // 🔥 segurança caso ainda não exista
    if (!this.winMessage) return;

    // define texto
    this.winMessage.setText(text);

    // garante posição no topo (caso você queira forçar sempre)
    this.winMessage.setPosition(
        CONFIG.BASE_WIDTH / 2,
        80
    );

    // aparece
    this.winMessage.setAlpha(1);

    // reset escala antes de animar
    this.winMessage.setScale(0.9);

    // animação de destaque
    this.tweens.add({
        targets: this.winMessage,
        scale: 1.15,
        duration: 250,
        ease: 'Back.easeOut',
        yoyo: true,
        hold: 1200,
        onComplete: () => {
            this.winMessage.setAlpha(0);
            this.winMessage.setScale(0.9);
        }
    });
}

// =====================
// UPDATE
// =====================
update(time, delta) {

this.reels.forEach(reel =>
reel.preUpdate(time, delta)
);

}

}