console.log("Sudoku App script loaded");

// State
let solution = [];
let initialGrid = [];
let userGrid = [];
let selectedCellIndex = null;
let timerInterval;
let timeElapsed = 0;
let isGameActive = false;
let history = [];

// Settings State
let playerName = "Guest";
let currentDiff = 'easy';
let currentTheme = 'blue';

// DOM Elements
const gridElement = document.getElementById('sudoku-grid');
const timerElement = document.getElementById('timer');
const modalOverlay = document.getElementById('modal-overlay');
const btnPlayAgain = document.getElementById('btn-play-again');

// Screens
const introScreen = document.getElementById('intro-screen');
const mainMenu = document.getElementById('main-menu');
const gameScreen = document.getElementById('game-screen');

// Initialization
function init() {
    setupEventListeners();

    // Intro Animation Flow
    setTimeout(() => {
        // Trigger Zoom Out
        introScreen.classList.add('zoom-out');

        // Wait for zoom to finish before showing menu
        setTimeout(() => {
            showScreen('main-menu');
            // Cleanup intro (optional, but keeps DOM clean)
            // introScreen.style.display = 'none'; 
        }, 800);
    }, 2500);

    initFloatingNumbers();
}

function initFloatingNumbers() {
    const container = document.getElementById('floating-bg');
    const numCount = 15; // Number of particles

    for (let i = 0; i < numCount; i++) {
        const num = document.createElement('div');
        num.classList.add('floating-number');
        num.textContent = Math.floor(Math.random() * 9) + 1;

        // Random positioning
        num.style.left = Math.random() * 100 + '%';
        num.style.animationDuration = (Math.random() * 10 + 10) + 's'; // 10-20s duration
        num.style.animationDelay = Math.random() * 5 + 's';
        num.style.fontSize = (Math.random() * 3 + 2) + 'rem'; // Random size

        container.appendChild(num);
    }
}

function showScreen(screenId) {
    // Hide all
    introScreen.classList.remove('active', 'hidden');
    mainMenu.classList.remove('active', 'hidden');
    gameScreen.classList.remove('active', 'hidden');

    // Add hidden to all first
    introScreen.classList.add('hidden');
    mainMenu.classList.add('hidden');
    gameScreen.classList.add('hidden');

    // Show target
    const target = document.getElementById(screenId === 'intro' ? 'intro-screen' : (screenId === 'main-menu' ? 'main-menu' : 'game-screen'));
    target.classList.remove('hidden');
    target.classList.add('active');
}

// --- Logic ---

function startNewGame() {
    generateSudoku();
    renderGrid();
    startTimer();
    document.getElementById('display-name').textContent = playerName || "Guest";
    showScreen('game');
    isGameActive = true;
}

// ... (Generator functions same as before)
// 1. Generate full valid board using backtracking
function generateFullBoard(board) {
    for (let i = 0; i < 81; i++) {
        if (board[i] === 0) {
            let nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
            for (let num of nums) {
                if (isValid(board, i, num)) {
                    board[i] = num;
                    if (generateFullBoard(board)) return true;
                    board[i] = 0;
                }
            }
            return false;
        }
    }
    return true;
}

