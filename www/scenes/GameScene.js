import { CONFIG } from '../config.js';
import Reel from '../entities/Reel.js';


export default class GameScene extends Phaser.Scene {

    constructor() {

        super('GameScene');
    
        console.log("GameScene carregou");
    
        this.winInProgress = false;
    
        const FIRST_TIME_KEY = "shiro_first_time";
        const COINS_KEY = "player_coins";
    
        const isFirstTime = localStorage.getItem(FIRST_TIME_KEY);
        const savedCoins = localStorage.getItem(COINS_KEY);
    
        if (!isFirstTime) {
    
            // 🆕 PRIMEIRA VEZ NO JOGO
            this.coins = 100;
    
            localStorage.setItem(COINS_KEY, "100");
            localStorage.setItem(FIRST_TIME_KEY, "true");
    
        } else {
    
            // 💾 JÁ JOGOU ANTES
            this.coins = savedCoins !== null
                ? parseInt(savedCoins)
                : 100;
    
            // segurança contra NaN
            if (isNaN(this.coins)) {
                this.coins = 100;
            }
        }
    
        this.betAmount = 1;
        this.maxBetMode = false;
    
        this.reels = [];
        this.isSpinning = false;
    }

preload() {

this.load.image('sound-on', 'assets/sound-on.png');
this.load.image('sound-off', 'assets/sound-off.png');

this.load.image('telegram', 'assets/telegram.png');
this.load.image('twitter', 'assets/twitter.png');

this.load.image('exit', 'assets/exit-button.png');
this.load.image('press-exit', 'assets/press-exit.png');

this.load.image('take', 'assets/take-button.png');
this.load.image('press-take', 'assets/press-take.png');

    this.load.audio('you-win', 'assets/you-win.mp3');
    // BOTÕES NORMAIS

this.load.image('spin', 'assets/spin-button.png');
this.load.image('bet', 'assets/bet-button.png');
this.load.image('maxbet', 'assets/maxbet-button.png');

    // BOTÕES pressionados

this.load.image('press-spin', 'assets/press-spin.png');
this.load.image('press-bet', 'assets/press-bet.png');
this.load.image('press-maxbet', 'assets/press-maxbet.png');
    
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

this.load.audio('spin-sound', 'assets/spin-sound.mp3');
this.load.audio('background-sound', 'assets/background-sound.mp3');
this.load.audio('bear-failed-sound', 'assets/bear-failed.mp3');
this.load.audio('good-shiro-sound', 'assets/good-shiro.mp3');

this.load.html('fontfix', 'assets/fontfix.html');

}

// EXIT GAME

exitGame() {

    console.log("Saindo do jogo...");

    if (navigator.app) {

        navigator.app.exitApp();

    }
    else {

        window.close();

    }

}


// ==============================
// SHIRO HTML OVERLAY CONTROLLER
// ==============================

showShiroHTML() {

    fetch('assets/shiro-victory.html')
        .then(res => res.text())
        .then(html => {

            this.shiroHtmlContainer.innerHTML = html;
            this.shiroHtmlContainer.style.display = "block";

            // força reset da animação CSS
            this.shiroHtmlContainer.classList.remove("show");
            void this.shiroHtmlContainer.offsetWidth;
            this.shiroHtmlContainer.classList.add("show");
        })
        .catch(err => {
            console.error("Erro carregando shiro-victory.html:", err);
        });
}

hideShiroHTML(delay = 2500) {

    setTimeout(() => {
        if (!this.shiroHtmlContainer) return;

        this.shiroHtmlContainer.style.display = "none";
        this.shiroHtmlContainer.innerHTML = "";
    }, delay);
}

create() {

    console.log("Capacitor:", window.Capacitor);
console.log("Plugins:", window.Capacitor?.Plugins);
console.log("App:", window.Capacitor?.Plugins?.App);
console.log("exitApp:", window.Capacitor?.Plugins?.App?.exitApp);

    // =====================
// CONTROLE VISITA PÁGINA
// =====================

this.visitStartTime = null;
this.waitingVisitReturn = false;

document.addEventListener("visibilitychange", () => {

    // saiu da página
    if (document.hidden) {

        if (this.waitingVisitReturn) {

            console.log("Saiu do jogo — iniciando contagem");

            this.visitStartTime = Date.now();

        }

    }
    else {

        // voltou para o jogo
        if (this.waitingVisitReturn && this.visitStartTime) {

            const timeSpent =
                (Date.now() - this.visitStartTime) / 1000;

            console.log("Tempo fora:", timeSpent);

            if (timeSpent >= 30) {

                console.log("GANHOU MOEDAS!");

                this.rewardFreeCoins();

            }
            else {

                console.log("Tempo insuficiente");

            }

            this.waitingVisitReturn = false;
            this.visitStartTime = null;

        }

    }

});



    // ESC (PC)

    this.input.keyboard.on('keydown', (event) => {

        if (event.key === "Escape") {
    
            this.closeBetInput();
    
        }
    
    });

     // BACK (Android)

     document.addEventListener("backbutton", (event) => {

        if (this.inputBox.alpha === 1) {
    
            console.log("BACK pressionado");
    
            event.preventDefault();
    
            this.closeBetInput();
    
        }
    
    }, false);





    this.shiroHtmlContainer = document.createElement("div");

    this.shiroHtmlContainer.id = "shiro-win-html";
    
    document.body.appendChild(this.shiroHtmlContainer);
    
    // 🔥 FORÇA VISIBILIDADE TOTAL (DEBUG)
    Object.assign(this.shiroHtmlContainer.style, {
        position: "fixed",
        top: "0px",
        left: "0px",
        width: "100vw",
        height: "100vh",
        zIndex: "999999999",
        pointerEvents: "none",
        display: "block"
    });
    
    const updateShiroPosition = () => {

        // pega posição real do canvas Phaser na tela
        const canvas = this.sys.game.canvas;
        const rect = canvas.getBoundingClientRect();
    
        // centro REAL do canvas (não da tela inteira)
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
    
        // ajuste vertical pra descer um pouco (slot machine area)
        const finalY = centerY - 350;
    
        this.shiroHtmlContainer.style.position = "fixed";
        this.shiroHtmlContainer.style.left = `${centerX}px`;
        this.shiroHtmlContainer.style.top = `${finalY}px`;
        this.shiroHtmlContainer.style.transform = "translate(-50%, -50%)";
        this.shiroHtmlContainer.style.zIndex = "999999";
        this.shiroHtmlContainer.style.width = "100%";
        this.shiroHtmlContainer.style.textAlign = "center";
        this.shiroHtmlContainer.style.pointerEvents = "none";
    };
    
    // aplica na criação
    updateShiroPosition();
    
    // ajusta rotação / resize
    window.addEventListener("resize", updateShiroPosition);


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

    // Animacao shiroHTML ARCADE

    this.shiroWinText = this.add.text(
        CONFIG.BASE_WIDTH / 2,
        140,
        '',
        {
            fontFamily: '"Press Start 2P"',
            fontSize: '34px',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 8,
            align: 'center'
        }
    )
    .setOrigin(0.5)
    .setDepth(9999)
    .setAlpha(0);

    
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
this.touroSound = this.sound.add('bull-sound', { volume: 0.6 });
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

// 💎 DIAMOND SPRITE
this.diamondWinSprite = this.add.image(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2,
    'diamond-symbol'
)
.setOrigin(0.5)
.setDepth(2000)
.setScale(0)
.setAlpha(0);

// 🍒 CEREJA SPRITE
this.cerejaWinSprite = this.add.image(
    CONFIG.BASE_WIDTH / 2,
    CONFIG.REEL_AREA_Y + CONFIG.REEL_AREA_H / 2,
    'cherry-symbol'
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

    const durationFinal = duration;
    const htmlDuration = duration;
    // =========================
// SHIRO HTML + SPRITE JUNTOS
// =========================
this.showShiroVictoryHTML();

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

    // 🔊 GOOD SHIRO
    this.goodShiroSound.stop();
    this.goodShiroSound.play();

    // 🎯 Entrada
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

    // ⏱ FINALIZAR
    this.time.delayedCall(durationFinal, () => {

        // 🔥 HTML OFF
        if (this.shiroHtmlContainer) {
            this.shiroHtmlContainer.style.transition = "0.3s ease";
            const el = this.shiroHtmlContainer.querySelector(".container");

            if (el) {
                el.classList.add("hide");
            }
            
            setTimeout(() => {
                this.shiroHtmlContainer.style.display = "none";
                this.shiroHtmlContainer.innerHTML = "";
            }, 300);
        }
    
        // =========================
        // 🔥 RESET COMPLETO DO SHIRO PNG
        // =========================
    
        this.celebrationTween?.stop();
        this.rockingTween?.stop();
    
        this.tweens.add({
            targets: this.shiroWinSprite,
            scale: 0,
            alpha: 0,
            angle: 0,
            duration: 300,
            onComplete: () => {
                this.shiroWinSprite.y =
                    CONFIG.REEL_AREA_Y +
                    CONFIG.REEL_AREA_H / 2;
            }
        });
    
        // 🔥 para partículas também (evita “sobras” visuais)
        this.fireworks?.stop();
    });
};

this.playBearTrapCelebration = (duration = 4000) => {

    this.showBearVictoryHTML();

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

        // 🔥 ESCONDER HTML DO BEAR

if (this.shiroHtmlContainer) {

    this.shiroHtmlContainer.style.transition = "0.3s ease";
    const el = this.shiroHtmlContainer.querySelector(".container");

    if (el) {
        el.classList.add("hide");
    }
    
    setTimeout(() => {
        this.shiroHtmlContainer.style.display = "none";
        this.shiroHtmlContainer.innerHTML = "";
    }, 300);

}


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

    this.showcoinsVictoryHTML()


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
        delay: 70,
        repeat: 20,
        callback: () => {
            this.coinParticles.explode(5, this.chestWinSprite.x, this.chestWinSprite.y - 10);
        }
    });

