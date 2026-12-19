
/* ============================================
   CUSTOMIZATION AND ADJUSTMENT — JAVASCRIPT
   Modify the values below to customize
   images, positions, sizes, and gameplay.
   ============================================ */

const CONFIG = {

    /* ========================================
       A. IMAGE ASSETS
       ======================================== */

    assets: {

        // Replace these paths with your PNG files.
        runner: "assets/runner.png",
        obstacle1: "assets/obstacle1.png",
        obstacle2: "assets/obstacle2.png",
        background: "assets/background.png",
        doodad1: "assets/doodad1.png",
        doodad2: "assets/doodad2.png"

    },


    /* ========================================
       B. RUNNER
       ======================================== */

    runner: {

        // Horizontal position of the character.
        x: 145,

        // Vertical adjustment relative to the ground.
        yOffset: 0,

        // Maximum character dimensions.
        maxWidth: 85,
        maxHeight: 75,

        // Image positioning adjustments.
        imageOffsetX: 0,
        imageOffsetY: 30,

        // Jumping strength.
        jumpStrength: 720,

        // Gravity pulling the character downward.
        gravity: 1900,

        // Collision hitbox adjustments.
        hitboxPaddingX: 12,
        hitboxPaddingY: 10

    },


    /* ========================================
       C. OBSTACLE 1
       ======================================== */

    obstacle1: {

        maxWidth: 115,
        maxHeight: 95,

        imageOffsetX: 0,
        imageOffsetY: 30,

        groundOffset: 0,

        hitboxPaddingX: 12,
        hitboxPaddingY: 10

    },


    /* ========================================
       D. OBSTACLE 2
       ======================================== */

    obstacle2: {

        maxWidth: 125,
        maxHeight: 95,

        imageOffsetX: 0,
        imageOffsetY: 30,

        groundOffset: 0,

        hitboxPaddingX: 14,
        hitboxPaddingY: 10

    },


    /* ========================================
       E. BACKGROUND
       ======================================== */

    background: {

        offsetX: 0,
        offsetY: 0,

        // Additional background image scaling.
        scale: 1,

        // Slow movement creates distant scenery.
        scrollSpeed: 12,

        // Color used when the PNG is unavailable.
        fallbackColor: "#f8e8df",

        // Supported values: center, top, bottom.
        alignment: "center"

    },


    /* ========================================
       F. DOODAD 1
       ======================================== */

    doodad1: {

        // Individual decorative placement.
        x: 630,
        y: 285,

        maxWidth: 190,
        maxHeight: 115,

        imageOffsetX: 0,
        imageOffsetY: 0,

        // The sofa appears as an individual decoration.
        repeat: false,

        spacing: 0,

        // Slow background movement.
        scrollSpeed: 0.2

    },


    /* ========================================
       G. DOODAD 2
       ======================================== */

    doodad2: {

        x: 0,
        y: 290,

        maxWidth: 105,
        maxHeight: 105,

        imageOffsetX: 0,
        imageOffsetY: 0,

        // Repeated furniture decorations.
        repeat: true,

        // Distance between furniture images.
        spacing: 155,

        // Moves faster than the distant sofa.
        scrollSpeed: 0.55

    },


    /* ========================================
       H. GAMEPLAY
       ======================================== */

    gameplay: {

        // Initial obstacle movement speed.
        startingSpeed: 320,

        // Maximum movement speed.
        maxSpeed: 600,

        // Speed increase per second.
        difficultyIncrease: 8,

        // Minimum distance between obstacle spawns.
        minObstacleSpacing: 500,

        // Maximum distance between obstacle spawns.
        maxObstacleSpacing: 760

    },


    /* ========================================
       I. DEBUG — HITBOX VISUALIZATION
       ======================================== */

    debug: {

        showHitboxes: false,

        runnerHitboxColor: "#00FF00",

        obstacleHitboxColor: "#FF0000",

        hitboxLineWidth: 2

    }

};


/* ============================================
   END OF CUSTOMIZATION AND ADJUSTMENT
   GAME LOGIC BELOW
   ============================================ */


/* ============================================
   1. HTML ELEMENTS
   ============================================ */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("scoreDisplay");
const highScoreDisplay = document.getElementById("highScoreDisplay");

const gameOverlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const startButton = document.getElementById("startButton");
const assetStatus = document.getElementById("assetStatus");


/* ============================================
   2. GAME DIMENSIONS
   ============================================ */

// Keep the original logical Canvas resolution.
const GAME_WIDTH = 960;
const GAME_HEIGHT = 450;

// Ground position.
const GROUND_Y = 385;

// Persistent high score storage key.
const STORAGE_KEY = "runHamsterRunHighScore";