function isValid(board, index, num) {
    const row = Math.floor(index / 9);
    const col = index % 9;
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;

    for (let i = 0; i < 9; i++) {
        if (board[row * 9 + i] === num) return false;
        if (board[i * 9 + col] === num) return false;
        const r = boxRow + Math.floor(i / 3);
        const c = boxCol + (i % 3);
        if (board[r * 9 + c] === num) return false;
    }
    return true;
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function generateSudoku() {
    let board = new Array(81).fill(0);
    generateFullBoard(board);
    solution = [...board];

    const difficultyCounts = {
        easy: 30,
        medium: 45,
        hard: 55
    };

    let attempts = difficultyCounts[currentDiff];

    // Create puzzle
    initialGrid = [...solution];
    while (attempts > 0) {
        let idx = Math.floor(Math.random() * 81);
        if (initialGrid[idx] !== 0) {
            initialGrid[idx] = 0;
            attempts--;
        }
    }
    userGrid = [...initialGrid];
}

// --- Rendering ---
function renderGrid() {
    gridElement.innerHTML = '';
    for (let i = 0; i < 81; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');

        // Add bottom borders for visual grouping
        const row = Math.floor(i / 9);
        if (row === 2 || row === 5) cell.classList.add('b-bottom');

        let val = userGrid[i];
        if (initialGrid[i] !== 0) {
            cell.classList.add('prefilled');
            cell.textContent = val;
        } else {
            if (val !== 0) {
                const span = document.createElement('span');
                span.textContent = val;
                cell.appendChild(span);
            }
        }

        if (selectedCellIndex === i) cell.classList.add('selected');
        if (selectedCellIndex !== null && i !== selectedCellIndex && isRelated(selectedCellIndex, i)) {
            cell.classList.add('related');
        }
        if (selectedCellIndex !== null && userGrid[i] !== 0 && userGrid[i] === userGrid[selectedCellIndex]) {
            cell.classList.add('same-num');
        }

        cell.addEventListener('click', () => selectCell(i));
        gridElement.appendChild(cell);
    }
}

function isRelated(idx1, idx2) {
    const r1 = Math.floor(idx1 / 9), c1 = idx1 % 9;
    const r2 = Math.floor(idx2 / 9), c2 = idx2 % 9;
    if (r1 === r2) return true;
    if (c1 === c2) return true;
    const br1 = Math.floor(r1 / 3), bc1 = Math.floor(c1 / 3);
    const br2 = Math.floor(r2 / 3), bc2 = Math.floor(c2 / 3);
    return br1 === br2 && bc1 === bc2;
}

function selectCell(index) {
    if (!isGameActive) return;
    selectedCellIndex = index;
    renderGrid();
}

// --- Interaction ---
function setupEventListeners() {
    // Menu: Difficulty
    document.querySelectorAll('.diff-opt').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.diff-opt').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentDiff = btn.getAttribute('data-diff');
        });
    });

    // Menu: Theme
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTheme = btn.getAttribute('data-theme');
            document.body.className = `theme-${currentTheme}`;
        });
    });

    // Start Game
    document.getElementById('btn-start-game').addEventListener('click', () => {
        const nameInput = document.getElementById('player-name').value;
        if (nameInput.trim()) playerName = nameInput;
        startNewGame();
    });

    // Back to Menu
    document.getElementById('btn-back-menu').addEventListener('click', () => {
        if (confirm("Exit data? Progress will be lost.")) {
            clearInterval(timerInterval);
            showScreen('main-menu');
        }
    });

    // Numpad
    document.getElementById('numpad').addEventListener('click', (e) => {
        if (!e.target.classList.contains('num-btn')) return;
        if (selectedCellIndex === null) return;
        if (initialGrid[selectedCellIndex] !== 0) return;

        handleInput(e.target.getAttribute('data-num'));
    });

    // Keyboard
    document.addEventListener('keydown', (e) => {
        if (!isGameActive) return;

        if (selectedCellIndex !== null) {
            let row = Math.floor(selectedCellIndex / 9);
            let col = selectedCellIndex % 9;
            if (e.key === 'ArrowUp') row = (row > 0) ? row - 1 : 8;
            else if (e.key === 'ArrowDown') row = (row < 8) ? row + 1 : 0;
            else if (e.key === 'ArrowLeft') col = (col > 0) ? col - 1 : 8;
            else if (e.key === 'ArrowRight') col = (col < 8) ? col + 1 : 0;

            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                selectCell(row * 9 + col);
                return;
            }
        }

        const key = e.key;
        if (['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(key)) {
            if (selectedCellIndex !== null && initialGrid[selectedCellIndex] === 0) handleInput(key);
        } else if (key === 'Backspace' || key === 'Delete') {
            if (selectedCellIndex !== null && initialGrid[selectedCellIndex] === 0) handleInput('X');
        }
    });

    // Game Buttons
    document.getElementById('btn-new-game').addEventListener('click', () => {
        if (confirm("Restart current game?")) startNewGame();
    });

    document.getElementById('btn-undo').addEventListener('click', () => {
        if (history.length === 0) return;
        userGrid = history.pop();
        renderGrid();
    });

    btnPlayAgain.addEventListener('click', () => {
        modalOverlay.classList.add('hidden');
        startNewGame();
    });

    // Instructions Modal
    const instructionsModal = document.getElementById('instructions-modal');
    document.getElementById('btn-instructions').addEventListener('click', () => {
        instructionsModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-instructions').addEventListener('click', () => {
        instructionsModal.classList.add('hidden');
    });
}

function handleInput(val) {
    if (selectedCellIndex === null) return;

    // Save state for undo
    history.push([...userGrid]);
    if (history.length > 20) history.shift();

    if (val === 'X') {
        userGrid[selectedCellIndex] = 0;
        renderGrid();
        return;
    }

    const num = parseInt(val);
    const correctVal = solution[selectedCellIndex];

    if (num !== correctVal) {
        // Strict Mode Logic: Show error then disappear
        // 1. Render the wrong number briefly
        const cells = gridElement.children;
        const targetCell = cells[selectedCellIndex];

        // Clear visually immediately or animate?
        // Let's animate a "fade out" or "shake"

        // Put the number in, add 'disappear' class
        targetCell.innerHTML = `<span class="error-text">${num}</span>`;
        targetCell.classList.add('disappear');

        setTimeout(() => {
            targetCell.classList.remove('disappear');
            targetCell.innerHTML = ''; // Remove it
            // Reset grid state for that cell
            userGrid[selectedCellIndex] = 0;
            renderGrid();
        }, 500);

    } else {
        // Correct
        userGrid[selectedCellIndex] = num;
        renderGrid();
        checkWinCondition();
    }
}

function startTimer() {
    clearInterval(timerInterval);
    timeElapsed = 0;
    timerElement.textContent = "00:00";
    timerInterval = setInterval(() => {
        timeElapsed++;
        let m = Math.floor(timeElapsed / 60);
        let s = timeElapsed % 60;
        timerElement.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }, 1000);
}

function checkWinCondition() {
    if (!userGrid.includes(0)) {
        isGameActive = false;
        clearInterval(timerInterval);
        document.getElementById('final-time').textContent = timerElement.textContent;
        modalOverlay.classList.remove('hidden');
    }
}

// Start
window.addEventListener('DOMContentLoaded', init);