    // ⏱ Finalizar
    this.time.delayedCall(duration, () => {

        // 🔥 ESCONDER HTML DO BEAR

if (this.shiroHtmlContainer) {

    this.shiroHtmlContainer.style.transition = "0.3s ease";
    const el = this.shiroHtmlContainer.querySelector(".container");

    if (el) {
        el.classList.add("hide");
    }
    
    setTimeout(() => {
        this.shiroHtmlContainer.style.display = "none";
        this.shiroHtmlContainer.innerHTML = "";
    }, 300);

}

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

    
    this.showBullVictoryHTML();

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

        if (this.shiroHtmlContainer) {

            this.shiroHtmlContainer.style.transition = "0.3s ease";
            const el = this.shiroHtmlContainer.querySelector(".container");

            if (el) {
                el.classList.add("hide");
            }
            
            setTimeout(() => {
                this.shiroHtmlContainer.style.display = "none";
                this.shiroHtmlContainer.innerHTML = "";
            }, 300);
        
        }

        
        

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

this.playDiamondCelebration = (duration = 2500) => {

    this.showDiamondVictoryHTML();

    // 🔊 SOM YOU WIN
    let winSound = this.sound.get('you-win');

    if (!winSound) {
        winSound = this.sound.add('you-win', { volume: 1 });
    }

    winSound.stop();
    winSound.play();

    this.diamondWinSprite.setAlpha(1).setScale(0);

    // 🎯 Entrada
    this.tweens.add({
        targets: this.diamondWinSprite,
        scale: 0.6,
        ease: 'Back.easeOut',
        duration: 400
    });

    // 💎 Girar
    this.diamondSpinTween = this.tweens.add({
        targets: this.diamondWinSprite,
        angle: 360,
        duration: 1200,
        repeat: -1
    });

    // ⏱ Finalizar
    this.time.delayedCall(duration, () => {

        if (this.shiroHtmlContainer) {

            this.shiroHtmlContainer.style.transition = "0.3s ease";
            const el = this.shiroHtmlContainer.querySelector(".container");

            if (el) {
                el.classList.add("hide");
            }
            
            setTimeout(() => {
                this.shiroHtmlContainer.style.display = "none";
                this.shiroHtmlContainer.innerHTML = "";
            }, 300);

        }

        this.diamondSpinTween?.stop();

        this.tweens.add({
            targets: this.diamondWinSprite,
            scale: 0,
            alpha: 0,
            angle: 0,
            duration: 300
        });

    });

};

this.playCerejaCelebration = (duration = 2500) => {

    this.showCerejaVictoryHTML();

    // 🔊 SOM YOU WIN
    let winSound = this.sound.get('you-win');

    if (!winSound) {
        winSound = this.sound.add('you-win', { volume: 1 });
    }

    winSound.stop();
    winSound.play();

    this.cerejaWinSprite.setAlpha(1).setScale(0);

    // 🎯 Entrada
    this.tweens.add({
        targets: this.cerejaWinSprite,
        scale: 2,
        ease: 'Back.easeOut',
        duration: 400
    });

    // 🍒 Pulo
    this.cerejaBounceTween = this.tweens.add({
        targets: this.cerejaWinSprite,
        y: this.cerejaWinSprite.y - 15,
        yoyo: true,
        repeat: -1,
        duration: 300,
        ease: 'Sine.easeInOut'
    });

    // ⏱ Finalizar
    this.time.delayedCall(duration, () => {

        if (this.shiroHtmlContainer) {

            this.shiroHtmlContainer.style.transition = "0.3s ease";
            const el = this.shiroHtmlContainer.querySelector(".container");

            if (el) {
                el.classList.add("hide");
            }
            
            setTimeout(() => {
                this.shiroHtmlContainer.style.display = "none";
                this.shiroHtmlContainer.innerHTML = "";
            }, 300);

        }

        this.cerejaBounceTween?.stop();

        this.tweens.add({
            targets: this.cerejaWinSprite,
            scale: 0,
            alpha: 0,
            duration: 300,
            onComplete: () => {

                this.cerejaWinSprite.y =
                    CONFIG.REEL_AREA_Y +
                    CONFIG.REEL_AREA_H / 2;

            }
        });

    });

};

// ----------------------------------------------
// VISUALIZAÇÃO TESTE (Sequência Completa)
// ----------------------------------------------

// this.playShiroCelebration(2500);
// this.time.delayedCall(3000, () => this.playBearTrapCelebration(2500));
// this.playChestCelebration(2500);
// this.time.delayedCall(3500, () => this.playBullCelebration(2500));
// this.time.delayedCall(12000, () => this.playDiamondCelebration(2500));
// this.time.delayedCall(15000, () => this.playCerejaCelebration(2500));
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
    .setDisplaySize(50, 50)
    .setOrigin(1, 0.5);

// texto moedas (FIXO - NÃO MUDA FONTE)
this.coinText = this.add.text(0, 0, String(this.coins), {
    fontFamily: 'Arial',
    fontSize: '50px',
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
// TEXTO GANHAR MOEDAS
// =====================

this.freeCoinsText = this.add.text(
    CONFIG.BASE_WIDTH / 2,
    125,

    "GET FREE COINS!\nVISIT OUR PAGES\nSTAY FOR 30 SECONDS",

    {
        fontSize: '35px',
        fontFamily: 'Arial Black',
        color: '#ffff00',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 4
    }
)
.setOrigin(0.5)
.setDepth(1600)
.setVisible(false);

// efeito pulsar
this.tweens.add({
    targets: this.freeCoinsText,
    scale: 1.1,
    duration: 600,
    yoyo: true,
    repeat: -1
});

// =====================
// BOTÕES EXISTENTES
// =====================
this.createButtons();
this.createKeyboardInput();
this.coinText.setText(String(this.coins));
this.checkFreeCoinsState();
this.updateSpinState();
}

// =====================
// BOTÕES
// =====================
createButtons() {

    this.soundMuted = CONFIG.SOUND_MUTED;

    this.soundButton = this.add.image(
        CONFIG.SOUND_BTN_X,
        CONFIG.SOUND_BTN_Y,
        this.soundMuted ? 'sound-off' : 'sound-on'
    )
    .setDepth(1500)
    .setInteractive({ useHandCursor: true })
    .setScale(CONFIG.SOUND_BTN_SCALE);
    
    this.soundButton
    .on('pointerdown', () => {
    
        this.soundButton.setScale(CONFIG.SOUND_BTN_SCALE * 0.9);
    
    })
    .on('pointerup', () => {
    
        this.soundButton.setScale(CONFIG.SOUND_BTN_SCALE);
    
        // toggle
        this.soundMuted = !this.soundMuted;
        this.sound.mute = this.soundMuted;
    
        // 👇 aqui está o que você pediu:
        this.soundButton.setTexture(
            this.soundMuted ? 'sound-off' : 'sound-on'
        );
    
    })
    .on('pointerout', () => {
    
        this.soundButton.setScale(CONFIG.SOUND_BTN_SCALE);
    
    });

// =====================
// TWITTER BUTTON
// =====================

this.twitterButton = this.add.image(
    CONFIG.TWITTER_BTN_X,
    CONFIG.TWITTER_BTN_Y,
    'twitter'
)
.setDepth(1500)
.setInteractive({ useHandCursor: true })
.setScale(CONFIG.TWITTER_BTN_SCALE);


// efeito pressionar
this.twitterButton

.on('pointerdown', () => {

    this.twitterButton.setScale(
        CONFIG.TWITTER_BTN_SCALE * 0.9
    );

})

.on('pointerup', () => {

    this.twitterButton.setScale(
        CONFIG.TWITTER_BTN_SCALE
    );

    console.log("Abrindo Twitter");

    if (this.coins <= 0) {

        this.waitingVisitReturn = true;

    }

    window.open(
        'https://x.com/shiro',
        '_blank'
    );

})

.on('pointerout', () => {

    this.twitterButton.setScale(
        CONFIG.TWITTER_BTN_SCALE
    );

});

// =====================
// TELEGRAM BUTTON
// =====================

this.telegramButton = this.add.image(
    CONFIG.TELEGRAM_BTN_X,
    CONFIG.TELEGRAM_BTN_Y,
    'telegram'
)
.setDepth(1500)
.setInteractive({ useHandCursor: true })
.setScale(CONFIG.TELEGRAM_BTN_SCALE);


this.telegramButton

.on('pointerdown', () => {

    this.telegramButton.setScale(
        CONFIG.TELEGRAM_BTN_SCALE * 0.9
    );

})

.on('pointerup', () => {

    this.telegramButton.setScale(
        CONFIG.TELEGRAM_BTN_SCALE
    );

    console.log("Abrindo Telegram");

    if (this.coins <= 0) {

        this.waitingVisitReturn = true;

    }

    window.open(
        'https://t.me/Shiro_Community',
        '_blank'
    );

})

.on('pointerout', () => {

    this.telegramButton.setScale(
        CONFIG.TELEGRAM_BTN_SCALE
    );

});



// =====================
// EXIT BUTTON
// =====================

this.exitButton = this.add.image(
    CONFIG.EXIT_BTN_X,
    CONFIG.EXIT_BTN_Y,
    'exit'
)
.setDepth(1500)
.setDisplaySize(
    CONFIG.EXIT_BTN_W,
    CONFIG.EXIT_BTN_H
)
.setInteractive({ useHandCursor: true });


// EVENTOS

this.exitButton.on('pointerdown', () => {

    this.exitButton.setTexture('press-exit');

});

this.exitButton.on('pointerup', () => {

    console.log("EXIT pressionado");

    try {

        const AppPlugin = window.Capacitor?.Plugins?.App;

        if (AppPlugin && typeof AppPlugin.exitApp === "function") {

            console.log("Chamando App.exitApp()");
            AppPlugin.exitApp();

        } else {

            console.log("Fallback - tentando fechar via back navigation");

            // fallback REAL no Android WebView
            if (window.history.length > 1) {
                window.history.back();
            } else {
                window.location.href = "about:blank";
            }

        }

    } catch (e) {
        console.log("Erro no EXIT:", e);
    }

});


// EVENTOS

this.exitButton.on('pointerdown', () => {

    this.exitButton.setTexture('press-exit');

});

this.exitButton.on('pointerup', () => {

    this.exitButton.setTexture('exit');

    console.log("EXIT pressionado");

    this.exitGame();

});

this.exitButton.on('pointerout', () => {

    this.exitButton.setTexture('exit');

});

    // =========================
    // SPIN BUTTON
    // =========================

    this.spinButton = this.add.image(
        CONFIG.SPIN_BTN_X,
        CONFIG.SPIN_BTN_Y,
        'spin'
    )
    .setDepth(1500)
    .setInteractive({ useHandCursor: true })
    .setScale(1.23);
    this.spinButton

    .on('pointerdown', () => {

        this.spinButton.setTexture('press-spin');
        this.spinButton.setScale(1.1);
    })

    .on('pointerup', () => {

        this.spinButton.setTexture('spin');
        this.spinButton.setScale(1.23);
        this.onSpinPressed();

    })

    .on('pointerout', () => {

        this.spinButton.setTexture('spin');
        this.spinButton.setScale(1.23);
    });



    // =========================
    // BET BUTTON
    // =========================

    this.betButton = this.add.image(
        CONFIG.LEFT_BTN2_X,
        CONFIG.LEFT_BTN2_Y,
        'bet'
    )
    .setDepth(1500)
    .setInteractive({ useHandCursor: true })
    .setScale(1.27);

    this.betButton

    .on('pointerdown', () => {

        this.betButton.setTexture('press-bet');
        this.betButton.setScale(1.25);
    })

    .on('pointerup', () => {

        this.betButton.setTexture('bet');
        this.betButton.setScale(1.27);
    
        // 🔴 BLOQUEAR SE ZERADO
        if (this.coins <= 0) {
    
            console.log("BET bloqueado — sem moedas");
    
            return;
    
        }
    
        this.openBetInput();
    
    })

    .on('pointerout', () => {

        this.betButton.setTexture('bet');
        this.betButton.setScale(1.27);
    });



    // =========================
    // MAXBET BUTTON
    // =========================

    this.maxBetButton = this.add.image(
        CONFIG.LEFT_BTN1_X,
        CONFIG.LEFT_BTN1_Y,
        'maxbet'
    )
    .setDepth(1500)
    .setInteractive({ useHandCursor: true })
    .setScale(1.25);

    this.maxBetButton

    .on('pointerdown', () => {

        this.maxBetButton.setTexture('press-maxbet');
        this.maxBetButton.setScale(1.22);
    })

    .on('pointerup', () => {

        this.maxBetButton.setTexture('maxbet');
        this.maxBetButton.setScale(1.25);
    
        // 🔴 BLOQUEAR SE ZERADO
        if (this.coins <= 0) {
    
            console.log("MAXBET bloqueado — sem moedas");
    
            return;
    
        }
    
        this.activateMaxBet();
    
    })

    .on('pointerout', () => {

        this.maxBetButton.setTexture('maxbet');
        this.maxBetButton.setScale(1.25);
    });



// =========================
// HOME BUTTON (IGUAL AO SPIN)
// =========================

this.homeButton = this.add.image(
    CONFIG.HOME_BTN_X,
    CONFIG.HOME_BTN_Y,
    'take'
)
.setDepth(1500)
.setInteractive({ useHandCursor: true });

// tamanho definido pelo CONFIG
this.homeButton.displayWidth = CONFIG.HOME_BTN_W;
this.homeButton.displayHeight = CONFIG.HOME_BTN_H;

// mesma escala visual do SPIN
this.homeButton.setScale(1.32);


// =========================
// EVENTOS (IGUAL AO SPIN)
// =========================

this.homeButton

.on('pointerdown', () => {

    this.homeButton.setTexture('press-take');
    this.homeButton.setScale(1.32);

})

.on('pointerup', () => {

    this.homeButton.setTexture('take');
    this.homeButton.setScale(1.32);

    console.log("HOME CLICKED");

    window.open(
        'https://shop.shironeko.life/',
        '_blank'
    );

})

.on('pointerout', () => {

    this.homeButton.setTexture('take');
    this.homeButton.setScale(1.32);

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

    if (isNaN(value)) value = 0;

    // 🔥 LIMITE MÁXIMO
    if (value > this.coins) {
        value = this.coins;
        this.inputValue = String(this.coins);
    }

    let coinText = (value === 1) ? "coin" : "coins";

    this.betInputText.setText(`${value} ${coinText}`);
}

if (event.key === 'Backspace') {
this.inputValue = this.inputValue.slice(0, -1);
this.betInputText.setText(this.inputValue);
}

});

this.input.keyboard.on('keydown', (event) => {

    if (this.inputBox.alpha === 0) return;

    // 🔴 NOVO — ESC fecha input
    if (event.key === "Escape") {

        console.log("ESC pressionado — fechando input");

        this.closeBetInput();

        return;

    }

    // números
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

        this.inputValue =
            this.inputValue.slice(0, -1);

        this.betInputText.setText(this.inputValue);

    }

});

}

openBetInput() {

    if (this.isSpinning) return;

    // 🔥 evita criar múltiplos inputs
    if (this.betInputElement) return;

    this.inputActive = true;

    // =====================
    // RESETAR VALOR
    // =====================

    this.inputValue = '0';

    this.betInputText.setText('0 COINS');

    this.inputBox.setAlpha(1);
    this.betInputText.setAlpha(1);

    this.maxBetMode = false;

    // =====================
    // CRIAR INPUT HTML
    // =====================

    // remove antigo se existir
    if (this.betInputElement) {

        this.betInputElement.remove();
        this.betInputElement = null;

    }

    this.betInputElement = document.createElement("input");

    this.betInputElement.type = "number";
    this.betInputElement.value = "0";
    this.betInputElement.min = "0";

    // melhora teclado mobile
    this.betInputElement.enterKeyHint = "done";

    // invisível
    this.betInputElement.style.position = "absolute";
    this.betInputElement.style.left = "50%";
    this.betInputElement.style.top = "50%";
    this.betInputElement.style.transform =
        "translate(-50%, -50%)";

    this.betInputElement.style.opacity = "0";
    this.betInputElement.style.fontSize = "20px";

    document.body.appendChild(this.betInputElement);

    // =====================
    // ABRIR TECLADO
    // =====================

    this.betInputElement.focus();
    this.betInputElement.select();

    // =====================
    // ATUALIZAR TEXTO
    // =====================

    this.betInputElement.addEventListener("input", () => {

        let value = parseInt(this.betInputElement.value);
    
        if (isNaN(value) || value < 0) {
            value = 0;
        }
    
        // 🔥 LIMITE MÁXIMO = COINS ATUAIS
        if (value > this.coins) {
            value = this.coins;
        }
    
        this.betInputElement.value = value;
        this.inputValue = value;
    
        this.betInputText.setText(`${value} COINS`);
    
    });

    // =====================
    // ENTER = CONFIRMAR
    // =====================

    this.betInputElement.addEventListener("keydown", (event) => {

        if (event.key === "Enter") {

            event.preventDefault();

            this.spinAfterInputClose = true;

            this.finishBetInput();

        }

        // 🔴 ESC fecha input
        if (event.key === "Escape") {

            event.preventDefault();

            this.closeBetInput();

        }

    });

    // =====================
    // CLIQUE FORA = CANCELAR
    // =====================

    setTimeout(() => {

        setTimeout(() => {

            this.outsideClickHandler = (e) => {
        
                if (!this.betInputElement) return;
        
                // verifica se clicou fora do input
                if (e.target !== this.betInputElement) {
        
                    this.closeBetInput();
        
                }
        
            };
        
            // PC
            window.addEventListener(
                "click",
                this.outsideClickHandler
            );
        
            // 📱 MOBILE (mais forte que document)
            window.addEventListener(
                "touchstart",
                this.outsideClickHandler,
                true   // 🔥 importante
            );
        
        }, 100);
    
    }, 100);

}

closeBetInput() {

    console.log("Fechando BET input");

    // se não existe input, ignora
    if (!this.betInputElement) return;

    // =====================
    // REMOVER LISTENERS
    // =====================

    if (this.outsideClickHandler) {

        window.removeEventListener(
            "click",
            this.outsideClickHandler
        );

        window.removeEventListener(
            "touchstart",
            this.outsideClickHandler,
            true
        );

        this.outsideClickHandler = null;

    }

    // =====================
    // REMOVER INPUT HTML
    // =====================

    if (this.betInputElement) {

        this.betInputElement.blur();

        document.body.removeChild(
            this.betInputElement
        );

        this.betInputElement = null;

    }

    // =====================
    // RESETAR VISUAL
    // =====================

    this.inputActive = false;

    // ❌ REMOVIDO:
    // this.spinAfterInputClose = false;

    // esconder caixa
    this.inputBox.setAlpha(0);

    // esconder texto
    this.betInputText.setText("");
    this.betInputText.setAlpha(0);

}


onSpinPressed() {

    if (this.isSpinning) return;
    if (this.coins <= 0) return;

    // =====================
    // SE INPUT ESTÁ ABERTO
    // =====================

    if (this.betInputElement) {

        this.spinAfterInputClose = true;

        this.finishBetInput();

        return;

    }

    // =====================
    // SPIN NORMAL
    // =====================

    this.startSpin();

}

finishBetInput() {

    console.log("Finalizando BET input");

    if (!this.betInputElement) return;

    // =====================
    // PEGAR VALOR
    // =====================

    let value = this.betInputElement.value;

    if (value === "" || value === null)
        value = "0";

    value = parseInt(value);

    if (isNaN(value) || value <= 0)
        value = 1;

    // salvar aposta
    this.betAmount = value;

    // =====================
    // FECHAR INPUT
    // =====================

    this.closeBetInput();

    // =====================
    // RODAR SPIN SE NECESSÁRIO
    // =====================

    if (this.spinAfterInputClose) {

        this.spinAfterInputClose = false;

        // 🔥 roda direto aqui
        setTimeout(() => {

            if (!this.isSpinning) {

                this.startSpin();

            }

        }, 50);

    }

}

startSpin() {

    this.isSpinning = true;

    // =====================
    // DEFINIR APOSTA
    // =====================

// =====================
// DEFINIR APOSTA
// =====================

// guarda se este giro usou MAXBET
this.wasMaxBet = this.maxBetMode;

if (this.maxBetMode) {

    this.betAmount = this.coins;

}
else if (this.inputValue !== '') {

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
    
    this.saveCoins(); // 🔥 AQUI

    // =====================
    // RESET INPUT
    // =====================

    this.inputBox.setAlpha(0);
    this.betInputText.setAlpha(0);

    this.inputValue = '';
    this.maxBetMode = false;

    // =====================
    // RESET WIN
    // =====================

    this.tweens.add({
        targets: this.shiroWinSprite,
        scale: 0,
        alpha: 0,
        duration: 100,
        onComplete: () => {

            if (this.celebrationTween)
                this.celebrationTween.stop();

            if (this.rockingTween)
                this.rockingTween.stop();

            if (this.shakeTween)
                this.shakeTween.stop();

            this.shiroWinSprite.setAngle(0);

        }
    });

    // =====================
    // SPIN SOUND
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
    // FINALIZAÇÃO
    // =====================

    const finalStopTime = Math.max(...stopTimes);

    this.time.delayedCall(finalStopTime + 300, () => {

        this.tweens.add({
            targets: this.spinSound,
            volume: 0,
            duration: 200,
            onComplete: () => {

                this.spinSound.stop();
                this.spinSound.setVolume(0.5);

            }
        });

        this.isSpinning = false;

        this.checkWin();

            // =====================


    });



}



activateMaxBet() {

this.maxBetMode = true;
this.betAmount = this.coins;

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

            if (!(s1 === s2 && s2 === s3)) {

                // perdeu — verificar se zerou moedas
                this.checkFreeCoinsState();
            
                return;
            
            }

            let reward = 0;
            let playWinSound = false;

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
                
                    this.playShiroCelebration(2500);
                    
                              
                    break;

                case 'bear-symbol':
                    reward = -50;
                    this.playBearTrapCelebration(1500);
                    break;

                case 'bull-symbol':
                    reward = 50;
                    this.playBullCelebration(1500);
                    break;

                case 'coins-symbol':
                    reward = 20;
                    this.playChestCelebration(1500);
                    break;

                    case 'diamond-symbol':
                        reward = 10;
                        this.playDiamondCelebration(1500);
                        break;
                    
                    case 'cherry-symbol':
                        reward = 10;
                        this.playCerejaCelebration(1500);
                        break;
            }

            let totalWin = this.betAmount + reward;

// =========================
// DOBRAR SE FOI MAXBET
// =========================

if (this.wasMaxBet && reward > 0) {

    console.log("MAXBET ATIVO — GANHO DOBRADO");

    totalWin *= 2;

}
this.coins += totalWin;

if (this.coins < 0) this.coins = 0;

this.coinText.setText(String(this.coins));

this.saveCoins(); // 🔥 AQUI


            // ================

    this.checkFreeCoinsState();
    

            // 🔊 SOM CORRIGIDO (GARANTIDO)
            // ==============================
            if (playWinSound) {

                // pega ou cria se não existir
                let winSound = this.sound.get('you-win');

                if (!winSound) {
                    winSound = this.sound.add('you-win', { volume: 1 });
                }

                winSound.stop();
                winSound.play();
            }

            



        } catch (e) {
            console.error("CHECKWIN ERROR:", e);
        }

    });
}