/* ============================================
   3. GAME STATE
   ============================================ */

let gameState = "ready";

let score = 0;
let highScore = loadHighScore();

let speed = CONFIG.gameplay.startingSpeed;

let elapsedTime = 0;

let lastFrameTime = 0;

let animationFrameId = null;

let runnerVelocityY = 0;
let runnerOnGround = true;

let runnerAnimationTime = 0;

// Obstacles currently visible in the game.
let obstacles = [];

// Distance remaining before the next obstacle.
let spawnDistanceRemaining = 0;

// Independent scenery movement.
const doodadOffsets = {
    doodad1: 0,
    doodad2: 0
};

let backgroundOffset = 0;


/* ============================================
   4. IMAGE ASSETS
   ============================================ */

// All six image identifiers remain generic.

const images = {
    runner: null,
    obstacle1: null,
    obstacle2: null,
    background: null,
    doodad1: null,
    doodad2: null
};

const imageStatus = {
    runner: "loading",
    obstacle1: "loading",
    obstacle2: "loading",
    background: "loading",
    doodad1: "loading",
    doodad2: "loading"
};

const assetNames = [
    "runner",
    "obstacle1",
    "obstacle2",
    "background",
    "doodad1",
    "doodad2"
];

let loadedAssetCount = 0;


/* ============================================
   5. LOCAL STORAGE
   ============================================ */

function loadHighScore() {

    try {

        const savedScore = Number(
            localStorage.getItem(STORAGE_KEY)
        );

        return Number.isFinite(savedScore) && savedScore >= 0
            ? savedScore
            : 0;

    } catch (error) {

        return 0;

    }

}


function saveHighScore() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            String(highScore)
        );

    } catch (error) {

        // The game remains playable if storage is unavailable.

    }

}


/* ============================================
   6. SCORE DISPLAY
   ============================================ */

function updateScoreDisplay() {

    scoreDisplay.textContent = Math.floor(score);

    highScoreDisplay.textContent = Math.floor(highScore);

}


updateScoreDisplay();


/* ============================================
   7. IMAGE LOADING
   ============================================ */

function updateAssetStatus() {

    loadedAssetCount = 0;

    let loadingCount = 0;

    for (const key of assetNames) {

        if (imageStatus[key] !== "loading") {

            loadedAssetCount++;

        } else {

            loadingCount++;

        }

    }

    if (loadingCount > 0) {

        assetStatus.textContent =
            "Loading graphics...";

    } else {

        assetStatus.textContent =
            "Ready! Built-in graphics are available for missing images.";

    }

}


function loadAssets() {

    for (const key of assetNames) {

        const image = new Image();

        images[key] = image;

        imageStatus[key] = "loading";

        image.onload = function () {

            imageStatus[key] = "loaded";

            updateAssetStatus();

        };

        image.onerror = function () {

            imageStatus[key] = "fallback";

            updateAssetStatus();

        };

        const path = CONFIG.assets[key];

        if (typeof path !== "string" || path.trim() === "") {

            imageStatus[key] = "fallback";

            updateAssetStatus();

            continue;

        }

        image.src = path;

    }

}


/* ============================================
   8. FALLBACK IMAGE DIMENSIONS
   ============================================ */

// These dimensions also determine the aspect ratio
// used when an image is not available.

function getFallbackSize(key) {

    switch (key) {

        case "runner":
            return { width: 110, height: 90 };

        case "obstacle1":
            return { width: 100, height: 85 };

        case "obstacle2":
            return { width: 115, height: 85 };

        case "background":
            return { width: 960, height: 450 };

        case "doodad1":
            return { width: 180, height: 110 };

        case "doodad2":
            return { width: 110, height: 105 };

        default:
            return { width: 100, height: 100 };

    }

}


/* ============================================
   9. IMAGE RESIZING
   ============================================ */

// Fit an image inside its maximum dimensions
// without stretching or changing its proportions.

function calculateImageSize(key) {

    const image = images[key];

    let originalWidth;
    let originalHeight;

    if (
        image &&
        imageStatus[key] === "loaded" &&
        image.naturalWidth > 0 &&
        image.naturalHeight > 0
    ) {

        originalWidth = image.naturalWidth;
        originalHeight = image.naturalHeight;

    } else {

        const fallback = getFallbackSize(key);

        originalWidth = fallback.width;
        originalHeight = fallback.height;

    }

    let maxWidth;
    let maxHeight;

    if (key === "background") {

        return {
            width: originalWidth,
            height: originalHeight
        };

    }

    if (key === "runner") {

        maxWidth = CONFIG.runner.maxWidth;
        maxHeight = CONFIG.runner.maxHeight;

    } else if (key === "obstacle1") {

        maxWidth = CONFIG.obstacle1.maxWidth;
        maxHeight = CONFIG.obstacle1.maxHeight;

    } else if (key === "obstacle2") {

        maxWidth = CONFIG.obstacle2.maxWidth;
        maxHeight = CONFIG.obstacle2.maxHeight;

    } else if (key === "doodad1") {

        maxWidth = CONFIG.doodad1.maxWidth;
        maxHeight = CONFIG.doodad1.maxHeight;

    } else if (key === "doodad2") {

        maxWidth = CONFIG.doodad2.maxWidth;
        maxHeight = CONFIG.doodad2.maxHeight;

    }

    const scale = Math.min(
        maxWidth / originalWidth,
        maxHeight / originalHeight
    );

    return {
        width: originalWidth * scale,
        height: originalHeight * scale
    };

}


