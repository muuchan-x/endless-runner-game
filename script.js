
/* ============================================
   CUSTOMIZATION AND ADJUSTMENT — JAVASCRIPT
   Modify the values below to customize
   images, positions, sizes, and gameplay.
   ============================================ */

const CONFIG = {

    // ========================================
    // A. IMAGE ASSETS
    // ========================================

    assets: {

        // CUSTOMIZATION: Runner image.
        runner: "assets/runner.png",

        // CUSTOMIZATION: First obstacle image.
        obstacle1: "assets/obstacle1.png",

        // CUSTOMIZATION: Second obstacle image.
        obstacle2: "assets/obstacle2.png",

        // CUSTOMIZATION: Background image.
        background: "assets/background.png",

        // CUSTOMIZATION: First decorative image.
        doodad1: "assets/doodad1.png",

        // CUSTOMIZATION: Second decorative image.
        doodad2: "assets/doodad2.png"
    },


    // ========================================
    // B. RUNNER
    // ========================================

    runner: {

        // Horizontal starting position.
        x: 125,

        // Vertical distance above the ground.
        yOffset: 0,

        // Maximum image width.
        maxWidth: 80,

        // Maximum image height.
        maxHeight: 75,

        // Horizontal image adjustment.
        imageOffsetX: 0,

        // Vertical image adjustment.
        imageOffsetY: 10,

        // Jumping strength.
        jumpStrength: 690,

        // Gravity strength.
        gravity: 1900,

        // Horizontal collision padding.
        hitboxPaddingX: 10,

        // Vertical collision padding.
        hitboxPaddingY: 9
    },


    // ========================================
    // C. OBSTACLE 1
    // ========================================

    obstacle1: {

        maxWidth: 95,
        maxHeight: 95,

        imageOffsetX: 0,
        imageOffsetY: 10,

        groundOffset: 0,

        hitboxPaddingX: 10,
        hitboxPaddingY: 10
    },


    // ========================================
    // D. OBSTACLE 2
    // ========================================

    obstacle2: {

        maxWidth: 100,
        maxHeight: 100,

        imageOffsetX: 0,
        imageOffsetY: 10,

        groundOffset: 0,

        hitboxPaddingX: 12,
        hitboxPaddingY: 9
    },


    // ========================================
    // E. BACKGROUND
    // ========================================

    background: {

        offsetX: 0,
        offsetY: 0,

        scale: 1,

        scrollSpeed: 35,

        fallbackColor: "#f9e8dd",

        alignment: "center"
    },


    // ========================================
    // F. DOODAD 1
    // ========================================

    doodad1: {

        x: 0,
        y: 205,

        maxWidth: 230,
        maxHeight: 145,

        imageOffsetX: 0,
        imageOffsetY: 0,

        repeat: true,

        spacing: 120,

        scrollSpeed: 65
    },


    // ========================================
    // G. DOODAD 2
    // ========================================

    doodad2: {

        x: 0,
        y: 305,

        maxWidth: 105,
        maxHeight: 85,

        imageOffsetX: 0,
        imageOffsetY: 0,

        repeat: true,

        spacing: 145,

        scrollSpeed: 115
    },


    // ========================================
    // H. GAMEPLAY
    // ========================================

    gameplay: {

        startingSpeed: 330,

        maxSpeed: 700,

        difficultyIncrease: 12,

        minObstacleSpacing: 340,

        maxObstacleSpacing: 540
    },


    // ========================================
    // I. DEBUG
    // ========================================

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
   1. CANVAS AND HTML ELEMENTS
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

const gameTitle = document.getElementById("gameTitle");
const gameDescription = document.getElementById("gameDescription");
const gameInstructions = document.getElementById("gameInstructions");

const WIDTH = 960;
const HEIGHT = 450;

const GROUND_Y = 385;

canvas.width = WIDTH;
canvas.height = HEIGHT;

// Prevent page scrolling while using jump keys.
document.addEventListener("keydown", function (event) {

    if (
        event.code === "Space" ||
        event.code === "ArrowUp"
    ) {
        event.preventDefault();
    }

});

// Check required HTML elements.
if (
    !canvas ||
    !ctx ||
    !scoreDisplay ||
    !highScoreDisplay ||
    !gameOverlay ||
    !overlayTitle ||
    !overlayMessage ||
    !startButton ||
    !assetStatus ||
    !gameTitle ||
    !gameDescription ||
    !gameInstructions
) {
    throw new Error("A required HTML game element is missing.");
}


/* ============================================
   2. GAME STATE
   ============================================ */

let gameState = "ready";

let currentScore = 0;
let highScore = 0;

let gameSpeed = CONFIG.gameplay.startingSpeed;

let previousTime = 0;
let animationFrameId = null;

let obstacleTimer = 0;
let nextObstacleDistance = 420;

let backgroundPosition = 0;

let doodad1Position = 0;
let doodad2Position = 0;

let elapsedTime = 0;

let runner = {

    x: CONFIG.runner.x,

    y: GROUND_Y,

    velocityY: 0,

    width: 76,

    height: 76,

    grounded: true,

    animationTime: 0
};

let obstacles = [];

let assetImages = {};

let assetLoadedCount = 0;
let assetFailedCount = 0;

let lastObstacleType = 0;


/* ============================================
   3. HIGH SCORE STORAGE
   ============================================ */

const HIGH_SCORE_KEY = "runHamsterRunHighScore";

function loadHighScore() {

    try {

        const savedScore = localStorage.getItem(HIGH_SCORE_KEY);

        highScore = Math.max(0, Number(savedScore) || 0);

    } catch (error) {

        highScore = 0;

    }

    updateScoreDisplay();

}


function saveHighScore() {

    try {

        localStorage.setItem(
            HIGH_SCORE_KEY,
            String(highScore)
        );

    } catch (error) {

        // The game continues even if storage is unavailable.

    }

}


function updateScoreDisplay() {

    scoreDisplay.textContent = Math.floor(currentScore);

    highScoreDisplay.textContent = Math.floor(highScore);

}


/* ============================================
   4. IMAGE LOADING
   ============================================ */

const assetKeys = [
    "runner",
    "obstacle1",
    "obstacle2",
    "background",
    "doodad1",
    "doodad2"
];


function loadAssets() {

    assetKeys.forEach(function (key) {

        const image = new Image();

        assetImages[key] = {

            image: image,

            loaded: false,

            failed: false

        };

        image.onload = function () {

            assetImages[key].loaded = true;

            assetLoadedCount++;

            updateAssetStatus();

        };

        image.onerror = function () {

            assetImages[key].failed = true;

            assetFailedCount++;

            updateAssetStatus();

        };

        image.src = CONFIG.assets[key];

    });

}


function updateAssetStatus() {

    const total = assetKeys.length;

    const finished = assetLoadedCount + assetFailedCount;

    if (finished < total) {

        assetStatus.textContent =
            "Loading game graphics... " + finished + "/" + total;

    } else if (assetFailedCount === 0) {

        assetStatus.textContent =
            "All graphics loaded successfully!";

    } else {

        assetStatus.textContent =
            "Game ready! Using Canvas graphics where images are unavailable.";

    }

}


/* ============================================
   5. IMAGE SIZE CALCULATION
   ============================================ */

function calculateImageSize(image, maxWidth, maxHeight) {

    const sourceWidth = image.width;
    const sourceHeight = image.height;

    if (!sourceWidth || !sourceHeight) {

        return {
            width: maxWidth,
            height: maxHeight
        };

    }

    const scale = Math.min(
        maxWidth / sourceWidth,
        maxHeight / sourceHeight
    );

    return {

        width: sourceWidth * scale,

        height: sourceHeight * scale

    };

}


function getAssetSize(key, maxWidth, maxHeight) {

    const asset = assetImages[key];

    if (asset && asset.loaded) {

        return calculateImageSize(
            asset.image,
            maxWidth,
            maxHeight
        );

    }

    return {

        width: maxWidth,
        height: maxHeight

    };

}


/* ============================================
   6. RUNNER POSITIONING
   ============================================ */

function updateRunnerDimensions() {

    const size = getAssetSize(
        "runner",
        CONFIG.runner.maxWidth,
        CONFIG.runner.maxHeight
    );

    runner.width = size.width;
    runner.height = size.height;

}


function getRunnerPosition() {

    const size = getAssetSize(
        "runner",
        CONFIG.runner.maxWidth,
        CONFIG.runner.maxHeight
    );

    return {

        x: runner.x - size.width / 2 +
            CONFIG.runner.imageOffsetX,

        y: runner.y - size.height -
            CONFIG.runner.yOffset +
            CONFIG.runner.imageOffsetY,

        width: size.width,

        height: size.height

    };

}


/* ============================================
   7. OBSTACLE POSITIONING
   ============================================ */

function getObstacleSize(type) {

    const settings = type === "obstacle1"
        ? CONFIG.obstacle1
        : CONFIG.obstacle2;

    return getAssetSize(
        type,
        settings.maxWidth,
        settings.maxHeight
    );

}


function createObstacle() {

    // Alternate obstacle types for variety.
    const type = lastObstacleType === 1
        ? "obstacle2"
        : "obstacle1";

    lastObstacleType = type === "obstacle1" ? 1 : 2;

    const size = getObstacleSize(type);

    const settings = CONFIG[type];

    obstacles.push({

        type: type,

        x: WIDTH + 40,

        y: GROUND_Y - settings.groundOffset,

        width: size.width,

        height: size.height

    });

}


function getObstaclePosition(obstacle) {

    const settings = CONFIG[obstacle.type];

    const size = getObstacleSize(obstacle.type);

    return {

        x: obstacle.x - size.width / 2 +
            settings.imageOffsetX,

        y: obstacle.y - size.height +
            settings.imageOffsetY,

        width: size.width,

        height: size.height

    };

}


/* ============================================
   8. COLLISION HITBOXES
   ============================================ */

function getRunnerHitbox() {

    const position = getRunnerPosition();

    const paddingX = CONFIG.runner.hitboxPaddingX;
    const paddingY = CONFIG.runner.hitboxPaddingY;

    return {

        x: position.x + paddingX,

        y: position.y + paddingY,

        width: Math.max(1, position.width - paddingX * 2),

        height: Math.max(1, position.height - paddingY * 2)

    };

}


function getObstacleHitbox(obstacle) {

    const position = getObstaclePosition(obstacle);

    const settings = CONFIG[obstacle.type];

    const paddingX = settings.hitboxPaddingX;
    const paddingY = settings.hitboxPaddingY;

    return {

        x: position.x + paddingX,

        y: position.y + paddingY,

        width: Math.max(1, position.width - paddingX * 2),

        height: Math.max(1, position.height - paddingY * 2)

    };

}


function checkCollision(first, second) {

    return (

        first.x < second.x + second.width &&

        first.x + first.width > second.x &&

        first.y < second.y + second.height &&

        first.y + first.height > second.y

    );

}


function checkAllCollisions() {

    const runnerBox = getRunnerHitbox();

    for (const obstacle of obstacles) {

        const obstacleBox = getObstacleHitbox(obstacle);

        if (checkCollision(runnerBox, obstacleBox)) {

            endGame();

            return;

        }

    }

}


/* ============================================
   9. RUNNER JUMPING
   ============================================ */

function jump() {

    if (gameState === "ready") {

        startGame();

        return;

    }

    if (gameState !== "playing") {

        return;

    }

    if (!runner.grounded) {

        return;

    }

    runner.velocityY = -CONFIG.runner.jumpStrength;

    runner.grounded = false;

}


function updateRunner(deltaTime) {

    if (runner.grounded) {

        runner.animationTime += deltaTime;

    }

    runner.velocityY += CONFIG.runner.gravity * deltaTime;

    runner.y += runner.velocityY * deltaTime;

    const groundPosition = GROUND_Y - CONFIG.runner.yOffset;

    if (runner.y >= groundPosition) {

        runner.y = groundPosition;

        runner.velocityY = 0;

        runner.grounded = true;

    }

}


/* ============================================
   10. INPUT CONTROLS
   ============================================ */

document.addEventListener("keydown", function (event) {

    if (
        event.code === "Space" ||
        event.code === "ArrowUp"
    ) {

        if (event.repeat) {

            return;

        }

        jump();

    }

});


canvas.addEventListener("pointerdown", function (event) {

    event.preventDefault();

    jump();

});


startButton.addEventListener("click", function () {

    if (gameState === "playing") {

        return;

    }

    startGame();

});


/* ============================================
   11. GAME START AND RESTART
   ============================================ */

const startButtonText = startButton.dataset.startText || "Start Game";

const restartButtonText = startButton.dataset.restartText || "Restart Game";


function resetGame() {

    currentScore = 0;

    gameSpeed = CONFIG.gameplay.startingSpeed;

    obstacles = [];

    obstacleTimer = 0;

    nextObstacleDistance = randomNumber(
        CONFIG.gameplay.minObstacleSpacing,
        CONFIG.gameplay.maxObstacleSpacing
    );

    lastObstacleType = 0;

    elapsedTime = 0;

    runner.x = CONFIG.runner.x;

    runner.y = GROUND_Y - CONFIG.runner.yOffset;

    runner.velocityY = 0;

    runner.grounded = true;

    runner.animationTime = 0;

    backgroundPosition = 0;

    doodad1Position = 0;

    doodad2Position = 0;

    updateRunnerDimensions();

    updateScoreDisplay();

}


function startGame() {

    if (gameState === "playing") {

        return;

    }

    resetGame();

    gameState = "playing";

    gameOverlay.style.display = "none";

    startButton.textContent = restartButtonText;

    assetStatus.textContent = "Run, little hamster!";

    previousTime = 0;

    if (animationFrameId === null) {

        animationFrameId = requestAnimationFrame(gameLoop);

    }

}


/* ============================================
   12. GAME OVER
   ============================================ */

function endGame() {

    if (gameState !== "playing") {

        return;

    }

    gameState = "gameover";

    if (currentScore > highScore) {

        highScore = Math.floor(currentScore);

        saveHighScore();

    }

    updateScoreDisplay();

    overlayTitle.textContent = "Game Over!";

    overlayMessage.textContent =
        "Your hamster scored " +
        Math.floor(currentScore) +
        " points! Can you beat your high score?";

    startButton.textContent = restartButtonText;

    gameOverlay.style.display = "flex";

    assetStatus.textContent = "Game over! Try again!";

}


/* ============================================
   13. RANDOM NUMBER HELPER
   ============================================ */

function randomNumber(min, max) {

    return Math.random() * (max - min) + min;

}


/* ============================================
   14. BACKGROUND RENDERING
   ============================================ */

function drawBackground() {

    const asset = assetImages.background;

    if (asset && asset.loaded) {

        const image = asset.image;

        const scale = Math.max(
            WIDTH / image.width,
            HEIGHT / image.height
        ) * CONFIG.background.scale;

        const imageWidth = image.width * scale;

        const imageHeight = image.height * scale;

        let offsetY;

        if (CONFIG.background.alignment === "top") {

            offsetY = 0;

        } else if (CONFIG.background.alignment === "bottom") {

            offsetY = HEIGHT - imageHeight;

        } else {

            offsetY = (HEIGHT - imageHeight) / 2;

        }

        offsetY += CONFIG.background.offsetY;

        const tileWidth = Math.max(1, imageWidth);

        const position = backgroundPosition % tileWidth;

        let startX = -position + CONFIG.background.offsetX;

        while (startX > 0) {

            startX -= tileWidth;

        }

        while (startX < WIDTH) {

            ctx.drawImage(
                image,
                startX,
                offsetY,
                imageWidth,
                imageHeight
            );

            startX += tileWidth;

        }

    } else {

        drawFallbackBackground();

    }

}


function drawFallbackBackground() {

    ctx.fillStyle = CONFIG.background.fallbackColor;

    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Walls.
    ctx.fillStyle = "#f5d9ce";

    ctx.fillRect(0, 0, WIDTH, 320);

    // Wall panels.
    ctx.fillStyle = "#fff0e8";

    for (let x = 0; x < WIDTH; x += 160) {

        ctx.fillRect(x + 10, 20, 135, 200);

    }

    // Window.
    ctx.fillStyle = "#b9dce8";

    ctx.fillRect(700, 55, 170, 135);

    ctx.strokeStyle = "#ffffff";

    ctx.lineWidth = 8;

    ctx.strokeRect(700, 55, 170, 135);

    ctx.beginPath();

    ctx.moveTo(785, 55);
    ctx.lineTo(785, 190);

    ctx.moveTo(700, 122);
    ctx.lineTo(870, 122);

    ctx.stroke();

    // Ground.
    ctx.fillStyle = "#d5a77e";

    ctx.fillRect(0, 320, WIDTH, 130);

    ctx.fillStyle = "#b9825d";

    ctx.fillRect(0, 320, WIDTH, 8);

    // Floorboards.
    ctx.strokeStyle = "#bd8d68";

    ctx.lineWidth = 2;

    for (let x = -40; x < WIDTH; x += 120) {

        ctx.beginPath();

        ctx.moveTo(x, 330);
        ctx.lineTo(x + 70, 450);

        ctx.stroke();

    }

}


/* ============================================
   15. FALLBACK DRAWING HELPERS
   ============================================ */

function drawRoundedRectangle(x, y, width, height, radius, color) {

    ctx.fillStyle = color;

    ctx.beginPath();

    ctx.roundRect(
        x,
        y,
        width,
        height,
        radius
    );

    ctx.fill();

}


function drawEye(x, y, radius) {

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();

    ctx.arc(x, y, radius, 0, Math.PI * 2);

    ctx.fill();

    ctx.fillStyle = "#45312c";

    ctx.beginPath();

    ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);

    ctx.fill();

}