// =====================
// VERIFICAR FREE COINS
// =====================

checkFreeCoinsState() {

    console.log("Coins finais:", this.coins);

    if (this.coins <= 0) {

        console.log("SEM MOEDAS — MOSTRAR AVISO");

        this.freeCoinsText.setVisible(true);

    }
    else {

        console.log("Ainda tem moedas — esconder aviso");

        this.freeCoinsText.setVisible(false);

    }

}

// =====================
// BLOQUEAR / LIBERAR SPIN
// =====================

updateSpinState() {

    console.log("Atualizando estado dos botões. Coins:", this.coins);

    if (this.coins <= 0) {

        console.log("SEM MOEDAS — DESABILITAR SPIN");

        this.spinButton.disableInteractive();

        if (this.betPlusButton)
            this.betPlusButton.disableInteractive();

        if (this.betMinusButton)
            this.betMinusButton.disableInteractive();

    }
    else {

        console.log("TEM MOEDAS — HABILITAR SPIN");

        this.spinButton.setInteractive();

        if (this.betPlusButton)
            this.betPlusButton.setInteractive();

        if (this.betMinusButton)
            this.betMinusButton.setInteractive();

    }

}

saveCoins() {
    localStorage.setItem('player_coins', String(this.coins));
}

// Texto Animado shiro

