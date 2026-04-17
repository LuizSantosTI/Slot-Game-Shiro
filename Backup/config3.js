export const CONFIG = {

    // =========================
    // CANVAS FIXO (sua moldura)
    // =========================
    BASE_WIDTH: 400,
    BASE_HEIGHT: 559,

    // =========================
    // AREA EXATA DOS REELS
    // =========================
    REEL_AREA_W: 332,
    REEL_AREA_H: 294,
    REEL_AREA_X: 37,
    REEL_AREA_Y: 133,

    // =========================
    // POSIÇÃO DOS 3 REELS
    // =========================
    REEL_X: [
        92,   // Reel esquerdo
        202,  // Reel central
        312   // Reel direito
    ],

    // =========================
    // TAMANHO DOS SÍMBOLOS
    // =========================
    SYMBOL_HEIGHT: 98,

    // =========================
    // CONFIG DO JOGO
    // =========================
    SPIN_DURATION: 2000,
    SYMBOLS: [
        'cat-symbol',
        'bull-symbol',
        'bear-symbol',
        'cherry-symbol',
        'diamond-symbol',
        'coins-symbol'
    ],

    INITIAL_COINS: 100,
    WIN_REWARD: 10,

    // =========================
    // APOSTA
    // =========================
    INITIAL_BET: 1,  // valor inicial da aposta
    SPIN_COST: 1,    // ignorado, pois agora usamos betAmount

    // =========================
    // BOTÕES
    // =========================

    // Botão SPIN
    SPIN_BTN_X: 320,
    SPIN_BTN_Y: 455,
    SPIN_BTN_W: 100,
    SPIN_BTN_H: 45,

    // Botões à esquerda do SPIN
    LEFT_BTN1_X: 320 - 110 - 10, // SPIN_BTN_W + espaçamento
    LEFT_BTN1_Y: 455,
    LEFT_BTN2_X: 320 - (110 + 10) * 2,
    LEFT_BTN2_Y: 455,
    LEFT_BTN_W: 100,
    LEFT_BTN_H: 45,

    // Botão HOME
    HOME_BTN_X: 200,
    HOME_BTN_Y: 515,
    HOME_BTN_W: 285,
    HOME_BTN_H: 50,

    // =========================
    // TEXTO COINS
    // =========================
    COIN_TEXT_X: 200,
    COIN_TEXT_Y: 30,

    // =========================
    // CHANCE DE GANHO
    // =========================
    WIN_CHANCE: 0.5

};