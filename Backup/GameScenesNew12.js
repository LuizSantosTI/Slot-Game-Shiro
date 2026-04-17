import Phaser from 'phaser';
import { CONFIG } from '../config.js';
import Reel from '../entities/Reel.js';

export default class GameScene extends Phaser.Scene {

constructor() {

super('GameScene');

this.coins = CONFIG.INITIAL_COINS;
this.betAmount = 1;
this.maxBetMode = false;

this.reels = [];
this.isSpinning = false;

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

// 🔥 NOVO: animação especial do Shiro
this.load.spritesheet('shiro-win-sheet', 'assets/shiro_win.png', {
    frameWidth: 137,
    frameHeight: 137
});

// 🔥 NOVO: imagem redes sociais
this.load.image('redes', 'assets/redes.png');

this.load.audio('spin-sound', 'assets/spin-sound.mp3');
this.load.audio('background-sound', 'assets/background-sound.mp3');

}

create() {

this.add.image(0, 0, 'background').setOrigin(0);

// =====================
// ANIMATIONS
// =====================
this.anims.create({
    key: 'shiro-win-anim',
    frames: this.anims.generateFrameNumbers('shiro-win-sheet', { start: 0, end: 19 }),
    frameRate: 15,
    repeat: -1
});

// Sprite da animação (oculto por padrão)
this.shiroWinSprite = this.add.sprite(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2,
    'shiro-win-sheet'
)
.setOrigin(0.5)
.setDepth(2000)
.setScale(0.7)
.setAlpha(0);

// --- VISUALIZAÇÃO TEMPORÁRIA (REMOVER DEPOIS) ---
this.shiroWinSprite.setAlpha(1);
this.shiroWinSprite.play('shiro-win-anim');
this.time.delayedCall(5000, () => {
    this.shiroWinSprite.setAlpha(0);
    this.shiroWinSprite.stop();
});
// ----------------------------------------------

// =====================
// COINS
// =====================
this.coinText = this.add.text(
CONFIG.COIN_TEXT_X,
CONFIG.COIN_TEXT_Y,
`${this.coins}`,
{
fontFamily: '"Press Start 2P"',
fontSize: '21px',
fill: '#ffd700',
stroke: '#000',
strokeThickness: 4
}
).setOrigin(0, 0.5);

this.add.image(
this.coinText.x - 6,
CONFIG.COIN_TEXT_Y,
'coins-total'
).setOrigin(1, 0.5).setDisplaySize(40, 40);

// =====================
// INPUT
// =====================
this.inputBox = this.add.image(
CONFIG.BASE_WIDTH / 2,
CONFIG.BASE_HEIGHT / 2,
'input-box'
).setDepth(900).setAlpha(0);

this.betInputText = this.add.text(
CONFIG.BASE_WIDTH / 2,
CONFIG.BASE_HEIGHT / 2,
'',
{
fontFamily: '"Press Start 2P"',
fontSize: '18px',
fill: '#ffffff'
}
).setOrigin(0.5).setDepth(901).setAlpha(0);

// =====================
// WIN MESSAGE
// =====================
this.winMessage = this.add.text(
CONFIG.BASE_WIDTH / 2,
CONFIG.BASE_HEIGHT / 2,
'',
{
fontFamily: '"Press Start 2P"',
fontSize: '15px',
fill: '#ffff00',
stroke: '#000',
strokeThickness: 6
}
)
.setOrigin(0.5)
.setDepth(1000)
.setAlpha(0)
.setResolution(2);

// =====================
// SOUND
// =====================
this.spinSound = this.sound.add('spin-sound', { loop: true, volume: 0.5 });
this.backgroundSound = this.sound.add('background-sound', { loop: true, volume: 0.3 });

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
this.redesImg = this.add.image(45, 25, 'redes')
.setScale(0.65)
.setDepth(1500);

// =====================================================
// CALCULO REAL DO TAMANHO
// =====================================================
const imgWidth = this.redesImg.width * 0.65;
const imgHeight = this.redesImg.height * 0.65;

// metade exata
const halfW = imgWidth / 2;

// =====================================================
// 🔴 X (ESQUERDA)
// =====================================================
this.btn3 = this.add.zone(
45 - halfW / 2,
25,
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
45 + halfW / 2,
25,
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

this.spinHitZone = this.add.zone(
CONFIG.SPIN_BTN_X,
CONFIG.SPIN_BTN_Y,
CONFIG.SPIN_BTN_W,
CONFIG.SPIN_BTN_H
).setOrigin(0.5).setInteractive({ useHandCursor: true })
.on('pointerdown', () => this.onSpinPressed());

this.betHitZone = this.add.zone(
CONFIG.LEFT_BTN1_X,
CONFIG.LEFT_BTN1_Y,
CONFIG.LEFT_BTN_W,
CONFIG.LEFT_BTN_H
).setInteractive({ useHandCursor: true })
.on('pointerdown', () => this.openBetInput());

this.maxBetHitZone = this.add.zone(
CONFIG.LEFT_BTN2_X,
CONFIG.LEFT_BTN2_Y,
CONFIG.LEFT_BTN_W,
CONFIG.LEFT_BTN_H
).setInteractive({ useHandCursor: true })
.on('pointerdown', () => this.activateMaxBet());

this.homeHitZone = this.add.zone(
CONFIG.HOME_BTN_X,
CONFIG.HOME_BTN_Y,
CONFIG.HOME_BTN_W,
CONFIG.HOME_BTN_H
).setInteractive({ useHandCursor: true })
.on('pointerdown', () => {
window.open('https://shop.shironeko.life/', '_blank');
});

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

    // usa valor digitado
    this.betAmount = parseInt(this.inputValue) || 1;

}
else {

    // 🔥 GARANTE aposta padrão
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

// 🔥 RESETAR valor digitado
this.inputValue = '';

// 🔥 RESETAR modo MAX BET
this.maxBetMode = false;

// 🔥 RESET aposta padrão
this.betAmount = this.betAmount || 1;

// =====================
// RESET ANIMAÇÃO SHIRO
// =====================

this.shiroWinSprite.setAlpha(0).stop();

this.spinSound.play();

const result = this.generateResult();

this.reels.forEach(reel => reel.spin());

const stopTimes = [1200, 1800, 2400];

this.reels.forEach((reel, index) => {

this.time.delayedCall(stopTimes[index], () => {
reel.stopSequence(result[index]);
});

});

this.time.delayedCall(3200, () => {

this.spinSound.stop();
this.isSpinning = false;

this.checkWin();

});

}

// =====================
// RESULTADO
// =====================
generateResult() {

const symbols = CONFIG.SYMBOLS;

const isWin = Math.random() < CONFIG.WIN_CHANCE;

if (isWin) {
const symbol = Phaser.Utils.Array.GetRandom(symbols);
return [symbol, symbol, symbol];
}

let r1 = Phaser.Utils.Array.GetRandom(symbols);
let r2 = Phaser.Utils.Array.GetRandom(symbols);
let r3 = Phaser.Utils.Array.GetRandom(symbols);

while (r1 === r2 && r2 === r3) {
r3 = Phaser.Utils.Array.GetRandom(symbols);
}

return [r1, r2, r3];

}

// =====================
// CHECK WIN (ATUALIZADO)
// =====================
checkWin() {

this.time.delayedCall(100, () => {

const middleRowIndex = 2;

const middleSymbols = this.reels.map(
reel => reel.symbols[middleRowIndex].texture.key
);

const [s1, s2, s3] = middleSymbols;

if (!(s1 === s2 && s2 === s3)) return;

let reward = 0;
let message = '';

switch (s1) {

case 'cat-symbol':
reward = 100;
message = 'GOOD SHIRO\n+100 Coins';

// Tocar animação especial
this.shiroWinSprite.setAlpha(1);
this.shiroWinSprite.play('shiro-win-anim');

// Parar após alguns segundos
this.time.delayedCall(4000, () => {
    this.tweens.add({
        targets: this.shiroWinSprite,
        alpha: 0,
        duration: 500,
        onComplete: () => this.shiroWinSprite.stop()
    });
});
break;

case 'bear-symbol':
reward = -20;
message = 'BEAR TRAP\n-20 Coins';
break;

case 'bull-symbol':
reward = 30;
message = 'BULL WIN\n+30 Coins';
break;

case 'coins-symbol':
reward = 20;
message = 'COIN JACKPOT\n+20 Coins';
break;

case 'diamond-symbol':
reward = 10;
message = 'DIAMOND WIN\n+10 Coins';
break;

case 'cherry-symbol':
reward = 10;
message = 'CHERRY WIN\n+10 Coins';
break;

}

// 💰 devolve aposta + reward
const totalWin = this.betAmount + reward;

this.coins += totalWin;

if (this.coins < 0) this.coins = 0;

this.coinText.setText(`${this.coins}`);

this.showWinMessage(
`${message}\n+ Bet Returned: ${this.betAmount}\nTotal: ${totalWin}`
);

});

}

// =====================
// WIN UI
// =====================
showWinMessage(text) {

this.winMessage.setText(text)
.setAlpha(1)
.setScale(0.5);

this.tweens.add({
targets: this.winMessage,
scale: 1.4,
duration: 250,
yoyo: true,
hold: 1200,
onComplete: () => this.winMessage.setAlpha(0)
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