showShiroVictoryHTML() {

    fetch('assets/shiro-victory.html')
        .then(res => res.text())
        .then(html => {

            this.shiroHtmlContainer.innerHTML = html;
            this.shiroHtmlContainer.style.display = "block";

            this.shiroHtmlContainer.classList.remove("show");
            void this.shiroHtmlContainer.offsetWidth;
            this.shiroHtmlContainer.classList.add("show");

        });
}


hideShiroHTML(delay = 2000) {
    const el = document.getElementById('shiro-win-html');
    if (!el) return;

    setTimeout(() => {
        el.style.display = 'none';
    }, delay);
}


// Texto Animado BULL

showBullVictoryHTML() {

    fetch('assets/bull-victory.html')
        .then(res => res.text())
        .then(html => {

            this.shiroHtmlContainer.innerHTML = html;
            this.shiroHtmlContainer.style.display = "block";

            this.shiroHtmlContainer.classList.remove("show");
            void this.shiroHtmlContainer.offsetWidth;
            this.shiroHtmlContainer.classList.add("show");

        });

}


// Texto Animado BEAR

showBearVictoryHTML() {

    fetch('assets/bear-defeated.html')
        .then(res => res.text())
        .then(html => {

            this.shiroHtmlContainer.innerHTML = html;
            this.shiroHtmlContainer.style.display = "block";

            this.shiroHtmlContainer.classList.remove("show");
            void this.shiroHtmlContainer.offsetWidth;
            this.shiroHtmlContainer.classList.add("show");

        });

}