/* ============================================
   10. GENERIC ASSET RENDERING
   ============================================ */

// Draw a PNG if available.
// Otherwise, draw its built-in Canvas equivalent.

function drawAsset(key, x, y, width, height) {

    const image = images[key];

    if (
        image &&
        imageStatus[key] === "loaded" &&
        image.naturalWidth > 0
    ) {

        ctx.drawImage(
            image,
            x,
            y,
            width,
            height
        );

        return;

    }

    ctx.save();

    ctx.translate(x, y);

    ctx.scale(
        width / 100,
        height / 100
    );

    if (key === "runner") {

        drawRunnerFallback();

    } else if (key === "obstacle1") {

        drawObstacle1Fallback();

    } else if (key === "obstacle2") {

        drawObstacle2Fallback();

    } else if (key === "doodad1") {

        drawDoodad1Fallback();

    } else if (key === "doodad2") {

        drawDoodad2Fallback();

    }

    ctx.restore();

}


/* ============================================
   11. RUNNER FALLBACK GRAPHICS
   ============================================ */

// A small cartoon hamster with ears, cheeks,
// eyes, paws, and a rounded body.

function drawRunnerFallback() {

    const running = runnerOnGround;

    const movement = running
        ? Math.sin(runnerAnimationTime * 12) * 4
        : 0;

    // Back feet.
    ctx.fillStyle = "#b98257";

    ctx.beginPath();
    ctx.ellipse(32, 78 + movement, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(68, 78 - movement, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body.
    ctx.fillStyle = "#c99a6b";

    ctx.beginPath();
    ctx.ellipse(50, 53, 39, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Belly.
    ctx.fillStyle = "#fff0db";

    ctx.beginPath();
    ctx.ellipse(55, 63, 25, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ears.
    ctx.fillStyle = "#b98257";

    ctx.beginPath();
    ctx.arc(27, 20, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(69, 20, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4a6ad";

    ctx.beginPath();
    ctx.arc(27, 20, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(69, 20, 7, 0, Math.PI * 2);
    ctx.fill();

    // Head.
    ctx.fillStyle = "#d6aa7b";

    ctx.beginPath();
    ctx.ellipse(50, 39, 34, 31, 0, 0, Math.PI * 2);
    ctx.fill();

    // Face.
    ctx.fillStyle = "#fff0db";

    ctx.beginPath();
    ctx.ellipse(59, 47, 21, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes.
    ctx.fillStyle = "#49342f";

    ctx.beginPath();
    ctx.arc(56, 34, 3, 0, Math.PI * 2);
    ctx.fill();

    // Nose.
    ctx.fillStyle = "#ec8798";

    ctx.beginPath();
    ctx.arc(76, 45, 4, 0, Math.PI * 2);
    ctx.fill();

    // Cheek.
    ctx.fillStyle = "#f4a6ad";

    ctx.beginPath();
    ctx.arc(65, 54, 6, 0, Math.PI * 2);
    ctx.fill();

    // Front paws.
    ctx.fillStyle = "#b98257";

    ctx.beginPath();
    ctx.ellipse(77, 70, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Simple movement detail.
    ctx.strokeStyle = "#8b654b";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(40, 76 + movement);
    ctx.lineTo(35, 82 + movement);
    ctx.stroke();

}


/* ============================================
   12. OBSTACLE 1 FALLBACK GRAPHICS
   ============================================ */

// First obstacle: a recognizable cartoon cat.

function drawObstacle1Fallback() {

    // Body.
    ctx.fillStyle = "#77717d";

    ctx.beginPath();
    ctx.ellipse(50, 65, 39, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head.
    ctx.beginPath();
    ctx.arc(53, 35, 29, 0, Math.PI * 2);
    ctx.fill();

    // Pointed ears.
    ctx.beginPath();
    ctx.moveTo(29, 19);
    ctx.lineTo(30, 0);
    ctx.lineTo(47, 16);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(58, 16);
    ctx.lineTo(78, 0);
    ctx.lineTo(77, 24);
    ctx.fill();

    // Inner ears.
    ctx.fillStyle = "#f1a3b2";

    ctx.beginPath();
    ctx.moveTo(33, 15);
    ctx.lineTo(34, 7);
    ctx.lineTo(42, 16);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(65, 17);
    ctx.lineTo(74, 8);
    ctx.lineTo(73, 20);
    ctx.fill();

    // Face.
    ctx.fillStyle = "#fff0e6";

    ctx.beginPath();
    ctx.arc(57, 44, 16, 0, Math.PI * 2);
    ctx.fill();

    // Eyes.
    ctx.fillStyle = "#302b35";

    ctx.beginPath();
    ctx.arc(46, 33, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(67, 33, 3, 0, Math.PI * 2);
    ctx.fill();

    // Nose.
    ctx.fillStyle = "#e58ba0";

    ctx.beginPath();
    ctx.arc(57, 44, 4, 0, Math.PI * 2);
    ctx.fill();

    // Tail.
    ctx.strokeStyle = "#77717d";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(17, 67);
    ctx.quadraticCurveTo(0, 48, 13, 35);
    ctx.stroke();

    // Feet.
    ctx.fillStyle = "#f1a3b2";

    ctx.beginPath();
    ctx.ellipse(31, 83, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(71, 83, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();

}


/* ============================================
   13. OBSTACLE 2 FALLBACK GRAPHICS
   ============================================ */

// Second obstacle: a recognizable cartoon dog.

function drawObstacle2Fallback() {

    // Body.
    ctx.fillStyle = "#bd885e";

    ctx.beginPath();
    ctx.ellipse(49, 65, 42, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head.
    ctx.fillStyle = "#d5a477";

    ctx.beginPath();
    ctx.arc(55, 36, 30, 0, Math.PI * 2);
    ctx.fill();

    // Floppy ears.
    ctx.fillStyle = "#885d48";

    ctx.beginPath();
    ctx.ellipse(29, 36, 12, 24, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(81, 36, 12, 24, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Muzzle.
    ctx.fillStyle = "#fff0df";

    ctx.beginPath();
    ctx.ellipse(65, 51, 20, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes.
    ctx.fillStyle = "#3c2b25";

    ctx.beginPath();
    ctx.arc(46, 31, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(66, 31, 3, 0, Math.PI * 2);
    ctx.fill();

    // Nose.
    ctx.fillStyle = "#49332d";

    ctx.beginPath();
    ctx.arc(76, 48, 5, 0, Math.PI * 2);
    ctx.fill();

    // Mouth.
    ctx.strokeStyle = "#68483e";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(76, 53);
    ctx.lineTo(76, 59);
    ctx.lineTo(70, 61);
    ctx.stroke();

    // Legs.
    ctx.fillStyle = "#a87350";

    ctx.fillRect(23, 70, 12, 18);
    ctx.fillRect(67, 70, 12, 18);

}


/* ============================================
   14. DOODAD 1 FALLBACK GRAPHICS
   ============================================ */

// A cozy living room sofa.

function drawDoodad1Fallback() {

    // Sofa back.
    ctx.fillStyle = "#e99aaa";

    ctx.beginPath();
    ctx.roundRect(10, 15, 80, 43, 10);
    ctx.fill();

    // Cushions.
    ctx.fillStyle = "#f5bdc8";

    ctx.beginPath();
    ctx.roundRect(17, 21, 31, 30, 7);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(52, 21, 31, 30, 7);
    ctx.fill();

    // Sofa seat.
    ctx.fillStyle = "#d98297";

    ctx.beginPath();
    ctx.roundRect(7, 49, 86, 24, 8);
    ctx.fill();

    // Armrests.
    ctx.fillStyle = "#c8758c";

    ctx.beginPath();
    ctx.roundRect(0, 40, 17, 35, 6);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(83, 40, 17, 35, 6);
    ctx.fill();

    // Legs.
    ctx.fillStyle = "#8b654b";

    ctx.fillRect(15, 72, 8, 12);
    ctx.fillRect(77, 72, 8, 12);

}


/* ============================================
   15. DOODAD 2 FALLBACK GRAPHICS
   ============================================ */

// A small piece of household furniture.

function drawDoodad2Fallback() {

    // Tabletop.
    ctx.fillStyle = "#c99a6b";

    ctx.beginPath();
    ctx.roundRect(8, 38, 84, 12, 4);
    ctx.fill();

    // Furniture body.
    ctx.fillStyle = "#e1b58b";

    ctx.beginPath();
    ctx.roundRect(17, 50, 66, 34, 5);
    ctx.fill();

    // Drawer.
    ctx.fillStyle = "#f5d3b4";

    ctx.beginPath();
    ctx.roundRect(25, 57, 50, 17, 3);
    ctx.fill();

    // Handle.
    ctx.fillStyle = "#8b654b";

    ctx.beginPath();
    ctx.arc(50, 65, 3, 0, Math.PI * 2);
    ctx.fill();

    // Legs.
    ctx.fillStyle = "#956a4d";

    ctx.fillRect(19, 81, 8, 17);
    ctx.fillRect(73, 81, 8, 17);

}


/* ============================================
   16. BACKGROUND FALLBACK GRAPHICS
   ============================================ */

// Cozy house interior with a clear running area.

function drawBackgroundFallback(x, width) {

    ctx.save();

    ctx.translate(x, 0);

    ctx.scale(width / GAME_WIDTH, 1);

    // Wall.
    ctx.fillStyle = CONFIG.background.fallbackColor;

    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Upper wall decoration.
    ctx.fillStyle = "#fff5ee";

    ctx.fillRect(0, 0, GAME_WIDTH, 85);

    // Wall trim.
    ctx.fillStyle = "#e8c6ae";

    ctx.fillRect(0, 80, GAME_WIDTH, 7);

    // Window.
    ctx.fillStyle = "#b7dce8";

    ctx.fillRect(710, 95, 175, 125);

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 8;

    ctx.strokeRect(710, 95, 175, 125);

    // Window dividers.
    ctx.beginPath();

    ctx.moveTo(797, 95);
    ctx.lineTo(797, 220);

    ctx.moveTo(710, 157);
    ctx.lineTo(885, 157);

    ctx.stroke();

    // Window sunlight.
    ctx.fillStyle = "#fff2b3";

    ctx.beginPath();
    ctx.arc(850, 125, 15, 0, Math.PI * 2);
    ctx.fill();

    // Wall picture.
    ctx.fillStyle = "#c99a6b";

    ctx.fillRect(105, 125, 100, 90);

    ctx.fillStyle = "#fff8f0";

    ctx.fillRect(113, 133, 84, 74);

    // Simple picture decoration.
    ctx.fillStyle = "#ffb7c9";

    ctx.beginPath();
    ctx.arc(155, 168, 23, 0, Math.PI * 2);
    ctx.fill();

    // Floor.
    ctx.fillStyle = "#d9ae87";

    ctx.fillRect(
        0,
        GROUND_Y,
        GAME_WIDTH,
        GAME_HEIGHT - GROUND_Y
    );

    // Floorboard lines.
    ctx.strokeStyle = "#c69570";
    ctx.lineWidth = 2;

    for (let y = GROUND_Y + 20; y < GAME_HEIGHT; y += 24) {

        ctx.beginPath();

        ctx.moveTo(0, y);
        ctx.lineTo(GAME_WIDTH, y);

        ctx.stroke();

    }

    // Ground boundary.
    ctx.fillStyle = "#b98560";

    ctx.fillRect(0, GROUND_Y, GAME_WIDTH, 6);

    ctx.restore();

}


/* ============================================
   17. BACKGROUND RENDERING
   ============================================ */

function drawBackground() {

    const image = images.background;

    let tileWidth;
    let tileHeight;

    let startY;

    if (
        image &&
        imageStatus.background === "loaded"
    ) {

        // Cover-style scaling without distortion.
        const coverScale = Math.max(
            GAME_WIDTH / image.naturalWidth,
            GAME_HEIGHT / image.naturalHeight
        );

        const scale = coverScale * CONFIG.background.scale;

        tileWidth = image.naturalWidth * scale;
        tileHeight = image.naturalHeight * scale;

        if (CONFIG.background.alignment === "top") {

            startY = 0;

        } else if (CONFIG.background.alignment === "bottom") {

            startY = GAME_HEIGHT - tileHeight;

        } else {

            startY = (GAME_HEIGHT - tileHeight) / 2;

        }

    } else {

        tileWidth = GAME_WIDTH * CONFIG.background.scale;
        tileHeight = GAME_HEIGHT * CONFIG.background.scale;

        startY = (GAME_HEIGHT - tileHeight) / 2;

    }

    const offset = (
        backgroundOffset + CONFIG.background.offsetX
    ) % tileWidth;

    const startX = -offset;

    // Two or more tiles guarantee horizontal coverage.
    for (
        let x = startX;
        x < GAME_WIDTH;
        x += tileWidth
    ) {

        if (
            image &&
            imageStatus.background === "loaded"
        ) {

            ctx.drawImage(
                image,
                x,
                startY + CONFIG.background.offsetY,
                tileWidth,
                tileHeight
            );

        } else {

            drawBackgroundFallback(
                x,
                tileWidth
            );

        }

    }

}


/* ============================================
   18. DOODAD RENDERING
   ============================================ */

// Doodads use top-left anchors.
// Their movement is independent of obstacles.

function drawDoodad(key) {

    const settings = CONFIG[key];

    const size = calculateImageSize(key);

    const xOffset = settings.x + settings.imageOffsetX;
    const yPosition = settings.y + settings.imageOffsetY;

    const offset = doodadOffsets[key];

    if (settings.repeat) {

        // Zero spacing makes neighboring images touch.
        const step = Math.max(
            1,
            size.width + settings.spacing
        );

        const phase = offset % step;

        let startX = xOffset - phase;

        while (startX > 0) {

            startX -= step;

        }

        for (
            let x = startX;
            x < GAME_WIDTH;
            x += step
        ) {

            drawAsset(
                key,
                x,
                yPosition,
                size.width,
                size.height
            );

        }

    } else {

        drawAsset(
            key,
            xOffset - offset,
            yPosition,
            size.width,
            size.height
        );

    }

}


/* ============================================
   19. RUNNER POSITION
   ============================================ */

// Bottom-center anchor keeps the character aligned
// with the ground when its image is replaced.

function getRunnerPosition() {

    const size = calculateImageSize("runner");

    const anchorX = CONFIG.runner.x;

    const anchorY =
        GROUND_Y +
        CONFIG.runner.yOffset -
        runnerVelocityY * 0;

    return {

        x: anchorX -
            size.width / 2 +
            CONFIG.runner.imageOffsetX,

        y: runnerGroundPositionY -
            size.height +
            CONFIG.runner.imageOffsetY,

        width: size.width,
        height: size.height

    };

}

// The runner's bottom coordinate changes with jumping.
let runnerGroundPositionY = GROUND_Y;


/* ============================================
   20. RUNNER COLLISION RECTANGLE
   ============================================ */

// This exact rectangle is used for both collision
// detection and hitbox visualization.

function getRunnerHitbox() {

    const position = getRunnerPosition();

    const paddingX = CONFIG.runner.hitboxPaddingX;
    const paddingY = CONFIG.runner.hitboxPaddingY;

    return {

        x: position.x + paddingX,

        y: position.y + paddingY,

        width: Math.max(
            1,
            position.width - paddingX * 2
        ),

        height: Math.max(
            1,
            position.height - paddingY * 2
        )

    };

}


/* ============================================
   21. DRAW RUNNER
   ============================================ */

function drawRunner() {

    const position = getRunnerPosition();

    drawAsset(
        "runner",
        position.x,
        position.y,
        position.width,
        position.height
    );

}


/* ============================================
   22. OBSTACLE POSITION
   ============================================ */

// Obstacles also use bottom-center anchors.

function getObstaclePosition(obstacle) {

    const key = obstacle.type;

    const size = calculateImageSize(key);

    const settings = CONFIG[key];

    return {

        x: obstacle.x -
            size.width / 2 +
            settings.imageOffsetX,

        y: GROUND_Y +
            settings.groundOffset -
            size.height +
            settings.imageOffsetY,

        width: size.width,
        height: size.height

    };

}


/* ============================================
   23. OBSTACLE COLLISION RECTANGLES
   ============================================ */

function getObstacleHitbox(obstacle) {

    const position = getObstaclePosition(obstacle);

    const settings = CONFIG[obstacle.type];

    const paddingX = settings.hitboxPaddingX;
    const paddingY = settings.hitboxPaddingY;

    return {

        x: position.x + paddingX,

        y: position.y + paddingY,

        width: Math.max(
            1,
            position.width - paddingX * 2
        ),

        height: Math.max(
            1,
            position.height - paddingY * 2
        )

    };

}


/* ============================================
   24. DRAW OBSTACLES
   ============================================ */

function drawObstacles() {

    for (const obstacle of obstacles) {

        const position = getObstaclePosition(obstacle);

        drawAsset(
            obstacle.type,
            position.x,
            position.y,
            position.width,
            position.height
        );

    }

}


/* ============================================
   25. OBSTACLE GENERATION
   ============================================ */

function randomObstacleSpacing() {

    return (
        CONFIG.gameplay.minObstacleSpacing +
        Math.random() * (
            CONFIG.gameplay.maxObstacleSpacing -
            CONFIG.gameplay.minObstacleSpacing
        )
    );

}


function spawnObstacle() {

    // Randomly select one of the two obstacle types.
    const type = Math.random() < 0.5
        ? "obstacle1"
        : "obstacle2";

    obstacles.push({

        type: type,

        // Begin just beyond the right side.
        x: GAME_WIDTH + 70

    });

}


/* ============================================
   26. COLLISION DETECTION
   ============================================ */

function checkCollision(rectA, rectB) {

    return (

        rectA.x < rectB.x + rectB.width &&

        rectA.x + rectA.width > rectB.x &&

        rectA.y < rectB.y + rectB.height &&

        rectA.y + rectA.height > rectB.y

    );

}


function checkAllCollisions() {

    const runnerHitbox = getRunnerHitbox();

    for (const obstacle of obstacles) {

        const obstacleHitbox = getObstacleHitbox(obstacle);

        if (
            checkCollision(
                runnerHitbox,
                obstacleHitbox
            )
        ) {

            endGame();

            return;

        }

    }

}


/* ============================================
   27. HITBOX DEBUGGING
   ============================================ */

// Debug rectangles use the exact same rectangles
// returned by the collision detection functions.

function drawHitboxes() {

    if (!CONFIG.debug.showHitboxes) {

        return;

    }

    ctx.save();

    ctx.lineWidth = CONFIG.debug.hitboxLineWidth;

    // Runner hitbox.
    const runnerHitbox = getRunnerHitbox();

    ctx.strokeStyle = CONFIG.debug.runnerHitboxColor;

    ctx.strokeRect(
        runnerHitbox.x,
        runnerHitbox.y,
        runnerHitbox.width,
        runnerHitbox.height
    );

    // Obstacle hitboxes.
    ctx.strokeStyle = CONFIG.debug.obstacleHitboxColor;

    for (const obstacle of obstacles) {

        const obstacleHitbox = getObstacleHitbox(obstacle);

        ctx.strokeRect(
            obstacleHitbox.x,
            obstacleHitbox.y,
            obstacleHitbox.width,
            obstacleHitbox.height
        );

    }

    ctx.restore();

}


/* ============================================
   28. JUMPING
   ============================================ */

function jump() {

    if (gameState !== "playing") {

        return;

    }

    // Prevent double jumping.
    if (!runnerOnGround) {

        return;

    }

    runnerVelocityY = CONFIG.runner.jumpStrength;

    runnerOnGround = false;

}


function handleJumpInput(event) {

    if (
        event.type === "keydown" &&
        (
            event.code === "Space" ||
            event.code === "ArrowUp"
        )
    ) {

        event.preventDefault();

        if (!event.repeat) {

            if (gameState === "ready") {

                startGame();

            } else {

                jump();

            }

        }

    }

}


/* ============================================
   29. RUNNER PHYSICS
   ============================================ */

function updateRunner(deltaTime) {

    if (runnerOnGround) {

        runnerGroundPositionY =
            GROUND_Y + CONFIG.runner.yOffset;

        runnerVelocityY = 0;

        runnerAnimationTime += deltaTime;

        return;

    }

    // Apply gravity.
    runnerVelocityY += CONFIG.runner.gravity * deltaTime;

    // Update vertical position.
    runnerGroundPositionY += runnerVelocityY * deltaTime;

    // Prevent falling below the ground.
    const groundPosition =
        GROUND_Y + CONFIG.runner.yOffset;

    if (runnerGroundPositionY >= groundPosition) {

        runnerGroundPositionY = groundPosition;

        runnerVelocityY = 0;

        runnerOnGround = true;

    }

}


/* ============================================
   30. OBSTACLE MOVEMENT
   ============================================ */

function updateObstacles(deltaTime) {

    for (const obstacle of obstacles) {

        obstacle.x -= speed * deltaTime;

    }

    // Remove obstacles that have left the screen.
    obstacles = obstacles.filter(obstacle => {

        const size = calculateImageSize(obstacle.type);

        return obstacle.x + size.width > -50;

    });

    // Measure spacing in world distance rather than
    // relying on frame counts or fixed time intervals.

    spawnDistanceRemaining -= speed * deltaTime;

    if (spawnDistanceRemaining <= 0) {

        spawnObstacle();

        spawnDistanceRemaining = randomObstacleSpacing();

    }

}


/* ============================================
   31. BACKGROUND AND DOODAD MOVEMENT
   ============================================ */

function updateScenery(deltaTime) {

    backgroundOffset +=
        CONFIG.background.scrollSpeed * deltaTime;

    doodadOffsets.doodad1 +=
        CONFIG.doodad1.scrollSpeed * deltaTime;

    doodadOffsets.doodad2 +=
        CONFIG.doodad2.scrollSpeed * deltaTime;

}


/* ============================================
   32. DIFFICULTY
   ============================================ */

function updateDifficulty(deltaTime) {

    speed +=
        CONFIG.gameplay.difficultyIncrease * deltaTime;

    speed = Math.min(
        speed,
        CONFIG.gameplay.maxSpeed
    );

}


/* ============================================
   33. SCORING
   ============================================ */

function updateScore(deltaTime) {

    // Score retains decimal precision internally.
    score += speed * deltaTime / 10;

    if (score > highScore) {

        highScore = score;

    }

    updateScoreDisplay();

}


/* ============================================
   34. RESET GAME
   ============================================ */

function resetGame() {

    score = 0;

    speed = CONFIG.gameplay.startingSpeed;

    elapsedTime = 0;

    obstacles = [];

    runnerVelocityY = 0;

    runnerOnGround = true;

    runnerGroundPositionY =
        GROUND_Y + CONFIG.runner.yOffset;

    runnerAnimationTime = 0;

    spawnDistanceRemaining = 450;

    backgroundOffset = 0;

    doodadOffsets.doodad1 = 0;

    doodadOffsets.doodad2 = 0;

    updateScoreDisplay();

}


/* ============================================
   35. START GAME
   ============================================ */

function startGame() {

    if (gameState === "playing") {

        return;

    }

    resetGame();

    gameState = "playing";

    gameOverlay.style.display = "none";

    startButton.textContent =
        startButton.dataset.restartText || "Restart Game";

}


/* ============================================
   36. GAME OVER
   ============================================ */

function endGame() {

    if (gameState !== "playing") {

        return;

    }

    gameState = "gameover";

    // Save the final high score.
    saveHighScore();

    updateScoreDisplay();

    overlayTitle.textContent = "Game Over!";

    overlayMessage.textContent =
        "Your final score: " +
        Math.floor(score) +
        ". Can you help the hamster run even farther?";

    gameOverlay.style.display = "flex";

    startButton.textContent =
        startButton.dataset.restartText || "Restart Game";

}


/* ============================================
   37. RESTART BUTTON
   ============================================ */

startButton.addEventListener("click", function () {

    startGame();

});


/* ============================================
   38. KEYBOARD CONTROLS
   ============================================ */

window.addEventListener("keydown", handleJumpInput);


/* ============================================
   39. MOUSE AND TOUCH CONTROLS
   ============================================ */

// Pointer events support mouse, touchscreen, and
// other pointing devices.

canvas.addEventListener("pointerdown", function (event) {

    event.preventDefault();

    if (gameState === "ready") {

        startGame();

    } else {

        jump();

    }

});


/* ============================================
   40. MAIN GAME UPDATE
   ============================================ */

function updateGame(deltaTime) {

    if (gameState !== "playing") {

        return;

    }

    elapsedTime += deltaTime;

    updateRunner(deltaTime);

    updateDifficulty(deltaTime);

    updateObstacles(deltaTime);

    updateScenery(deltaTime);

    updateScore(deltaTime);

    checkAllCollisions();

}


/* ============================================
   41. MAIN GAME RENDERING
   ============================================ */

function renderGame() {

    ctx.clearRect(
        0,
        0,
        GAME_WIDTH,
        GAME_HEIGHT
    );

    // Layer 1: House interior.
    drawBackground();

    // Layer 2: Sofa and furniture.
    drawDoodad("doodad1");

    drawDoodad("doodad2");

    // Layer 3: Obstacles.
    drawObstacles();

    // Layer 4: Main character.
    drawRunner();

    // Layer 5: Optional collision debugging.
    drawHitboxes();

}


/* ============================================
   42. MAIN ANIMATION LOOP
   ============================================ */

// Only one requestAnimationFrame loop is created.
// Delta time keeps movement consistent across devices.

function gameLoop(timestamp) {

    if (!lastFrameTime) {

        lastFrameTime = timestamp;

    }

    let deltaTime = (timestamp - lastFrameTime) / 1000;

    lastFrameTime = timestamp;

    // Prevent large jumps after switching browser tabs.
    deltaTime = Math.min(deltaTime, 0.05);

    updateGame(deltaTime);

    renderGame();

    animationFrameId = requestAnimationFrame(gameLoop);

}


/* ============================================
   43. INITIALIZE GAME
   ============================================ */

function initializeGame() {

    // Ensure the logical Canvas resolution is correct.
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    runnerGroundPositionY =
        GROUND_Y + CONFIG.runner.yOffset;

    // Set initial button label from HTML.
    startButton.textContent =
        startButton.dataset.startText || "Start Game";

    // Show the original HTML welcome overlay.
    gameOverlay.style.display = "flex";

    updateScoreDisplay();

    // Begin loading optional PNG assets.
    loadAssets();

    // Render the initial scene.
    renderGame();

    // Start exactly one animation loop.
    if (animationFrameId === null) {

        animationFrameId = requestAnimationFrame(gameLoop);

    }

}


// Start the game engine.
initializeGame();
