 // ==============================
// TAMANHO BASE ORIGINAL
// (do layout antigo)
// ==============================

const ORIGINAL_WIDTH = 400;
const ORIGINAL_HEIGHT = 559;


// ==============================
// NOVO TAMANHO PARA CELULAR
// (padrão moderno)
// ==============================

const BASE_WIDTH = 720;
const BASE_HEIGHT = 1072;


// ==============================
// FATORES DE ESCALA
// ==============================

const SCALE_X = BASE_WIDTH / ORIGINAL_WIDTH;
const SCALE_Y = BASE_HEIGHT / ORIGINAL_HEIGHT;


// ==============================
// CONFIG PRINCIPAL
// ==============================

export const CONFIG = {

    // 🔥 NOVO TAMANHO
    BASE_WIDTH: BASE_WIDTH,
    BASE_HEIGHT: BASE_HEIGHT,

    // ==========================
    // AREA DOS REELS
    // ==========================

    REEL_AREA_W: 330 * SCALE_X,
    REEL_AREA_H: 263 * SCALE_Y,

    REEL_AREA_X: 40 * SCALE_X,
    REEL_AREA_Y: 125 * SCALE_Y,

    REEL_X: [
        90 * SCALE_X,
        200 * SCALE_X,
        320 * SCALE_X
    ],

    SYMBOL_HEIGHT: 90 * SCALE_Y,

    SPIN_DURATION: 2000,

    // ==========================
    // SÍMBOLOS
    // ==========================

    SYMBOLS: [
        'cat-symbol',
        'bull-symbol',
        'bear-symbol',
        'bear-symbol',
        'cherry-symbol',
        'diamond-symbol',
        'coins-symbol'
    ],

    INITIAL_COINS: 100,

    WIN_CHANCE: 0.32,

    INITIAL_BET: 1,

    // ==========================
    // BOTÕES
    // ==========================

    SPIN_BTN_X: 312 * SCALE_X,
    SPIN_BTN_Y: 417 * SCALE_Y,
    SPIN_BTN_W: 100 * SCALE_X,
    SPIN_BTN_H: 37 * SCALE_Y,

    LEFT_BTN1_X: (314 - 110 - 10)* SCALE_X, // MAXBET
    LEFT_BTN1_Y: 416 * SCALE_Y,

    LEFT_BTN2_X: (321 - (110 + 10) * 2)  * SCALE_X, //
    LEFT_BTN2_Y: 417 * SCALE_Y,

    LEFT_BTN_W: 100 * SCALE_X,
    LEFT_BTN_H: 37 * SCALE_Y,

    HOME_BTN_X: 200 * SCALE_X,
    HOME_BTN_Y: 473 * SCALE_Y,
    HOME_BTN_W: 285 * SCALE_X,
    HOME_BTN_H: 50 * SCALE_Y,
    
    EXIT_BTN_X: 200 * SCALE_X,
    EXIT_BTN_Y: 530 * SCALE_Y,
    EXIT_BTN_W: 100 * SCALE_X,
    EXIT_BTN_H: 37 * SCALE_Y,

    TWITTER_BTN_X: 25 * SCALE_X,
    TWITTER_BTN_Y: 20 * SCALE_Y,
    TWITTER_BTN_SCALE: 0.25,
    
    TELEGRAM_BTN_X: 70 * SCALE_X,
    TELEGRAM_BTN_Y: 20 * SCALE_Y,
    TELEGRAM_BTN_SCALE: 0.25,

    COIN_TEXT_X: 190 * SCALE_X,
    COIN_TEXT_Y: 15 * SCALE_Y,

    SOUND_BTN_X: 365 * SCALE_X,
    SOUND_BTN_Y: 20 * SCALE_Y,
    SOUND_BTN_SCALE: 0.3,
    SOUND_MUTED: false,

};