// Texto Animado COINS

showcoinsVictoryHTML() {

    fetch('assets/coins-victory.html')
        .then(res => res.text())
        .then(html => {

            this.shiroHtmlContainer.innerHTML = html;
            this.shiroHtmlContainer.style.display = "block";

            this.shiroHtmlContainer.classList.remove("show");
            void this.shiroHtmlContainer.offsetWidth;
            this.shiroHtmlContainer.classList.add("show");

        });

}


// 💎 DIAMOND HTML
showDiamondVictoryHTML() {

    fetch('assets/diamond-victory.html')
        .then(res => res.text())
        .then(html => {

            this.shiroHtmlContainer.innerHTML = html;
            this.shiroHtmlContainer.style.display = "block";

            this.shiroHtmlContainer.classList.remove("show");
            void this.shiroHtmlContainer.offsetWidth;
            this.shiroHtmlContainer.classList.add("show");

        });

}

// 🍒 CEREJA HTML
showCerejaVictoryHTML() {

    fetch('assets/cereja-victory.html')
        .then(res => res.text())
        .then(html => {

            this.shiroHtmlContainer.innerHTML = html;
            this.shiroHtmlContainer.style.display = "block";

            this.shiroHtmlContainer.classList.remove("show");
            void this.shiroHtmlContainer.offsetWidth;
            this.shiroHtmlContainer.classList.add("show");

        });

}



// =====================
// BUTTON PRESS EFFECT
// =====================

pressButton(button) {

    this.tweens.add({

        targets: button,

        y: button.y + 6, // desce

        duration: 80,

        ease: 'Power2'

    });

}

releaseButton(button) {

    this.tweens.add({

        targets: button,

        y: button.y - 6, // volta

        duration: 80,

        ease: 'Power2'

    });

}

// =====================
// RECOMPENSA MOEDAS GRÁTIS
// =====================

rewardFreeCoins() {

    const rewardAmount = 20;

    console.log("Adicionando moedas grátis:", rewardAmount);

    this.coins += rewardAmount;

    if (this.coins < 0)
        this.coins = 0;

    this.coinText.setText(String(this.coins));

    this.updateSpinState();

    this.saveCoins();

    // esconder mensagem
    this.freeCoinsText.setVisible(false);

    // efeito visual bonito
    this.playChestCelebration(1500);

// liberar botões novamente

    this.updateSpinState();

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