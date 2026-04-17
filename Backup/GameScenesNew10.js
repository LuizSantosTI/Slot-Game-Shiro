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

this.load.audio('spin-sound', 'assets/spin-sound.mp3');
this.load.audio('background-sound', 'assets/background-sound.mp3');

}

create() {

this.add.image(0,0,'background').setOrigin(0);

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
).setOrigin(0,0.5);

this.totalCoinIcon = this.add.image(
this.coinText.x - 6,
CONFIG.COIN_TEXT_Y,
'coins-total'
)
.setOrigin(1,0.5)
.setDisplaySize(40,40);


// INPUT BOX

this.inputBox = this.add.image(
CONFIG.BASE_WIDTH/2,
CONFIG.BASE_HEIGHT/2,
'input-box'
)
.setDepth(900)
.setAlpha(0);

this.betInputText = this.add.text(
CONFIG.BASE_WIDTH/2,
CONFIG.BASE_HEIGHT/2,
'',
{
fontFamily: '"Press Start 2P"',
fontSize: '18px',
fill: '#ffffff'
}
)
.setOrigin(0.5)
.setDepth(901)
.setAlpha(0);


// WIN MESSAGE

this.winMessage = this.add.text(
CONFIG.BASE_WIDTH/2,
CONFIG.BASE_HEIGHT/2,
'',
{
fontFamily: '"Press Start 2P"',
fontSize: '28px',
fill: '#ffff00',
stroke: '#000',
strokeThickness: 6,
align: 'center'
}
)
.setOrigin(0.5)
.setDepth(1000)
.setAlpha(0);


// SONS

this.spinSound =
this.sound.add('spin-sound',{loop:true,volume:0.5});

this.backgroundSound =
this.sound.add('background-sound',{loop:true,volume:0.3});

this.backgroundSound.play();


// MÁSCARA

const g = this.make.graphics();

g.fillStyle(0xffffff);

g.fillRect(
CONFIG.REEL_AREA_X,
CONFIG.REEL_AREA_Y,
CONFIG.REEL_AREA_W,
CONFIG.REEL_AREA_H
);

const mask = g.createGeometryMask();


// REELS

CONFIG.REEL_X.forEach((x,i)=>{

const y =
CONFIG.REEL_AREA_Y +
CONFIG.SYMBOL_HEIGHT/2;

const reel =
new Reel(this,x,y,i);

reel.setMask(mask);

this.reels.push(reel);

});

this.createButtons();

// ⭐ CORREÇÃO — AGORA EXISTE
this.createKeyboardInput();

}

createButtons(){

// SPIN

this.spinHitZone = this.add.zone(
CONFIG.SPIN_BTN_X,
CONFIG.SPIN_BTN_Y,
CONFIG.SPIN_BTN_W,
CONFIG.SPIN_BTN_H
)
.setOrigin(0.5)
.setInteractive({useHandCursor:true})
.on('pointerdown',
()=>this.onSpinPressed()
);


// BET

this.betHitZone = this.add.zone(
CONFIG.LEFT_BTN1_X,
CONFIG.LEFT_BTN1_Y,
CONFIG.LEFT_BTN_W,
CONFIG.LEFT_BTN_H
)
.setOrigin(0.5)
.setInteractive({useHandCursor:true})
.on('pointerdown',
()=>this.openBetInput()
);


// MAX BET

this.maxBetHitZone = this.add.zone(
CONFIG.LEFT_BTN2_X,
CONFIG.LEFT_BTN2_Y,
CONFIG.LEFT_BTN_W,
CONFIG.LEFT_BTN_H
)
.setOrigin(0.5)
.setInteractive({useHandCursor:true})
.on('pointerdown',
()=>this.activateMaxBet()
);


// HOME

this.homeHitZone = this.add.zone(
CONFIG.HOME_BTN_X,
CONFIG.HOME_BTN_Y,
CONFIG.HOME_BTN_W,
CONFIG.HOME_BTN_H
)
.setOrigin(0.5)
.setInteractive({useHandCursor:true})
.on('pointerdown',()=>{

window.open(
'https://shop.shironeko.life/',
'_blank'
);

});

}



