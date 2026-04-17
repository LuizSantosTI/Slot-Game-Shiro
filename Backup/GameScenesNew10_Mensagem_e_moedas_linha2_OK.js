import Phaser from 'phaser';
import { CONFIG } from '../config.js';
import Reel from '../entities/Reel.js';

export default class GameScene extends Phaser.Scene {

constructor() {

super('GameScene');

this.coins = CONFIG.INITIAL_COINS;

this.betAmount = 1;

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



// ⭐ TEXTO GRANDE CENTRAL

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

}

createButtons(){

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



onSpinPressed(){

if(this.isSpinning) return;

if(this.coins<=0) return;



this.coins--;

this.coinText.setText(`${this.coins}`);

this.isSpinning=true;



this.spinSound.play();



this.reels.forEach(
reel=>reel.spin()
);



// PARADA

this.reels.forEach((reel,index)=>{

this.time.delayedCall(

300+index*400,

()=>reel.stopSequence()

);

});



// ESPERA FINAL

this.time.delayedCall(

2400,

()=>{

this.spinSound.stop();

this.isSpinning=false;

this.checkWin();

}

);

}



checkWin(){

this.time.delayedCall(100,()=>{

// ⭐ AGORA USANDO LINHA 2 VISUAL

const middleRowIndex = 2;

const middleSymbols =

this.reels.map(
reel=>reel.symbols[middleRowIndex].texture.key
);

const s1 = middleSymbols[0];
const s2 = middleSymbols[1];
const s3 = middleSymbols[2];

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

this.coinText.setText(`${this.coins}`);

this.showWinMessage(message);

}

});

}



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