/* ============================================
   16. RUNNER FALLBACK GRAPHIC
   ============================================ */

function drawRunnerGraphic(x, y, width, height) {

    ctx.save();

    ctx.translate(x, y);

    const animation = runner.grounded
        ? Math.sin(runner.animationTime * 12) * 3
        : 0;

    // Ears.
    ctx.fillStyle = "#d9a17f";

    ctx.beginPath();

    ctx.ellipse(
        width * 0.35,
        height * 0.17,
        width * 0.13,
        height * 0.22,
        -0.4,
        0,
        Math.PI * 2
    );

    ctx.ellipse(
        width * 0.68,
        height * 0.16,
        width * 0.13,
        height * 0.22,
        0.4,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Inner ears.
    ctx.fillStyle = "#f3b3b9";

    ctx.beginPath();

    ctx.ellipse(
        width * 0.35,
        height * 0.17,
        width * 0.065,
        height * 0.13,
        -0.4,
        0,
        Math.PI * 2
    );

    ctx.ellipse(
        width * 0.68,
        height * 0.16,
        width * 0.065,
        height * 0.13,
        0.4,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Body.
    ctx.fillStyle = "#d9a17f";

    ctx.beginPath();

    ctx.ellipse(
        width * 0.48,
        height * 0.62,
        width * 0.36,
        height * 0.30,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Belly.
    ctx.fillStyle = "#fff0df";

    ctx.beginPath();

    ctx.ellipse(
        width * 0.52,
        height * 0.69,
        width * 0.21,
        height * 0.19,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Head.
    ctx.fillStyle = "#e7b28e";

    ctx.beginPath();

    ctx.arc(
        width * 0.53,
        height * 0.34,
        width * 0.29,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Cheeks.
    ctx.fillStyle = "#f3b3b9";

    ctx.beginPath();

    ctx.arc(width * 0.35, height * 0.43, 5, 0, Math.PI * 2);

    ctx.arc(width * 0.69, height * 0.43, 5, 0, Math.PI * 2);

    ctx.fill();

    // Eyes.
    drawEye(width * 0.43, height * 0.34, 3.5);

    drawEye(width * 0.65, height * 0.34, 3.5);

    // Nose.
    ctx.fillStyle = "#d86f85";

    ctx.beginPath();

    ctx.arc(width * 0.55, height * 0.43, 3, 0, Math.PI * 2);

    ctx.fill();

    // Smile.
    ctx.strokeStyle = "#805548";

    ctx.lineWidth = 1.5;

    ctx.beginPath();

    ctx.arc(
        width * 0.55,
        height * 0.45,
        6,
        0.2,
        Math.PI - 0.2
    );

    ctx.stroke();

    // Feet.
    ctx.fillStyle = "#a87559";

    ctx.beginPath();

    ctx.ellipse(
        width * 0.32,
        height * 0.91 + animation,
        9,
        4,
        0,
        0,
        Math.PI * 2
    );

    ctx.ellipse(
        width * 0.68,
        height * 0.91 - animation,
        9,
        4,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Tiny paws.
    ctx.fillStyle = "#e8b18e";

    ctx.beginPath();

    ctx.arc(width * 0.79, height * 0.61, 5, 0, Math.PI * 2);

    ctx.fill();

    ctx.restore();

}


/* ============================================
   17. OBSTACLE 1 FALLBACK GRAPHIC
   ============================================ */

function drawObstacle1Graphic(x, y, width, height) {

    ctx.save();

    ctx.translate(x, y);

    // Tail.
    ctx.strokeStyle = "#d9a17f";

    ctx.lineWidth = 5;

    ctx.beginPath();

    ctx.moveTo(width * 0.2, height * 0.68);

    ctx.quadraticCurveTo(
        -width * 0.1,
        height * 0.45,
        width * 0.08,
        height * 0.35
    );

    ctx.stroke();

    // Ears.
    ctx.fillStyle = "#d88e7f";

    ctx.beginPath();

    ctx.moveTo(width * 0.25, height * 0.35);

    ctx.lineTo(width * 0.22, height * 0.03);

    ctx.lineTo(width * 0.46, height * 0.25);

    ctx.closePath();

    ctx.fill();

    ctx.beginPath();

    ctx.moveTo(width * 0.58, height * 0.25);

    ctx.lineTo(width * 0.82, height * 0.03);

    ctx.lineTo(width * 0.83, height * 0.36);

    ctx.closePath();

    ctx.fill();

    // Body.
    ctx.fillStyle = "#e2a18a";

    ctx.beginPath();

    ctx.ellipse(
        width * 0.5,
        height * 0.68,
        width * 0.43,
        height * 0.31,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Head.
    ctx.beginPath();

    ctx.arc(
        width * 0.52,
        height * 0.40,
        width * 0.34,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Face.
    drawEye(width * 0.39, height * 0.38, 3);

    drawEye(width * 0.64, height * 0.38, 3);

    ctx.fillStyle = "#a75d54";

    ctx.beginPath();

    ctx.moveTo(width * 0.50, height * 0.48);

    ctx.lineTo(width * 0.56, height * 0.48);

    ctx.lineTo(width * 0.53, height * 0.53);

    ctx.closePath();

    ctx.fill();

    // Whiskers.
    ctx.strokeStyle = "#754e45";

    ctx.lineWidth = 1;

    ctx.beginPath();

    ctx.moveTo(width * 0.30, height * 0.50);
    ctx.lineTo(width * 0.05, height * 0.46);

    ctx.moveTo(width * 0.30, height * 0.55);
    ctx.lineTo(width * 0.05, height * 0.60);

    ctx.moveTo(width * 0.70, height * 0.50);
    ctx.lineTo(width * 0.95, height * 0.46);

    ctx.moveTo(width * 0.70, height * 0.55);
    ctx.lineTo(width * 0.95, height * 0.60);

    ctx.stroke();

    ctx.restore();

}


/* ============================================
   18. OBSTACLE 2 FALLBACK GRAPHIC
   ============================================ */

function drawObstacle2Graphic(x, y, width, height) {

    ctx.save();

    ctx.translate(x, y);

    // Ears.
    ctx.fillStyle = "#a87962";

    ctx.beginPath();

    ctx.arc(width * 0.23, height * 0.22, 12, 0, Math.PI * 2);

    ctx.arc(width * 0.75, height * 0.22, 12, 0, Math.PI * 2);

    ctx.fill();

    // Body.
    ctx.fillStyle = "#c79b78";

    ctx.beginPath();

    ctx.ellipse(
        width * 0.5,
        height * 0.68,
        width * 0.44,
        height * 0.30,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Head.
    ctx.fillStyle = "#d7ad8c";

    ctx.beginPath();

    ctx.arc(
        width * 0.50,
        height * 0.38,
        width * 0.35,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Muzzle.
    ctx.fillStyle = "#fff0df";

    ctx.beginPath();

    ctx.ellipse(
        width * 0.50,
        height * 0.50,
        width * 0.22,
        height * 0.14,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Eyes.
    drawEye(width * 0.37, height * 0.35, 3.5);

    drawEye(width * 0.63, height * 0.35, 3.5);

    // Nose.
    ctx.fillStyle = "#5b4036";

    ctx.beginPath();

    ctx.arc(width * 0.50, height * 0.47, 4, 0, Math.PI * 2);

    ctx.fill();

    // Mouth.
    ctx.strokeStyle = "#754e45";

    ctx.lineWidth = 1.5;

    ctx.beginPath();

    ctx.moveTo(width * 0.50, height * 0.51);

    ctx.lineTo(width * 0.50, height * 0.56);

    ctx.moveTo(width * 0.50, height * 0.56);

    ctx.quadraticCurveTo(
        width * 0.40,
        height * 0.61,
        width * 0.36,
        height * 0.55
    );

    ctx.moveTo(width * 0.50, height * 0.56);

    ctx.quadraticCurveTo(
        width * 0.60,
        height * 0.61,
        width * 0.64,
        height * 0.55
    );

    ctx.stroke();

    // Collar.
    ctx.fillStyle = "#e879a9";

    ctx.fillRect(
        width * 0.25,
        height * 0.67,
        width * 0.50,
        7
    );

    // Feet.
    ctx.fillStyle = "#8b604c";

    ctx.beginPath();

    ctx.ellipse(width * 0.25, height * 0.92, 10, 4, 0, 0, Math.PI * 2);

    ctx.ellipse(width * 0.75, height * 0.92, 10, 4, 0, 0, Math.PI * 2);

    ctx.fill();

    ctx.restore();

}


/* ============================================
   19. DOODAD 1 FALLBACK GRAPHIC
   ============================================ */

function drawDoodad1Graphic(x, y, width, height) {

    ctx.save();

    ctx.translate(x, y);

    // Sofa back.
    drawRoundedRectangle(
        0,
        height * 0.20,
        width,
        height * 0.50,
        12,
        "#d889a6"
    );

    // Sofa seat.
    drawRoundedRectangle(
        width * 0.05,
        height * 0.55,
        width * 0.90,
        height * 0.25,
        10,
        "#efb4c7"
    );

    // Cushions.
    drawRoundedRectangle(
        width * 0.12,
        height * 0.27,
        width * 0.34,
        height * 0.32,
        8,
        "#f8dce6"
    );

    drawRoundedRectangle(
        width * 0.54,
        height * 0.27,
        width * 0.34,
        height * 0.32,
        8,
        "#f8dce6"
    );

    // Sofa legs.
    ctx.fillStyle = "#986b50";

    ctx.fillRect(width * 0.12, height * 0.80, 10, height * 0.17);

    ctx.fillRect(width * 0.80, height * 0.80, 10, height * 0.17);

    ctx.restore();

}


/* ============================================
   20. DOODAD 2 FALLBACK GRAPHIC
   ============================================ */

function drawDoodad2Graphic(x, y, width, height) {

    ctx.save();

    ctx.translate(x, y);

    // Tabletop.
    drawRoundedRectangle(
        0,
        height * 0.20,
        width,
        height * 0.16,
        5,
        "#bd8a65"
    );

    // Table legs.
    ctx.fillStyle = "#986b50";

    ctx.fillRect(width * 0.13, height * 0.34, 7, height * 0.58);

    ctx.fillRect(width * 0.80, height * 0.34, 7, height * 0.58);

    // Decorative lamp base.
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();

    ctx.arc(width * 0.52, height * 0.19, 8, 0, Math.PI * 2);

    ctx.fill();

    // Lamp shade.
    ctx.fillStyle = "#e879a9";

    ctx.beginPath();

    ctx.moveTo(width * 0.34, height * 0.15);

    ctx.lineTo(width * 0.42, 0);

    ctx.lineTo(width * 0.64, 0);

    ctx.lineTo(width * 0.72, height * 0.15);

    ctx.closePath();

    ctx.fill();

    ctx.restore();

}


/* ============================================
   21. IMAGE AND FALLBACK RENDERING
   ============================================ */

function drawAsset(key, position, fallbackFunction) {

    const asset = assetImages[key];

    ctx.save();

    if (asset && asset.loaded) {

        ctx.drawImage(
            asset.image,
            position.x,
            position.y,
            position.width,
            position.height
        );

    } else {

        fallbackFunction(
            position.x,
            position.y,
            position.width,
            position.height
        );

    }

    ctx.restore();

}


function drawRunner() {

    const position = getRunnerPosition();

    drawAsset(
        "runner",
        position,
        drawRunnerGraphic
    );

}


function drawObstacles() {

    obstacles.forEach(function (obstacle) {

        const position = getObstaclePosition(obstacle);

        const fallbackFunction =
            obstacle.type === "obstacle1"
                ? drawObstacle1Graphic
                : drawObstacle2Graphic;

        drawAsset(
            obstacle.type,
            position,
            fallbackFunction
        );

    });

}


/* ============================================
   22. DOODAD RENDERING
   ============================================ */

function drawDoodad(key, settings, position, fallbackFunction) {

    const size = getAssetSize(
        key,
        settings.maxWidth,
        settings.maxHeight
    );

    const asset = assetImages[key];

    const imageOffsetX = settings.imageOffsetX;
    const imageOffsetY = settings.imageOffsetY;

    const startX = settings.x + position + imageOffsetX;

    const startY = settings.y + imageOffsetY;

    const drawOne = function (x) {

        const itemPosition = {

            x: x,

            y: startY,

            width: size.width,

            height: size.height

        };

        drawAsset(
            key,
            itemPosition,
            fallbackFunction
        );

    };

    if (!settings.repeat) {

        drawOne(startX);

        return;

    }

    const step = size.width + settings.spacing;

    if (step <= 0) {

        drawOne(startX);

        return;

    }

    let firstX = startX % step;

    if (firstX > 0) {

        firstX -= step;

    }

    while (firstX > 0) {

        firstX -= step;

    }

    for (
        let x = firstX;
        x < WIDTH;
        x += step
    ) {

        drawOne(x);

    }

}


function drawDoodads() {

    drawDoodad(
        "doodad1",
        CONFIG.doodad1,
        doodad1Position,
        drawDoodad1Graphic
    );

    drawDoodad(
        "doodad2",
        CONFIG.doodad2,
        doodad2Position,
        drawDoodad2Graphic
    );

}


/* ============================================
   23. DEBUG HITBOX VISUALIZATION
   ============================================ */

function drawHitboxes() {

    if (!CONFIG.debug.showHitboxes) {

        return;

    }

    ctx.save();

    ctx.lineWidth = CONFIG.debug.hitboxLineWidth;

    // Runner collision rectangle.
    const runnerBox = getRunnerHitbox();

    ctx.strokeStyle = CONFIG.debug.runnerHitboxColor;

    ctx.strokeRect(
        runnerBox.x,
        runnerBox.y,
        runnerBox.width,
        runnerBox.height
    );

    // Obstacle collision rectangles.
    ctx.strokeStyle = CONFIG.debug.obstacleHitboxColor;

    obstacles.forEach(function (obstacle) {

        const obstacleBox = getObstacleHitbox(obstacle);

        ctx.strokeRect(
            obstacleBox.x,
            obstacleBox.y,
            obstacleBox.width,
            obstacleBox.height
        );

    });

    ctx.restore();

}


/* ============================================
   24. GAME RENDERING
   ============================================ */

function renderGame() {

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Draw background first.
    drawBackground();

    // Draw decorative layers.
    drawDoodads();

    // Draw obstacles.
    drawObstacles();

    // Draw runner.
    drawRunner();

    // Draw ground line.
    ctx.fillStyle = "#b9825d";

    ctx.fillRect(
        0,
        GROUND_Y,
        WIDTH,
        6
    );

    // Draw collision outlines last.
    drawHitboxes();

}


/* ============================================
   25. OBSTACLE MOVEMENT
   ============================================ */

function updateObstacles(deltaTime) {

    obstacles.forEach(function (obstacle) {

        obstacle.x -= gameSpeed * deltaTime;

    });

    obstacles = obstacles.filter(function (obstacle) {

        return obstacle.x > -150;

    });

    obstacleTimer += gameSpeed * deltaTime;

    if (obstacleTimer >= nextObstacleDistance) {

        createObstacle();

        obstacleTimer = 0;

        nextObstacleDistance = randomNumber(
            CONFIG.gameplay.minObstacleSpacing,
            CONFIG.gameplay.maxObstacleSpacing
        );

    }

}


/* ============================================
   26. BACKGROUND AND DOODAD MOVEMENT
   ============================================ */

function updateScenery(deltaTime) {

    backgroundPosition +=
        CONFIG.background.scrollSpeed * deltaTime;

    doodad1Position -=
        CONFIG.doodad1.scrollSpeed * deltaTime;

    doodad2Position -=
        CONFIG.doodad2.scrollSpeed * deltaTime;

}


/* ============================================
   27. SCORE AND DIFFICULTY
   ============================================ */

function updateScore(deltaTime) {

    currentScore += deltaTime * 10;

    gameSpeed = Math.min(
        CONFIG.gameplay.maxSpeed,

        CONFIG.gameplay.startingSpeed +
        currentScore * CONFIG.gameplay.difficultyIncrease / 100
    );

    updateScoreDisplay();

}


/* ============================================
   28. MAIN GAME UPDATE
   ============================================ */

function updateGame(deltaTime) {

    if (gameState !== "playing") {

        return;

    }

    elapsedTime += deltaTime;

    updateRunner(deltaTime);

    updateObstacles(deltaTime);

    updateScenery(deltaTime);

    updateScore(deltaTime);

    checkAllCollisions();

}


/* ============================================
   29. MAIN ANIMATION LOOP
   ============================================ */

function gameLoop(timestamp) {

    animationFrameId = null;

    if (gameState !== "playing") {

        renderGame();

        return;

    }

    if (previousTime === 0) {

        previousTime = timestamp;

    }

    // Delta time in seconds.
    // Limit large time gaps after browser tab inactivity.
    const deltaTime = Math.min(
        (timestamp - previousTime) / 1000,
        0.033
    );

    previousTime = timestamp;

    updateGame(deltaTime);

    renderGame();

    if (gameState === "playing") {

        animationFrameId = requestAnimationFrame(gameLoop);

    }

}


/* ============================================
   30. INITIALIZATION
   ============================================ */

function initializeGame() {

    loadHighScore();

    loadAssets();

    updateRunnerDimensions();

    gameState = "ready";

    overlayTitle.textContent = "Ready to Run?";

    overlayMessage.textContent =
        "Help your hamster escape the cats and dogs! How far can you run?";

    startButton.textContent = startButtonText;

    gameOverlay.style.display = "flex";

    assetStatus.textContent = "Preparing your game...";

    renderGame();

}


// Start the game setup.
initializeGame();