// 🎯 INPUT TECLADO (FUNÇÃO RESTAURADA)

createKeyboardInput(){

this.inputValue = '';

this.input.keyboard.on('keydown',(event)=>{

if(this.inputBox.alpha===0) return;

if(event.key>='0' && event.key<='9'){

this.inputValue += event.key;

let value =
parseInt(this.inputValue);

if(value > this.coins){

value = this.coins;

this.inputValue =
`${this.coins}`;

}

this.betInputText
.setText(this.inputValue);

}

if(event.key==='Backspace'){

this.inputValue =
this.inputValue.slice(0,-1);

this.betInputText
.setText(this.inputValue);

}

});

}



// ABRIR INPUT

openBetInput(){

this.maxBetMode=false;

this.inputValue='';

this.inputBox.setAlpha(1);
this.betInputText.setAlpha(1);

}



// MAX BET

activateMaxBet(){

this.maxBetMode=true;

this.betAmount=this.coins;

}



// SPIN

onSpinPressed(){

if(this.isSpinning) return;

if(this.coins<=0) return;


// DEFINE BET

if(this.maxBetMode){

this.betAmount=this.coins;

}

else if(this.inputBox.alpha===1){

this.betAmount =
parseInt(this.inputValue) || 1;

}


// DESCONTA

this.coins-=this.betAmount;

if(this.coins<0)
this.coins=0;

this.coinText
.setText(`${this.coins}`);


// LIMPA INPUT

this.inputValue='';

this.betInputText.setText('');

this.inputBox.setAlpha(0);
this.betInputText.setAlpha(0);

this.maxBetMode=false;


this.isSpinning=true;

this.spinSound.play();


// START SPIN

this.reels.forEach(
reel=>reel.spin()
);


// PARADA SUAVE

const stopTimes=[1200,1800,2400];

this.reels.forEach((reel,index)=>{

this.time.delayedCall(
stopTimes[index],
()=>reel.stopSequence()
);

});


// FINAL

this.time.delayedCall(
3200,
()=>{
this.spinSound.stop();
this.isSpinning=false;
this.checkWin();
}
);

}



// CHECK WIN — LINHA 2

checkWin(){

this.time.delayedCall(100,()=>{

const middleRowIndex=2;

const middleSymbols=
this.reels.map(
reel=>reel.symbols[middleRowIndex].texture.key
);

const s1=middleSymbols[0];
const s2=middleSymbols[1];
const s3=middleSymbols[2];

if(s1===s2 && s2===s3){

let reward=0;
let message='';

switch(s1){

case 'cat-symbol':
message='GOOD SHIRO';
break;

case 'bear-symbol':
reward=-10;
message='BEAR TRAP';
break;

case 'bull-symbol':
reward=10;
message='BIG WIN';
break;

case 'coins-symbol':
reward=20;
message='+20 COINS';
break;

case 'diamond-symbol':
reward=5;
message='+5 COINS';
break;

case 'cherry-symbol':
reward=5;
message='+5 COINS';
break;

}

this.coins+=reward;

if(this.coins<0)
this.coins=0;

this.coinText
.setText(`${this.coins}`);

this.showWinMessage(message);

}

});

}



// WIN MESSAGE

showWinMessage(text){

this.winMessage
.setText(text)
.setAlpha(1)
.setScale(0.5);

this.tweens.add({

targets:this.winMessage,

scale:1.4,

duration:250,

yoyo:true,

hold:1200,

onComplete:()=>{

this.winMessage.setAlpha(0);

}

});

}



update(time,delta){

this.reels.forEach(
reel=>reel.preUpdate(time,delta)
);

}

}