// Game constants
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const COLORS = [
    null,
    '#00f0f0', // I - Cyan
    '#f0f000', // O - Yellow
    '#a000f0', // T - Purple
    '#00f000', // S - Green
    '#f00000', // Z - Red
    '#f0a000', // L - Orange
    '#0000f0'  // J - Blue
];

// Tetromino shapes with rotations
const SHAPES = {
    I: [
        [[0,0,0,0],
         [1,1,1,1],
         [0,0,0,0],
         [0,0,0,0]],
        [[0,0,1,0],
         [0,0,1,0],
         [0,0,1,0],
         [0,0,1,0]]
    ],
    O: [
        [[1,1],
         [1,1]]
    ],
    T: [
        [[0,1,0],
         [1,1,1],
         [0,0,0]],
        [[0,1,0],
         [0,1,1],
         [0,1,0]],
        [[0,0,0],
         [1,1,1],
         [0,1,0]],
        [[0,1,0],
         [1,1,0],
         [0,1,0]]
    ],
    S: [
        [[0,1,1],
         [1,1,0],
         [0,0,0]],
        [[0,1,0],
         [0,1,1],
         [0,0,1]]
    ],
    Z: [
        [[1,1,0],
         [0,1,1],
         [0,0,0]],
        [[0,0,1],
         [0,1,1],
         [0,1,0]]
    ],
    L: [
        [[0,0,1],
         [1,1,1],
         [0,0,0]],
        [[0,1,0],
         [0,1,0],
         [0,1,1]],
        [[0,0,0],
         [1,1,1],
         [1,0,0]],
        [[1,1,0],
         [0,1,0],
         [0,1,0]]
    ],
    J: [
        [[1,0,0],
         [1,1,1],
         [0,0,0]],
        [[0,1,1],
         [0,1,0],
         [0,1,0]],
        [[0,0,0],
         [1,1,1],
         [0,0,1]],
        [[0,1,0],
         [0,1,0],
         [1,1,0]]
    ]
};

// Game state
let board = [];
let currentPiece = null;
let currentX = 0;
let currentY = 0;
let currentRotation = 0;
let score = 0;
let gameRunning = false;
let dropCounter = 0;
let dropInterval = 1000; // milliseconds
let lastTime = 0;

// Canvas setup
const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const gameOverElement = document.getElementById('game-over');

// Initialize board
function initBoard() {
    board = Array(ROWS).fill(null).map(() => Array(COLS).fill(0));
}

// Get random piece
function getRandomPiece() {
    const pieces = Object.keys(SHAPES);
    const pieceType = pieces[Math.floor(Math.random() * pieces.length)];
    return {
        type: pieceType,
        shape: SHAPES[pieceType],
        color: COLORS[pieces.indexOf(pieceType) + 1]
    };
}

// Spawn new piece
function spawnPiece() {
    currentPiece = getRandomPiece();
    currentRotation = 0;
    currentX = Math.floor(COLS / 2) - 1;
    currentY = 0;
    
    // Check game over
    if (collision(currentX, currentY, currentRotation)) {
        gameOver();
        return false;
    }
    return true;
}

// Get current shape
function getCurrentShape() {
    return currentPiece.shape[currentRotation % currentPiece.shape.length];
}

// Check collision
function collision(x, y, rotation) {
    const shape = currentPiece.shape[rotation % currentPiece.shape.length];
    
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                const newX = x + col;
                const newY = y + row;
                
                // Check boundaries
                if (newX < 0 || newX >= COLS || newY >= ROWS) {
                    return true;
                }
                
                // Check collision with board
                if (newY >= 0 && board[newY][newX]) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Lock piece to board
function lockPiece() {
    const shape = getCurrentShape();
    
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
            if (shape[row][col]) {
                const y = currentY + row;
                const x = currentX + col;
                if (y >= 0) {
                    board[y][x] = currentPiece.color;
                }
            }
        }
    }
}

// Clear completed lines
function clearLines() {
    let linesCleared = 0;
    
    for (let row = ROWS - 1; row >= 0; row--) {
        if (board[row].every(cell => cell !== 0)) {
            board.splice(row, 1);
            board.unshift(Array(COLS).fill(0));
            linesCleared++;
            row++; // Check same row again
        }
    }
    
    // Update score
    if (linesCleared > 0) {
        const points = [0, 100, 300, 500, 800];
        score += points[linesCleared] || 0;
        scoreElement.textContent = score;
        
        // Update high score
        const highScore = parseInt(localStorage.getItem('tetrisHighScore') || '0');
        if (score > highScore) {
            localStorage.setItem('tetrisHighScore', score.toString());
            highScoreElement.textContent = score;
        }
    }
}

// Move piece
function movePiece(dx, dy, rotation) {
    const newX = currentX + dx;
    const newY = currentY + dy;
    const newRotation = rotation !== undefined ? rotation : currentRotation;
    
    if (!collision(newX, newY, newRotation)) {
        currentX = newX;
        currentY = newY;
        currentRotation = newRotation;
        return true;
    }
    return false;
}

// Hard drop
function hardDrop() {
    while (movePiece(0, 1, currentRotation)) {
        // Keep dropping
    }
    lockPiece();
    clearLines();
    spawnPiece();
}

// Draw block
function drawBlock(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    ctx.strokeStyle = '#333';
    ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
}

// Draw board
function drawBoard() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw locked pieces
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (board[row][col]) {
                drawBlock(col, row, board[row][col]);
            }
        }
    }
    
    // Draw current piece
    if (currentPiece) {
        const shape = getCurrentShape();
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    drawBlock(currentX + col, currentY + row, currentPiece.color);
                }
            }
        }
    }
}

// Game loop
function gameLoop(time = 0) {
    if (!gameRunning) return;
    
    const deltaTime = time - lastTime;
    lastTime = time;
    
    dropCounter += deltaTime;
    
    if (dropCounter > dropInterval) {
        if (!movePiece(0, 1, currentRotation)) {
            lockPiece();
            clearLines();
            spawnPiece();
        }
        dropCounter = 0;
    }
    
    drawBoard();
    requestAnimationFrame(gameLoop);
}

// Start game
function startGame() {
    initBoard();
    score = 0;
    scoreElement.textContent = score;
    dropCounter = 0;
    lastTime = 0;
    gameRunning = true;
    gameOverElement.classList.add('hidden');
    startBtn.textContent = 'Restart Game';
    
    // Load high score
    const highScore = localStorage.getItem('tetrisHighScore') || '0';
    highScoreElement.textContent = highScore;
    
    spawnPiece();
    requestAnimationFrame(gameLoop);
}

// Game over
function gameOver() {
    gameRunning = false;
    gameOverElement.classList.remove('hidden');
    startBtn.textContent = 'Start Game';
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    switch(e.key) {
        case 'ArrowLeft':
            movePiece(-1, 0, currentRotation);
            break;
        case 'ArrowRight':
            movePiece(1, 0, currentRotation);
            break;
        case 'ArrowDown':
            if (movePiece(0, 1, currentRotation)) {
                score += 1;
                scoreElement.textContent = score;
            }
            break;
        case 'ArrowUp':
            movePiece(0, 0, currentRotation + 1);
            break;
        case ' ':
            e.preventDefault();
            hardDrop();
            break;
    }
});

// Start button
startBtn.addEventListener('click', startGame);

// Initialize
initBoard();
const highScore = localStorage.getItem('tetrisHighScore') || '0';
highScoreElement.textContent = highScore;
drawBoard();
